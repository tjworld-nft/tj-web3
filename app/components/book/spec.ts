import type { Layer, Paint, Spec, Tex, Live } from "./engine/book";
import { ASP } from "./aspects";

/** 見開きごとの色（机の色・紙の色） */
export const COLORS = [
    { id: "cover", bg: "#FFD45E", page: "#FF5A5F" },
    { id: "hello", bg: "#FFC93C", page: "#FFF6E3" },
    { id: "sea", bg: "#9ADCF3", page: "#FFF1CF" },
    { id: "apps", bg: "#FFA98A", page: "#FFF1DC" },
    { id: "books", bg: "#A9DC9B", page: "#FFF6E3" },
    { id: "film", bg: "#FFA5B8", page: "#FFE3E6" },
    { id: "stamps", bg: "#C9BBF4", page: "#F3EEFF" },
    { id: "make", bg: "#8ED3F0", page: "#EAF7FD" },
    { id: "letter", bg: "#FFE9B8", page: "#FFFDF6" },
] as const;

export const APP_ORDER = ["bluelogbook", "umigaku-app", "kakurenbo-dive", "imameshi", "ryumyaku", "hotoke", "gyoji-album", "umi-himekuri"] as const;
export const BOOK_ORDER = ["start-diving", "self-diving", "snorkel", "senior-diver", "brank-diver", "maindfulness", "marine", "sup", "kayac", "ai", "zenkun", "mi-chan"] as const;
export const ALBUMS = ["ddc", "cs", "uo"] as const;

const FONT = '"TJ Kirigami","Hiragino Kaku Gothic StdN","Hiragino Sans",sans-serif';
export const V = "?v=2026122502"; // 絵の中身を変えたら上げる
const url = (n: string): Tex => ({ url: `/book/${n}.webp${V}` });
const hOf = (n: string, w: number) => w / (ASP[n] || 1);
const PA: Record<string, number> = { plApp: 620 / 110, plNow: 3 };
const wOf = (n: string, h: number) => h * (ASP[n] || PA[n] || 1);

// ---- 印刷された紙（ページの地の絵）。ページは 1.24 × 1.5
const PWX = 744, PHX = 900;
const rnd = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const page = (base: string, f: Paint, no: number, left: boolean): Tex => ({
    w: PWX, h: PHX, paint: (c, w, h) => {
        c.fillStyle = base; c.fillRect(0, 0, w, h); c.save(); f(c, w, h); c.restore();
        const g = c.createLinearGradient(left ? w : 0, 0, left ? w - 90 : 90, 0); g.addColorStop(0, "rgba(60,40,20,.20)"); g.addColorStop(0.35, "rgba(60,40,20,.05)"); g.addColorStop(1, "rgba(60,40,20,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.fillStyle = "#23366B"; c.font = `900 26px ${FONT}`; c.textAlign = left ? "left" : "right"; c.fillText(String(no), left ? 30 : w - 30, h - 28);
    },
});
const dots = (col: string, r: number, gap: number): Paint => (c, w, h) => { c.fillStyle = col; for (let y = 0, j = 0; y < h + gap; y += gap, j++) for (let x = (j & 1) * gap * 0.5; x < w + gap; x += gap) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } };
const waves = (cols: string[], from: number): Paint => (c, w, h) => { cols.forEach((k, i) => { const y = from + ((h - from) / cols.length) * i; c.fillStyle = k; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x / 58 + i * 1.7) * 14); c.lineTo(w, h); c.fill(); }); };
const confetti = (cols: string[], n: number, sd: number): Paint => (c, w, h) => { const r = rnd(sd); for (let i = 0; i < n; i++) { c.save(); c.translate(r() * w, r() * h); c.rotate(r() * 6.3); c.fillStyle = cols[Math.floor(r() * cols.length)]; const s = 12 + r() * 20; if (i % 3 === 0) { c.beginPath(); c.arc(0, 0, s * 0.42, 0, 7); c.fill(); } else if (i % 3 === 1) c.fillRect(-s / 2, -s / 5, s, s / 2.5); else { c.beginPath(); c.moveTo(0, -s * 0.6); c.lineTo(s * 0.55, s * 0.4); c.lineTo(-s * 0.55, s * 0.4); c.fill(); } c.restore(); } };
const plaid = (a: string, b: string, s: number): Paint => (c, w, h) => { c.fillStyle = a; for (let x = 0; x < w; x += s * 2) c.fillRect(x, 0, s, h); c.fillStyle = b; for (let y = 0; y < h; y += s * 2) c.fillRect(0, y, w, s); };
const road = (left: boolean): Paint => (c, w, h) => { c.fillStyle = "#CDEBB6"; c.fillRect(0, 0, w, h); dots("#BCE2A2", 7, 44)(c, w, h); c.strokeStyle = "#FFF8EA"; c.lineWidth = 120; c.beginPath(); c.moveTo(0, h * 0.8); c.bezierCurveTo(w * 0.3, h * (left ? 0.72 : 0.8), w * 0.7, h * (left ? 0.8 : 0.72), w, h * 0.8); c.stroke(); c.strokeStyle = "#FFC93C"; c.lineWidth = 8; c.setLineDash([34, 26]); c.stroke(); };

/** 海の断面：色紙を重ねた層 */
const seaWall: Tex = {
    w: 1320, h: 660, paint: (c, w, h) => {
        const cols = ["#7FD6E4", "#52C1D6", "#36A6C9", "#2A8ABB", "#246FA6"]; const r = rnd(11); c.clearRect(0, 0, w, h);
        cols.forEach((k, i) => { const y = 30 + i * 118; c.save(); c.shadowColor = "rgba(10,40,80,.35)"; c.shadowBlur = 12; c.shadowOffsetY = -4; c.fillStyle = k; c.beginPath(); c.moveTo(0, h + 20); const a = r() * 6, p = 74 + r() * 50; for (let x = 0; x <= w; x += 6) c.lineTo(x, y + Math.sin(x / p + a) * 15 + Math.sin(x / 31 + a * 2) * 4); c.lineTo(w, h + 20); c.fill(); c.restore(); });
        c.fillStyle = "rgba(255,255,255,.55)"; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(r() * w, 90 + r() * (h - 130), 3 + r() * 8, 0, 7); c.fill(); }
    },
};
/** 目もりの札（右の柱） */
const ruler: Tex = { w: 90, h: 640, paint: (c, w, h) => { c.fillStyle = "#FFF6E3"; c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, 22); c.fill(); c.fillStyle = "#23366B"; c.font = `900 27px ${FONT}`; c.textAlign = "center"; ["0", "5", "10", "15", "20"].forEach((t, i) => { const y = 34 + i * ((h - 70) / 4); c.fillText(t, w / 2 - 10, y + 10); c.fillRect(w - 26, y - 2, 18, 5); }); } };
const plate = (t: string, bg: string, fg = "#fff", w = 420, h = 110, fs = 56): Tex => ({ w, h, paint: (c) => { c.fillStyle = bg; c.beginPath(); c.roundRect(3, 3, w - 6, h - 6, 20); c.fill(); c.fillStyle = fg; c.font = `900 ${fs}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, w / 2, h / 2 + 4); } });
const record = (label: string, a: string): Tex => ({ w: 420, h: 420, paint: (c) => { c.fillStyle = "#23366B"; c.beginPath(); c.arc(210, 210, 206, 0, 7); c.fill(); c.strokeStyle = "rgba(255,255,255,.16)"; c.lineWidth = 2; for (let r = 92; r < 200; r += 11) { c.beginPath(); c.arc(210, 210, r, 0, 7); c.stroke(); } c.fillStyle = a; c.beginPath(); c.arc(210, 210, 78, 0, 7); c.fill(); c.fillStyle = "#23366B"; c.font = `900 34px ${FONT}`; c.textAlign = "center"; c.fillText(label, 210, 182); c.fillStyle = "#FFF6E3"; c.beginPath(); c.arc(210, 210, 12, 0, 7); c.fill(); c.beginPath(); c.moveTo(210, 210); c.fillStyle = "rgba(255,255,255,.14)"; c.arc(210, 210, 200, -0.5, -0.15); c.fill(); c.beginPath(); c.moveTo(210, 210); c.arc(210, 210, 200, 2.64, 2.99); c.fill(); } });
/** 盤の題を2行に分ける：助詞のあとで、長さがそろう所 */
const two = (t: string): string[] => { let b = 0, m = t.length; for (let i = 2; i < t.length - 1; i++) { if (!"のをにとでな、・は".includes(t[i - 1]) || "はのをにとでも、・".includes(t[i]) || /[A-Z]・$/.test(t.slice(0, i))) continue; const k = Math.max(i, t.length - i); if (k < m) { m = k; b = i; } } return b && t.length > 8 ? [t.slice(0, b), t.slice(b)] : [t]; };
/** テーマの回転盤。10こまでは、2行で大きく書く */
export const wheel = (topics: readonly string[]): Tex => ({
    w: 1000, h: 1000, paint: (c) => {
        const n = topics.length, K = ["#FF5A5F", "#FFC93C", "#45C4C0", "#FF9EB5", "#57B66A", "#8ED3F0"], d = Math.PI / n, big = n < 13;
        topics.forEach((t, i) => {
            const a = i * d * 2 - Math.PI / 2, L = big ? two(t) : [t], max = big ? 316 : 336, base = big ? (n < 8 ? 56 : n < 10 ? 48 : 40) : 34;
            c.fillStyle = i === n - 1 ? "#FFA25B" : K[i % 6]; c.beginPath(); c.moveTo(500, 500); c.arc(500, 500, 492, a - d, a + d); c.fill();
            c.save(); c.translate(500, 500); c.rotate(a); c.fillStyle = "#23366B"; c.font = `900 ${base}px ${FONT}`;
            const fs = Math.min(base, (base * max) / Math.max(...L.map((x) => c.measureText(x).width))); c.font = `900 ${fs}px ${FONT}`; c.textAlign = big ? "center" : "right"; c.textBaseline = "middle";
            L.forEach((x, k) => c.fillText(x, big ? 312 : 474, 2 + (k - (L.length - 1) / 2) * fs * 1.14)); c.restore();
        });
        c.fillStyle = "#FFF6E3"; c.beginPath(); c.arc(500, 500, 118, 0, 7); c.fill(); c.fillStyle = "#FF5A5F"; c.beginPath(); c.arc(500, 500, 34, 0, 7); c.fill();
    },
});
const pointer: Tex = { w: 200, h: 200, paint: (c) => { c.fillStyle = "#23366B"; c.beginPath(); c.moveTo(100, 190); c.lineTo(30, 40); c.quadraticCurveTo(100, 0, 170, 40); c.fill(); } };
const screen = url("film"); // 上映の前に見える1コマ

/** 表紙 */
const cover: Tex = {
    w: 860, h: 1062, paint: (c, w, h) => {
        c.fillStyle = "#FF5A5F"; c.fillRect(0, 0, w, h); dots("#FF6C70", 9, 58)(c, w, h);
        c.fillStyle = "#C93F49"; c.fillRect(0, 0, 40, h); c.fillStyle = "rgba(255,255,255,.12)"; c.fillRect(40, 0, 5, h);
        c.strokeStyle = "#FFD45E"; c.lineWidth = 7; c.beginPath(); c.roundRect(76, 36, w - 112, h - 72, 34); c.stroke(); c.lineWidth = 2.5; c.beginPath(); c.roundRect(90, 50, w - 140, h - 100, 24); c.stroke();
        const cut = (t: string, x: number, y: number, fs: number, col: string) => { c.font = `900 ${fs}px ${FONT}`; c.textAlign = "center"; c.lineJoin = "round"; c.save(); c.shadowColor = "rgba(90,10,20,.45)"; c.shadowOffsetY = 7; c.shadowBlur = 9; c.strokeStyle = "#fff"; c.lineWidth = fs * 0.2; c.strokeText(t, x, y); c.restore(); c.fillStyle = col; c.fillText(t, x, y); };
        cut("とびだす、", w / 2 + 26, 268, 142, "#23366B"); cut("TJ。", w / 2 + 46, 560, 300, "#FF5A5F");
        c.fillStyle = "#FFF6E3"; c.font = `900 38px ${FONT}`; c.textAlign = "center"; c.fillText("海と、AIと、紙のしかけ。", w / 2 + 20, 660);
        c.font = `900 30px ${FONT}`; c.fillText("吉田 哲司", w / 2 + 20, h - 86);
        c.save(); c.beginPath(); c.roundRect(94, 54, w - 148, h - 108, 20); c.clip(); waves(["#45C4C0", "#2FA7B8", "#23366B"], 800)(c, w, h - 40); c.restore(); c.fillStyle = "#FFF6E3"; c.font = `900 32px ${FONT}`; c.fillText("さく・吉田 哲司（TJ）", w / 2 + 20, h - 84);
    },
};
const inside: Tex = page("#FFC93C", confetti(["#FFD768", "#FFB92E", "#FFE08C"], 70, 5), 0, true);

const float = (k: string, a: number, sp: number, ph = 0) => (s: Live) => Math.sin((s[k] ?? 0) * sp + ph) * a;
const pop = (id: string) => (s: Live) => (s["p:" + id] ?? 0) * 0.1;

export function makeSpec(topics: readonly string[]): Spec {
    const tex: Record<string, Tex> = {};
    for (const n of Object.keys(ASP)) tex[n] = url(n);
    Object.assign(tex, { cover, inside, seaWall, ruler, screen, pointer, wheel: wheel(topics), rec1: record("DDC", "#FFC93C"), rec2: record("CS", "#FF9EB5"), rec3: record("魚歌", "#45C4C0"), plRide: plate("ようこそ", "#45C4C0"), plApp: plate("App Store で公開中", "#FF5A5F", "#fff", 620, 110, 54), plManga: plate("まんが 24話", "#FF5A5F"), plNow: plate("上映中", "#FFC93C", "#23366B", 300, 100, 50) });
    const P = (k: string, f: (l: boolean) => Paint, base: string, no: number) => { tex[k + "L"] = page(base, f(true), no * 2, true); tex[k + "R"] = page(base, f(false), no * 2 + 1, false); };
    P("hello", (l) => confetti(["#FFC93C", "#FF9EB5", "#45C4C0", "#8ED3F0", "#FF5A5F"], 46, l ? 3 : 9), COLORS[1].page, 1);
    P("sea", (l) => (c, w, h) => { dots("#EFD9A3", 5, 40)(c, w, h); const r = rnd(l ? 21 : 33); for (let i = 0; i < 16; i++) { c.fillStyle = ["#FF9EB5", "#FFF6E3", "#FF8A5C", "#8ED3F0"][i % 4]; c.save(); c.translate(60 + r() * (w - 120), h * 0.62 + r() * h * 0.32); c.rotate(r() * 6); c.beginPath(); c.arc(0, 0, 15 + r() * 9, 0, Math.PI); c.fill(); c.restore(); } }, COLORS[2].page, 2);
    P("apps", (l) => road(l), COLORS[3].page, 3);
    P("books", (l) => plaid("rgba(87,182,106,.16)", "rgba(87,182,106,.16)", 46), COLORS[4].page, 4);
    P("film", (l) => dots("#FFCBD3", 13, 74), COLORS[5].page, 5);
    P("stamps", (l) => (c, w, h) => { dots("#E3D9FF", 6, 40)(c, w, h); c.strokeStyle = "#C9BBF4"; c.lineWidth = 4; c.setLineDash([14, 12]); c.beginPath(); c.roundRect(36, 36, w - 72, h - 100, 40); c.stroke(); }, COLORS[6].page, 6);
    P("make", (l) => (c, w, h) => { c.strokeStyle = "#CBE8F6"; c.lineWidth = 3; for (let x = 0; x < w; x += 42) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 42) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, COLORS[7].page, 7);
    P("letter", (l) => confetti(["#FF9EB5", "#A9DC9B", "#FFC93C", "#8ED3F0"], 40, l ? 14 : 27), COLORS[8].page, 8);

    const v = (t: string, z: number, al: number, w: number, o: Partial<Extract<Layer, { t: "v" }>> = {}): Layer => ({ t: "v", tex: t, z, al, w, h: hOf(t, w), ...o });
    const f = (t: string, side: -1 | 1, x: number, z: number, h: number, o: Partial<Extract<Layer, { t: "flap" }>> = {}): Layer => ({ t: "flap", tex: t, side, x, z, h, w: wOf(t, h), ...o });

    const SA = 101, SZ = -0.3;
    const sprd: Spec["spreads"] = [
        { ...COLORS[1], left: "helloL", right: "helloR", layers: [
            v("sunburst", -0.5, 100, 2.1, { id: "sun" }), v("tj", -0.14, 96, 1.42, { id: "tj" }),
            f("balloon", -1, 0.96, -0.02, 0.62, { yaw: 10, id: "balloon", dy: (s) => 0.02 + (s["p:balloon"] ?? 0) * 0.16 }),
            f("boat", 1, 0.96, 0.0, 0.36, { yaw: -12, id: "boat", from: 1.7 }),
            f("clara-hello", 1, 0.46, 0.4, 0.7, { yaw: -6, id: "clara", from: 1.3, dy: pop("clara") }),
            f("st-12", -1, 0.42, 0.46, 0.32, { yaw: 8, id: "st", from: 1.8, dy: pop("st") }),
        ] },
        { ...COLORS[2], left: "seaL", right: "seaR", cam: { el: 27, ty: 0.52, d: 1.04 }, layers: [
            v("fuji", -0.5, 101, 1.9, { y: 0.62 }), { t: "on", tex: "cape", z: SZ - 0.09, al: SA, x: -0.86, y: 0.52, w: wOf("cape", 0.72), h: 0.72, off: 0, id: "cape" },
            { t: "on", tex: "boat", z: SZ - 0.04, al: SA, x: 0.42, y: 0.8, w: 0.66, h: hOf("boat", 0.66), off: 0, id: "boat", roll: float("sway", 0.035, 1), dy: float("sway", 0.012, 1.4) },
            { t: "v", tex: "seaWall", z: SZ, al: SA, w: 2.16, h: 0.86 }, v("waves-back", SZ + 0.03, SA, 2.16, { y: 0.74 }),
            { t: "on", tex: "fish", z: SZ, al: SA, x: -0.52, y: 0.3, w: 0.62, h: hOf("fish", 0.62), off: 0.1, id: "fish", dx: (s) => -(s.dive ?? 0) * 0.16, dy: float("sway", 0.014, 0.9, 1) },
            { t: "on", tex: "diver", z: SZ, al: SA, x: 0.44, y: 0.5, w: 0.6, h: hOf("diver", 0.6), off: 0.16, id: "diver", rot: -0.06, dy: (s) => -(s.dive ?? 0) * 0.4 + Math.sin((s.sway ?? 0) * 1.1) * 0.01, dx: (s) => (s.dive ?? 0) * -0.06 },
            { t: "on", tex: "ruler", z: SZ, al: SA, x: 0.98, y: 0.04, w: 0.11, h: 0.76, off: 0.03 },
            v("kelp", 0.0, 104, 1.9, { h: 0.42 }),
        ] },
        { ...COLORS[3], left: "appsL", right: "appsR", cam: { el: 30, ty: 0.36 }, layers: [
            v("town", -0.52, 98, 2.24, { id: "town" }),
            ...APP_ORDER.map((n, i): Layer => { const side = i < 4 ? -1 : 1, k = i < 4 ? 3 - i : i - 4; return f("ph-" + n, side, 0.17 + k * 0.3, 0.16 - (k % 2) * 0.24 + 0.06, 0.62, { yaw: (k - 1) * -4, id: "app:" + n, from: 1.35 + k * 0.12, dy: pop("app:" + n) }); }),
            f("plApp", -1, 0.62, 0.62, 0.13, { from: 2, max: 62 }),
        ] },
        { ...COLORS[4], left: "booksL", right: "booksR", cam: { el: 33, ty: 0.36 }, layers: [
            v("library", -0.52, 97, 1.75, { id: "lib" }), f("mg-1", -1, 1.0, -0.28, 0.56, { yaw: 12, id: "manga", dy: pop("manga") }), f("mg-2", 1, 1.0, -0.28, 0.56, { yaw: 12, id: "manga", dy: pop("manga") }),
            v("clara-read", -0.18, 98, wOf("clara-read", 0.66), { id: "clara" }),
            ...BOOK_ORDER.map((n, i): Layer => { const row = i < 6 ? 0 : 1, j = i % 6, side = j < 3 ? -1 : 1, k = j < 3 ? 2 - j : j - 3; const h = ASP["bk-" + n] > 0.95 ? 0.24 : 0.31; return f("bk-" + n, side, 0.2 + k * (row ? 0.31 : 0.33) + (row ? 0.0 : 0.11), row ? 0.52 : 0.1, h, { yaw: 3 + k * 4, max: 76, id: "bk:" + n, from: 1.5 + k * 0.15, dy: pop("bk:" + n) }); }),
        ] },
        { ...COLORS[5], left: "filmL", right: "filmR", cam: { el: 27, ty: 0.46 }, layers: [
            { t: "v", tex: "screen", z: -0.27, al: 100, w: 1.3, h: 0.731, y: 0.235, id: "screen" }, v("theatre", -0.24, 100, 1.86, { id: "screen" }),
            f("clara-sing", -1, 1.0, 0.06, 0.62, { yaw: 8, id: "clara", dy: pop("clara") }), f("gramophone", 1, 1.0, 0.04, 0.54, { yaw: -8, id: "music", dy: pop("music") }),
            v("audience", 0.24, 100, 1.5, { h: 0.3 }),
            ...ALBUMS.flatMap((a, i): Layer[] => { const side = i ? 1 : -1, x = i === 1 ? 0.24 : 0.74 - (i ? 0 : 0.16), z = 0.55; return [
                { t: "decal", tex: "rec" + (i + 1), side, x: x + 0.13 * (side > 0 ? 1 : -1), z, w: 0.34, h: 0.34, lift: 0.01, spin: (s) => (s.spin ?? 0) * (i === 1 ? -1 : 1), id: "music" },
                { t: "decal", tex: "al-" + a, side, x, z, w: 0.37, h: 0.37, lift: 0.018, id: "music" }]; }),
        ] },
        { ...COLORS[6], left: "stampsL", right: "stampsR", cam: { el: 40, ty: 0.26 }, layers: [
            f("st-03", -1, 0.5, -0.36, 0.62, { yaw: 6, id: "s1", dy: pop("s1") }), f("st-09", 1, 0.5, -0.36, 0.62, { yaw: -6, id: "s2", dy: pop("s2") }),
            ...["st-01", "st-07", "st-12", "st-05", "st-13", "st-08", "st-16", "st-02", "st-11", "st-06", "st-14", "st-10"].map((n, i): Layer => { const side = i % 2 ? 1 : -1, k = i >> 1, col = k % 3, row = Math.floor(k / 3); const h = 0.29; return { t: "decal", tex: n, side, x: 0.24 + col * 0.37, z: 0.1 + row * 0.38, w: wOf(n, h), h, rot: ((i * 7) % 5 - 2) * 0.06, lift: 0.009, id: "s:" + n, show: (s) => (s["gone:" + n] ?? 0) < 0.5 }; }),
        ] },
        { ...COLORS[7], left: "makeL", right: "makeR", cam: { el: 36, ty: 0.3 }, layers: [
            v("robots", -0.34, 97, 1.7, { id: "robots" }), f("balloon", -1, 1.02, -0.1, 0.6, { yaw: 10, id: "balloon", dy: (s) => 0.02 + (s["p:balloon"] ?? 0) * 0.16 }),
            { t: "decal", tex: "wheel", side: 1, x: 0.6, z: 0.3, w: 0.84, h: 0.84, lift: 0.018, spin: (s) => s.wheel ?? 0, id: "wheel" }, { t: "decal", tex: "pointer", side: 1, x: 0.6, z: -0.145, w: 0.13, h: 0.13, lift: 0.03 },
            f("st-11", -1, 0.36, 0.36, 0.34, { yaw: 6, id: "st", dy: pop("st") }), f("st-10", -1, 0.86, 0.42, 0.34, { yaw: 12, id: "st2", dy: pop("st2") }),
        ] },
        { ...COLORS[8], left: "letterL", right: "letterR", cam: { el: 34, ty: 0.36 }, layers: [
            v("letter", -0.3, 97, 1.75, { id: "line" }), f("clara-hello", -1, 0.62, 0.34, 0.66, { yaw: 6, id: "clara", dy: pop("clara") }), f("st-06", 1, 1.04, 0.52, 0.34, { yaw: -8, id: "st", dy: pop("st") }),
            f("qr", 1, 0.5, 0.4, 0.66, { yaw: -3, id: "line" }),
        ] },
    ];
    return { tex, spreads: sprd, cover: { front: "cover", back: "cover", cloth: "#FF5A5F", bg: COLORS[0].bg, inside: "inside" } };
}
