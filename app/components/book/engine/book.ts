import { Batch, Light, Paper, STRIDE } from "./gl";
import { decal, flap, Frame, pageFrame, PD, PW, Quad, vfold } from "./fold";
import { add, clamp, cross, dot, lerp, lookAt, mad, mul, mulM, norm, persp, project, sub, V3, M4 } from "./math";

export type Paint = (c: CanvasRenderingContext2D, w: number, h: number) => void;
export type Tex = { url?: string; paint?: Paint; w?: number; h?: number };
type Base = { tex: string; id?: string; back?: string; edge?: string; show?: (s: Live) => boolean };
export type Layer = Base & (
    | { t: "v"; z: number; al: number; w: number; h: number; y?: number; fwd?: 1 | -1; off?: number; cut?: number }
    | { t: "flap"; side: -1 | 1; x: number; z: number; w: number; h: number; yaw?: number; from?: number; max?: number; y?: number; lift?: number; sway?: number; dx?: (s: Live) => number; dy?: (s: Live) => number; roll?: (s: Live) => number }
    | { t: "decal"; side: -1 | 1; x: number; z: number; w: number; h: number; rot?: number; lift?: number; spin?: (s: Live) => number }
    | { t: "on"; z: number; al: number; w: number; h: number; x: number; y: number; fwd?: 1 | -1; off: number; rot?: number; dx?: (s: Live) => number; dy?: (s: Live) => number; roll?: (s: Live) => number }
);
export type Spread = { bg: string; page: string; left?: string; right?: string; layers: Layer[]; cam?: { az?: number; el?: number; d?: number; ty?: number } };
export type Live = Record<string, number>;
export type Spec = { tex: Record<string, Tex>; spreads: Spread[]; cover: { front: string; back: string; cloth: string; bg: string; inside: string } };

const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const rgb = (h: string): V3 => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as V3;
export const rgbl = (h: string): V3 => rgb(h).map(lin) as V3;
/** 色を、明るさ・あざやかさ・色あい（OKLCH）に分ける／もどす */
const gam = (v: number) => clamp(v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const lch = (c: V3): V3 => { const [r, g, b] = c.map(lin), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b), A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s; return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)]; };
const unlch = ([L, C, h]: V3): V3 => { const A = C * Math.cos(h), B = C * Math.sin(h), l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3; return [gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)]; };
const easePage = (t: number) => { const s = t * t * (3 - 2 * t); return lerp(s, t, 0.25); };
const LEAF = 0.016, BOARD = 0.026;

type Hit = { id: string; q: Quad; tex: string };
export type Lay = { x: number; y: number; fit: number };
type Rec = { tex: WebGLTexture | null; mask?: Uint8Array; state: 0 | 1 | 2; asp: number };

export class Book {
    private g: Paper; private spec: Spec; private T: Record<string, Rec> = {}; private v = new Float32Array(STRIDE * 6 * 900); private n = 0; private B: Batch[] = [];
    pos = 0; target = 0; vel = 0; live: Live = {}; private liveT: Live = {};
    private px = 0; private py = 0; private pxT = 0; private pyT = 0; private raf = 0; still = 0; private last = 0; private hits: Hit[] = [];
    private W = 1; private H = 1; private dpr = 1; private run = false; private vp: M4 | null = null; private eye: V3 = [0, 0, 1]; hover = "";
    /** 本を置く場所。lays があれば見開きごと（layT＝行き先）、なければ layout の1つ */
    layout = { x: 0, y: 0, fit: 1, fade: [0, 0] as [number, number] }; lays: Lay[] | null = null; private layT: Lay[] = []; frames = 0; N: number; private slow = 0; private scale = 1; private small: boolean; private tick = 0; private dead = false; samples = 72; wait = false;

    constructor(private cv: HTMLCanvasElement, spec: Spec, o: { small: boolean }) {
        this.spec = spec; this.N = spec.spreads.length; this.small = o.small; this.g = new Paper(cv, o.small); for (const sp of spec.spreads) for (const l of sp.layers) if (l.id) this.touchable.add(l.tex); this.need(0); this.need(1);
        cv.addEventListener("webglcontextlost", () => { this.dead = true; this.stop(); }, { once: true });
    }

    // ---- 絵
    private need(s: number) {
        const S = this.spec, L = new Set<string>(); const sp = S.spreads[s - 1], nx = S.spreads[s];
        if (s <= 1) { L.add(S.cover.front); L.add(S.cover.inside); } if (sp) { sp.layers.forEach((l) => L.add(l.tex)); if (sp.left) L.add(sp.left); if (sp.right) L.add(sp.right); } if (nx?.left) L.add(nx.left);
        for (const k of L) this.load(k);
    }
    /** 順番まち：1枚ずつ、画面の動きの合間に用意する（まとめてやると、スマホで引っかかる） */
    private turn() { const n = this.queue.then(() => new Promise<void>((r) => setTimeout(r, 0))); this.queue = n; return n; }
    private queue: Promise<void> = Promise.resolve(); private touchable = new Set<string>();
    private async load(k: string) {
        if (this.T[k]) return; const r: Rec = (this.T[k] = { tex: null, state: 1, asp: 1 }), t = this.spec.tex[k]; if (!t) { console.warn("絵がない", k); return; }
        try {
            let src: ImageBitmap | HTMLCanvasElement | HTMLImageElement;
            if (t.paint) { await this.turn(); const c = document.createElement("canvas"); const m = this.small ? 0.7 : 1; c.width = Math.round((t.w || 512) * m); c.height = Math.round((t.h || 512) * m); const x = c.getContext("2d")!; x.scale(m, m); t.paint(x, t.w || 512, t.h || 512); src = c; }
            else { const im = new Image(); im.decoding = "async"; im.src = t.url!; await im.decode(); src = im; }
            await this.turn(); if (this.dead) return;
            const w = "naturalWidth" in src ? src.naturalWidth : src.width, h = "naturalHeight" in src ? src.naturalHeight : src.height; r.asp = w / h;
            r.tex = this.g.texture(src as TexImageSource); r.state = 2; this.poke();
            if (!this.touchable.has(k)) return; await this.turn(); if (this.dead) return; // 押せる紙だけ、形を小さく写しておく
            const c = document.createElement("canvas"); c.width = c.height = 48; const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(src as CanvasImageSource, 0, 0, 48, 48); const d = x.getImageData(0, 0, 48, 48).data, m = new Uint8Array(48 * 48); for (let i = 0; i < 48 * 48; i++) m[i] = d[i * 4 + 3]; r.mask = m;
        } catch (e) { console.warn("絵を読めない", k, e); }
    }
    /** 動画などを、コマごとに絵へ写す */
    feed(k: string, src: TexImageSource) { const r = this.T[k]; if (!r || !r.tex) return; r.tex = this.g.texture(src, false, r.tex); this.poke(); }
    /** 絵をかき直す（お手紙の文字など） */
    redraw(k: string, src: TexImageSource) { const r = this.T[k]; if (!r?.tex) return; r.tex = this.g.texture(src, true, r.tex); this.poke(); }
    /** かき方ごと、入れかえる（教えられることの盤） */
    swap(k: string, t: Tex) { this.spec.tex[k] = t; if (!this.T[k]?.tex || !t.paint) return; const m = this.small ? 0.7 : 1, c = document.createElement("canvas"); c.width = Math.round((t.w || 512) * m); c.height = Math.round((t.h || 512) * m); const x = c.getContext("2d")!; x.scale(m, m); t.paint(x, t.w || 512, t.h || 512); this.redraw(k, c); }
    loaded(s: number) { const sp = this.spec.spreads[s - 1]; return (sp ? [...sp.layers.map((l) => l.tex), sp.left, sp.right].filter((k): k is string => !!k) : [this.spec.cover.front]).every((k) => this.T[k]?.state === 2); }

    // ---- 三角形を書く
    private vert(p: V3, n: V3, u: number, w: number, c: V3, k: number, e: number) { const v = this.v; let i = this.n; if (i + STRIDE > v.length) return; v[i++] = p[0]; v[i++] = p[1]; v[i++] = p[2]; v[i++] = n[0]; v[i++] = n[1]; v[i++] = n[2]; v[i++] = u; v[i++] = w; v[i++] = c[0]; v[i++] = c[1]; v[i++] = c[2]; v[i++] = k; v[i++] = e; this.n = i; }
    private quad(q: Quad, n: V3, off: number, c: V3, k: number) { const o = mul(n, off), a = add(q.a, o), b = add(q.b, o), cc = add(q.c, o), d = add(q.d, o); this.vert(a, n, q.u0, 0, c, k, 0); this.vert(b, n, q.u1, 0, c, k, 0); this.vert(cc, n, q.u1, 1, c, k, 0); this.vert(a, n, q.u0, 0, c, k, 0); this.vert(cc, n, q.u1, 1, c, k, 0); this.vert(d, n, q.u0, 1, c, k, 0); }
    private open(tex: WebGLTexture, shadow = true) { const l = this.B[this.B.length - 1]; if (l && l.tex === tex && l.shadow === shadow) return; this.B.push({ tex, from: this.n / STRIDE, n: 0, shadow }); }
    private close() { for (let i = 0; i < this.B.length; i++) this.B[i].n = (i + 1 < this.B.length ? this.B[i + 1].from : this.n / STRIDE) - this.B[i].from; }
    private solid(a: V3, b: V3, c: V3, d: V3, col: V3) { this.open(this.g.white); const n = norm(cross(sub(b, a), sub(d, a))); this.quad({ a, b, c, d, u0: 0, u1: 1 }, n, 0, col, 3); }
    /** 1枚の紙：表・裏・切り口 */
    private sheet(q: Quad, tex: string, back: V3, edge: V3, th = 0.0075) {
        const r = this.T[tex]; if (!r?.tex) return; this.open(r.tex); const n = norm(cross(sub(q.b, q.a), sub(q.d, q.a)));
        this.quad(q, n, th / 2, back, 0); this.quad(q, n, th / 6, edge, 1); this.quad(q, n, -th / 6, edge, 1); this.quad(q, n, -th / 2, back, 0);
    }
    /** 板（表紙・ページ）：ページの枠 F の上に、厚み th の板を置く。面は side が見せる側 */
    private board(F: Frame, side: number, w: number, d: number, th: number, face: string | null, col: V3, edge: V3, faceBack?: string | null, colBack?: V3) {
        const P = (x: number, z: number, y: number) => add(mad(mad(F.o, F.u, x), F.n, y), [0, 0, z]);
        const put = (a: V3, b: V3, c: V3, e: V3, tx: string | null, cl: V3) => { const r = tx ? this.T[tex(tx)] : null; if (r?.tex) { this.open(r.tex); const n = norm(cross(sub(b, a), sub(e, a))); this.quad({ a, b, c, d: e, u0: 0, u1: 1 }, n, 0, cl, 0); } else this.solid(a, b, c, e, cl); };
        const tex = (t: string) => t; const z = d / 2;
        // 見える面（上）：side=1 なら 左＝背、右＝外
        if (side > 0) put(P(0, z, 0), P(w, z, 0), P(w, -z, 0), P(0, -z, 0), face, col); else put(P(w, z, 0), P(0, z, 0), P(0, -z, 0), P(w, -z, 0), face, col);
        // 裏の面
        if (side > 0) put(P(w, z, -th), P(0, z, -th), P(0, -z, -th), P(w, -z, -th), faceBack ?? null, colBack || col); else put(P(0, z, -th), P(w, z, -th), P(w, -z, -th), P(0, -z, -th), faceBack ?? null, colBack || col);
        const s = (a: V3, b: V3, c: V3, e: V3) => (side > 0 ? this.solid(a, b, c, e, edge) : this.solid(b, a, e, c, edge));
        s(P(0, z, -th), P(w, z, -th), P(w, z, 0), P(0, z, 0)); s(P(w, z, -th), P(w, -z, -th), P(w, -z, 0), P(w, z, 0)); s(P(w, -z, -th), P(0, -z, -th), P(0, -z, 0), P(w, -z, 0));
    }

    private layer(l: Layer, L: Frame, R: Frame, phi: number, hit: boolean) {
        if (l.show && !l.show(this.live)) return; const W: V3 = [0.96, 0.955, 0.94], back = l.back ? rgbl(l.back) : [0.9, 0.89, 0.87] as V3, edge = l.edge ? rgbl(l.edge) : W; let qs: (Quad | null)[] = []; const S = this.live;
        if (l.t === "v") { const v = vfold(L, R, l.z, l.al, l.w / 2, l.w / 2, l.y || 0, (l.y || 0) + l.h, l.fwd || 1); if (v) qs = v; }
        else if (l.t === "on") {
            // V折りの紙の上に、少し浮かせて付けた紙（左右どちらかの面にのる）
            const v = vfold(L, R, l.z, l.al, 1, 1, 0, 1, l.fwd || 1); if (v) { const x = l.x + (l.dx?.(S) || 0), y = l.y + (l.dy?.(S) || 0), q = x < 0 ? v[0] : v[1], o = x < 0 ? q.b : q.a, ex = x < 0 ? sub(q.b, q.a) : sub(q.b, q.a), ey = sub(q.d, q.a), n = norm(cross(ex, ey)), a = (l.rot || 0) + (l.roll?.(S) || 0), c = Math.cos(a), s = Math.sin(a), sq = Math.sin(Math.min(phi, Math.PI) / 2) ** 2; const X = add(mul(ex, c), mul(ey, s)), Y = add(mul(ey, c), mul(ex, -s)), C = mad(mad(mad(o, ex, x), ey, y), n, l.off * sq); const p = (i: number, j: number) => mad(mad(C, X, (i * l.w) / 2), Y, j * l.h); qs = [{ a: p(-1, 0), b: p(1, 0), c: p(1, 1), d: p(-1, 1), u0: 0, u1: 1 }]; }
        }
        else if (l.t === "flap") { const F = l.side < 0 ? L : R; qs = [flap(F, l.side, phi, l.x + (l.dx?.(S) || 0) * l.side, l.z, l.w, l.h, l.yaw || 0, l.from ?? 1.5, l.lift || 0, (l.y || 0) + (l.dy?.(S) || 0), l.max ?? 90, (l.roll?.(S) || 0))]; }
        else { const F = l.side < 0 ? L : R; qs = [decal(F, l.side, l.x, l.z, l.w, l.h, (l.rot || 0) + (l.spin?.(S) || 0), l.lift ?? 0.004)]; }
        for (const q of qs) if (q) { if (l.t === "decal") { const r = this.T[l.tex]; if (r?.tex) { this.open(r.tex, (l.lift ?? 0) > 0.006); this.quad(q, norm(cross(sub(q.b, q.a), sub(q.d, q.a))), 0, back, 0); } } else this.sheet(q, l.tex, back, edge); if (hit && l.id && phi > 2.6) this.hits.push({ id: l.id, q, tex: l.tex }); }
    }

    private build() {
        const S = this.spec, N = this.N; this.n = 0; this.B = []; this.hits = []; const HT = (N + 1) * LEAF + BOARD * 2, desk = -HT;
        const th = (k: number) => Math.PI * easePage(clamp(this.pos - k)); const yR = (k: number) => -BOARD - k * LEAF, yL = (k: number) => desk + BOARD + k * LEAF; // k 枚めくれた時の、左右の面の高さ
        // 机
        const bgA = this.bgAt(), Z = 7; this.open(this.g.white, false); this.quad({ a: [-Z, desk, Z], b: [Z, desk, Z], c: [Z, desk, -Z], d: [-Z, desk, -Z], u0: 0, u1: 1 }, [0, 1, 0], 0, rgbl0(bgA), 4);
        const cloth = rgbl(S.cover.cloth), pap: V3 = [0.93, 0.92, 0.89], CW = PW + 0.03, CD = PD + 0.07;
        const F: Frame[] = []; for (let k = 0; k < N; k++) { const t = th(k), y = lerp(yR(k), yL(k), t / Math.PI); F.push(pageFrame(t, k === 0 ? lerp(0, desk + BOARD, t / Math.PI) : y, 1)); }
        // うしろの表紙と、その上に残っているページの束
        this.board(pageFrame(0, desk + BOARD, 1), 1, CW, CD, BOARD, null, cloth, cloth);
        const cur = Math.floor(this.pos), nR = N - Math.ceil(this.pos); // 右に残っている枚数
        for (let k = 0; k < N; k++) {
            const t = th(k), f = F[k]; const right: Frame = f, left: Frame = { o: f.o, u: f.u, n: mul(f.n, -1) };
            const flatR = t <= 0, flatL = t >= Math.PI; const spR = S.spreads[k - 1], spL = S.spreads[k]; // このページの表＝見開きk の右、裏＝見開きk+1 の左
            if (k === 0) { this.board(right, 1, CW, CD, BOARD, S.cover.front, cloth, cloth, S.spreads[0].left || null, rgbl(S.spreads[0].page)); if (t > 0) { const q: Frame = { o: mad(left.o, left.n, 0.0), u: left.u, n: left.n }; void q; } continue; }
            if (flatR && k > cur + 1 && k !== Math.ceil(this.pos)) { this.edgeStack(right, 1, pap); continue; } if (flatL && k < cur - 1) { this.edgeStack(left, -1, pap); continue; }
            this.board(right, 1, PW, PD, LEAF, spR?.right || null, rgbl(spR?.page || "#ffffff"), pap, spL?.left || null, rgbl(spL?.page || "#ffffff"));
        }
        // 最後の見開きの右のページ（うしろの表紙の内がわ）
        this.board(pageFrame(0, yR(N), 1), 1, PW, PD, LEAF, S.spreads[N - 1].right || null, rgbl(S.spreads[N - 1].page), pap); void nR;
        // 立ち上がる紙
        for (let s = Math.max(1, cur); s <= Math.min(N, cur + 1); s++) {
            const fl = F[s - 1], tl = th(s - 1), tr = s < N ? th(s) : 0, phi = tl - tr; if (phi < 0.03) continue; const sg = S.spreads[s - 1];
            const L: Frame = { o: s === 1 ? mad(fl.o, fl.n, -BOARD) : mad(fl.o, fl.n, -LEAF), u: fl.u, n: mul(fl.n, -1) }, R: Frame = s < N ? F[s] : pageFrame(0, yR(N), 1);
            for (const l of sg.layers) this.layer(l, L, R, phi, Math.abs(this.pos - s) < 0.25);
        }
        this.close();
    }
    private edgeStack(F: Frame, side: number, c: V3) { this.board(F, side, PW, PD, LEAF * (side > 0 ? 1 : 1), null, c, c); }

    /** 机の色。色あいの輪をまわって混ぜる（そのまま混ぜると、途中がにごって灰色になる） */
    private bgAt(): V3 {
        const c = (i: number) => lch(rgb(i <= 0 ? this.spec.cover.bg : this.spec.spreads[Math.min(i, this.N) - 1].bg)), a = Math.floor(this.pos), t = easePage(clamp(this.pos - a)), A = c(a); if (t <= 0) return unlch(A);
        const B = c(a + 1), m = Math.sin(Math.PI * t); let d = B[2] - A[2]; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
        return unlch([lerp(A[0], B[0], t) + m * 0.035, lerp(A[1], B[1], t) * (1 - m * 0.25), A[2] + d * t]);
    }

    private camera(jx = 0, jy = 0) {
        const p = this.pos, a = Math.floor(p), t = easePage(clamp(p - a)), C = (i: number) => (i <= 0 ? { az: -18, el: 52, d: 0.92, ty: 0, x: PW / 2 } : { az: 0, el: 34, d: 1, ty: 0.3, x: 0, ...(this.spec.spreads[Math.min(i, this.N) - 1].cam || {}) });
        const A = C(a), B = C(a + 1), m = (k: "az" | "el" | "d" | "ty" | "x") => lerp(A[k] as number, B[k] as number, t), lift = Math.sin(Math.PI * clamp(p - a)) * 0.06;
        const az = (m("az") + this.px * 15) * (Math.PI / 180), el = (m("el") - this.py * 9) * (Math.PI / 180), fov = 24 * (Math.PI / 180), asp = this.W / this.H;
        const la = this.lays?.[Math.min(a, this.N)], lb = this.lays?.[Math.min(a + 1, this.N)], box = la && lb ? { x: lerp(la.x, lb.x, t), y: lerp(la.y, lb.y, t), fit: lerp(la.fit, lb.fit, t) } : this.layout, D = (1.02 / (Math.tan(fov / 2) * box.fit)) * (m("d") + lift);
        const tg: V3 = [m("x"), m("ty") * 0.5 + 0.06, 0]; const e: V3 = [tg[0] + Math.sin(az) * Math.cos(el) * D, tg[1] + Math.sin(el) * D, tg[2] + Math.cos(az) * Math.cos(el) * D];
        this.eye = e; return { view: lookAt(e, tg, [0, 1, 0]), proj: persp(fov, asp, 0.5, 30, box.x + jx, box.y + jy) };
    }

    private lights(i: number): Light[] {
        const S: V3 = norm([-0.44, 0.62, 0.64]), sun = 0.68 / S[1], sky = 0.3, sc: V3 = [1.02, 0.985, 0.93], kc: V3 = [0.93, 1.0, 1.1];
        if (i < 0) { // 動いている時：決まった4つの向き。ちらつかない
            const o: Light[] = [{ d: S, w: 0.4, c: mul(sc, sun), r: 0.0034 }]; for (let k = 0; k < 3; k++) { const a = 0.9 + k * 2.094, e = 0.92; o.push({ d: [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], w: 0.2, c: mul(kc, sky / 3 / Math.sin(e)), r: 0.02 }); } return o;
        }
        const h = (n: number, b: number) => { let f = 1, r = 0; while (n > 0) { f /= b; r += f * (n % b); n = Math.floor(n / b); } return r; }, o: Light[] = []; const u = norm(cross(S, [0, 1, 0])), v = cross(S, u);
        for (let k = 0; k < 2; k++) { const j = i * 2 + k + 1, r = Math.sqrt(h(j, 2)) * 0.085, a = h(j, 3) * 6.2832; o.push({ d: norm(add(add(S, mul(u, Math.cos(a) * r)), mul(v, Math.sin(a) * r))), w: 0.2, c: mul(sc, sun / 2), r: 0.0009 }); }
        for (let k = 0; k < 2; k++) { const j = i * 2 + k + 1, y = 0.06 + 0.94 * h(j, 2), a = h(j, 5) * 6.2832, c = Math.sqrt(1 - y * y); o.push({ d: [Math.cos(a) * c, y, Math.sin(a) * c], w: 0.3, c: mul(kc, sky), r: 0.0016 }); }
        return o;
    }

    private frame = (now: number) => {
        this.raf = 0; if (!this.run || this.dead) return; const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016); this.last = now; let mv = false;
        const k = 1 - Math.exp(-dt * (this.grip ? 30 : 9)), go = (a: number, b: number, e = 1e-4) => { if (Math.abs(b - a) < e) return b; mv = true; return a + (b - a) * k; };
        const p0 = this.pos; this.pos = go(this.pos, this.target, 3e-4); this.vel = (this.pos - p0) / dt; this.px = go(this.px, this.pxT, 2e-3); this.py = go(this.py, this.pyT, 2e-3);
        for (const q in this.liveT) this.live[q] = go(this.live[q] ?? 0, this.liveT[q], 1e-3);
        if (this.lays && !this.wait) this.lays.forEach((l, q) => { const g = this.layT[q]; l.x = go(l.x, g.x, 5e-4); l.y = go(l.y, g.y, 5e-4); l.fit = go(l.fit, g.fit, 5e-4); });
        if (this.pos !== p0) { this.need(Math.round(this.pos)); this.need(Math.round(this.pos) + 1); if (this.pos > 1) this.need(Math.round(this.pos) - 1); }
        if (mv) { this.still = 0; } else this.still++;
        this.paint(); this.frames++;
        if (mv || this.still < this.samples) this.kick();
    };
    private paint() {
        const acc = this.still > 1, i = this.still - 2, W = Math.round(this.W * this.dpr * this.scale), H = Math.round(this.H * this.dpr * this.scale); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; } this.g.resize(W, H);
        if (!acc || this.still === 2) { this.build(); this.g.upload(this.v, this.n); }
        const j = acc ? [((i * 0.754877) % 1) - 0.5, ((i * 0.56984) % 1) - 0.5] : [0, 0]; const { view, proj } = this.camera((j[0] * 2) / W, (j[1] * 2) / H); this.vp = mulM(proj, view);
        const li = this.lights(acc ? i : -1), f = 0.06; const E: V3 = [f, f, f]; for (const l of li) for (let q = 0; q < 3; q++) E[q] += l.c[q] * Math.max(l.d[1], 0); const lt = li.map((l) => ({ ...l, c: [l.c[0] / E[0], l.c[1] / E[1], l.c[2] / E[2]] as V3 })), bg = this.bgAt(), s = Math.round(this.pos), pg = rgbl(s < 1 ? this.spec.cover.cloth : this.spec.spreads[Math.min(s, this.N) - 1].page);
        this.g.draw(this.B, view, proj, this.eye, lt, [0, 0.25, 0], 1.95, { sky: acc ? 2 : 1, mix: acc ? 1 / (i + 5) : 1, page: pg, bg, bgl: bg.map(lin) as V3, fill: [f / E[0], f / E[1], f / E[2]], fade: this.layout.fade });
        this.tick++;
    }

    kick() { if (!this.raf && this.run && !this.dead) this.raf = requestAnimationFrame(this.frame); }
    poke() { this.still = 0; this.kick(); }
    /** 描く部品の準備（画面は止まらない）。start の前に待つ */
    warm() { return this.g.warm(); }
    start() { this.run = true; this.last = performance.now(); this.poke(); }
    stop() { this.run = false; cancelAnimationFrame(this.raf); this.raf = 0; }
    /** 見開きごとの置き場所。jump なら、すぐに */
    /** 紙をつまんでいる間は、指にすぐ付いてくるように */
    grip = false;
    /** ページのはしが、とじ目から x（右いっぱいで1・左いっぱいで-1）にある時の、めくりぐあい 0〜1 */
    bend(x: number) { const v = Math.acos(clamp(x, -1, 1)) / Math.PI; let a = 0, z = 1; for (let i = 0; i < 24; i++) { const m = (a + z) / 2; if (easePage(m) < v) a = m; else z = m; } return v <= 0 ? 0 : v >= 1 ? 1 : (a + z) / 2; }
    /** その逆：めくりぐあいから、はしの場所 */
    edge(t: number) { return Math.cos(Math.PI * easePage(clamp(t, 0, 1))); }
    place(l: Lay[], jump = false) { this.layT = l; if (jump || !this.lays) this.lays = l.map((v) => ({ ...v })); this.kick(); }
    size(w: number, h: number, dpr: number) { this.W = w; this.H = h; this.dpr = dpr; this.poke(); }
    go(p: number, jump = false) { this.target = clamp(p, 0, this.N); if (jump) { this.pos = this.target; this.need(Math.round(p)); this.need(Math.round(p) + 1); this.poke(); } else this.kick(); }
    look(x: number, y: number) { this.pxT = clamp(x, -1, 1); this.pyT = clamp(y, -1, 1); this.kick(); }
    set(k: string, v: number, jump = false) { this.liveT[k] = v; if (jump) this.live[k] = v; this.poke(); }
    /** 画面の点（-1〜1）にある紙の名前。手前の物を優先 */
    pick(x: number, y: number): string {
        if (!this.vp) return ""; let best = 1e9, id = ""; for (const h of this.hits) { const p = [h.q.a, h.q.b, h.q.c, h.q.d].map((v) => project(this.vp!, v)); const r = inv(p, x, y); if (!r) continue; const u = h.q.u0 + (h.q.u1 - h.q.u0) * r[0], m = this.T[h.tex]?.mask; if (m && m[Math.min(47, Math.floor((1 - r[1]) * 48)) * 48 + Math.min(47, Math.floor(u * 48))] < 100) continue; const w = (p[0][2] + p[2][2]) / 2; if (w < best) { best = w; id = h.id; } } return id;
    }
    /** 紙の名前 → 画面の場所（-1〜1） */
    where(id: string): [number, number] | null { const h = this.hits.find((q) => q.id === id); if (!h || !this.vp) return null; const c = mul(add(add(h.q.a, h.q.b), add(h.q.c, h.q.d)), 0.25), p = project(this.vp, c); return [p[0], p[1]]; }
    destroy() { this.dead = true; this.stop(); this.g.gl.getExtension("WEBGL_lose_context")?.loseContext(); }
    pose = async (s: number, n = 160) => { this.go(s, true); for (let i = 0; i < 100 && !this.loaded(s); i++) await new Promise((r) => setTimeout(r, 50)); this.run = false; this.still = 0; for (let i = 0; i < n; i++) { this.still++; this.paint(); } };
}
const rgbl0 = (v: V3): V3 => v.map(lin) as V3;
/** 四角の中の位置（逆の双一次） */
function inv(p: [number, number, number][], x: number, y: number): [number, number] | null {
    const tri = (a: number[], b: number[], c: number[]) => { const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d; return [u, v, 1 - u - v]; };
    let t = tri(p[0], p[1], p[2]); if (t.every((v) => v >= 0)) return [t[1] + t[2], t[2]]; t = tri(p[0], p[2], p[3]); if (t.every((v) => v >= 0)) return [t[1], t[1] + t[2]]; return null;
}
void dot;
