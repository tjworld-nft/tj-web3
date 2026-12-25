"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AI_WORKS, BOOKS, FUSION_WORKS, LINKS, TOPIC_GROUPS, type Work } from "../../content";
import { APP_ORDER, BOOK_ORDER, COLORS, V } from "./spec";
import type { Book } from "./engine/book";
import { rustle, setSound } from "./sound";

const WORKS: Record<string, Work> = Object.fromEntries([...FUSION_WORKS, ...AI_WORKS].map((w) => [w.id, w]));
const NAMES = ["表紙", "はじめまして", "海", "アプリ", "本とまんが", "映画と歌", "スタンプ", "つくる", "お手紙"];
const N = 8;
/** 横に並べる画面（本が右・文字が左）。css の @media と同じにする */
const WIDE = "(min-aspect-ratio: 3/2), (min-width: 900px) and (min-aspect-ratio: 21/20)";
/** 見開きごとの、本と紙の外わく [左, 右, 下, 上]（作業フォルダの box.mjs で測った） */
const BOX = [[-0.815, 0.981, -1.045, 0.662], [-1.375, 1.37, -0.834, 1.162], [-1.327, 1.324, -0.848, 1.462], [-1.386, 1.382, -0.835, 1.239], [-1.374, 1.369, -0.852, 1.036], [-1.391, 1.387, -0.86, 0.959], [-1.354, 1.349, -0.847, 0.62], [-1.367, 1.362, -0.844, 0.978], [-1.37, 1.365, -0.857, 0.968]];
type Sel = { app: string; book: string; group: number; topic: number };
type Stick = { id: string; n: string; x: number; y: number; r: number; w: number };

/** 「｜」の所でだけ折れる文（iPhone の Safari は、言葉の途中で折ってしまう） */
const ph = (t: string) => t.split("｜").map((x, i) => <span key={i} className="nw">{x}</span>);

/** お手紙に書く、ひとこと [ボタン, 紙に書く文, LINEで送る文] */
const WISH = [["習いたい", ["AIを、", "習いたい。"], "AIを習いたいです。"], ["頼みたい", ["仕事を、", "頼みたい。"], "仕事を頼みたいです。"], ["潜りたい", ["海に、", "潜りたい。"], "ダイビングをしたいです。"]] as const;

const Ext = ({ href, children, className = "btn" }: { href: string; children: ReactNode; className?: string }) => (
    <a className={className} href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>{children}</a>
);

export default function BookSite({ children }: { children?: ReactNode }) {
    const cv = useRef<HTMLCanvasElement>(null), book = useRef<Book | null>(null), main = useRef<HTMLElement>(null), chips = useRef<HTMLDivElement>(null);
    const [live, setLive] = useState(false), [cur, setCur] = useState(0), [sel, setSel] = useState<Sel>({ app: "bluelogbook", book: "start-diving", group: 0, topic: 0 });
    const [wish, setWish] = useState(-1), [note, setNote] = useState(false), [snd, setSnd] = useState(false), [stk, setStk] = useState<Stick[]>([]), [menu, setMenu] = useState(false), [dive, setDive] = useState(0);
    const spin = useRef(0), grp = useRef(0), popT = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

    /** 紙が、ぴょんと上がる */
    const hop = useCallback((id: string) => { const b = book.current; if (!b) return; b.set("p:" + id, 1); clearTimeout(popT.current[id]); popT.current[id] = setTimeout(() => b.set("p:" + id, 0), 420); rustle(0.3); }, []);
    const pickApp = useCallback((id: string) => { setSel((s) => ({ ...s, app: id })); hop("app:" + id); }, [hop]);
    const pickBook = useCallback((id: string) => { setSel((s) => ({ ...s, book: id })); hop("bk:" + id); }, [hop]);
    const turnWheel = useCallback((to?: number) => { setSel((s) => { const n = TOPIC_GROUPS[s.group].topics.length, t = to ?? (s.topic + 1) % n; let d = t - s.topic; if (d > n / 2) d -= n; if (d < -n / 2) d += n; spin.current += d; book.current?.set("wheel", (spin.current / n) * Math.PI * 2); return { ...s, topic: t }; }); rustle(0.25); }, []);
    /** 相手をえらぶ：盤の紙を入れかえて、くるっと1回まわす */
    const pickGroup = useCallback((g: number) => { grp.current = g; spin.current = 0; setSel((s) => ({ ...s, group: g, topic: 0 })); const b = book.current; if (b) import("./spec").then(({ wheel }) => { if (grp.current !== g) return; b.swap("wheel", wheel(TOPIC_GROUPS[g].topics.map((t) => t.title))); b.set("wheel", -Math.PI * 2, true); b.set("wheel", 0); }); rustle(0.3); }, []);
    const sink = useCallback((v: number) => { setDive(v); book.current?.set("dive", v / 100); }, []);

    /** 封筒の紙に、文字を書く */
    const write = useCallback(async (n: number) => {
        setWish(n); setNote(false); hop("clara"); const im = new Image(); im.src = "/book/letter.webp" + V; await im.decode(); const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext("2d")!, k = c.width / 1200; x.drawImage(im, 0, 0); x.scale(k, k);
        x.fillStyle = "#23366B"; x.textAlign = "center"; const [a, b] = WISH[n][1]; x.font = '900 66px "TJ Kirigami"'; x.fillText(a, 596, 262); x.fillText(b, 604, 352); x.font = '900 34px "TJ Kirigami"'; x.textAlign = "left"; x.fillText("TJへ", 366, 192); book.current?.redraw("letter", c);
    }, [hop]);

    useEffect(() => {
        const root = document.documentElement, q = new URLSearchParams(location.search), still = q.get("book") === "off" || (matchMedia("(prefers-reduced-motion: reduce)").matches && q.get("book") !== "on");
        const secs = [...main.current!.querySelectorAll<HTMLElement>("[data-sp]")]; let drag: { k: string; el?: HTMLElement; id?: string; x: number; y: number; v: number; a?: number } | null = null, tops: number[] = [], hs: number[] = [], b: Book | null = null, off = false, act = -1, timer = 0;
        const measure = () => { tops = secs.map((s) => s.getBoundingClientRect().top + scrollY); hs = secs.map((s) => s.offsetHeight); };
        const at = () => { const y = scrollY; let i = 0; for (let k = 0; k < tops.length; k++) if (y >= tops[k] - 1) i = k; const l = (y - tops[i]) / hs[i], turn = 1 - innerHeight / hs[i]; return i >= N ? N : i + Math.min(1, Math.max(0, (l - turn * 0.86) / (1 - turn * 0.86))); };
        const mark = (p: number) => { const i = scrollY > tops[N] + hs[N] - innerHeight * 0.45 ? N + 1 : Math.round(p), bg = COLORS[i]?.bg ?? "#FFF6E3"; if (i !== act) { if (act >= 0) rustle(0.8); act = i; setCur(i); root.style.setProperty("--desk", bg); document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bg); } };
        const txt = secs.map((e) => e.querySelector<HTMLElement>(".txt")!), fade = (p: number) => txt.forEach((e, i) => { const d = p - i, o = !b || i === N && d > 0 ? 1 : d >= 0 ? 1 - d / 0.22 : 1 + (d + 0.06) / 0.3; e.style.opacity = String(Math.min(1, Math.max(0, o))); e.toggleAttribute("data-off", o <= 0.02); });
        // めくりかけで止まったら、あとは紙が自分で倒れる（進んでいた向きへ。指をはなしてから）
        let sy = scrollY, dir = 1, held = false, fall = 0;
        const settle = () => {
            if (!b || held || drag || document.hidden) return; const p = at(), i = Math.floor(p), f = p - i; if (i >= N || f < 0.03 || f > 0.985) return;
            const on = dir > 0 ? f > 0.12 : f > 0.88; scrollTo({ top: on ? tops[i + 1] : tops[i] + (hs[i] - innerHeight) * 0.85, behavior: "smooth" });
        };
        /** at() の逆：めくりぐあい → スクロールの場所 */
        const yOf = (p: number) => { const i = Math.min(N, Math.floor(p)), f = p - i, turn = 1 - innerHeight / hs[i]; return f < 1e-4 ? tops[i] + 1 : tops[i] + hs[i] * (turn * 0.86 + f * (1 - turn * 0.86)); };
        const wait = () => { clearTimeout(fall); fall = window.setTimeout(settle, 240); };
        const onScroll = () => { const p = at(); if (Math.abs(scrollY - sy) > 1) { dir = scrollY > sy ? 1 : -1; sy = scrollY; } mark(p); fade(p); b?.go(p); wait(); };
        const press = (e: TouchEvent) => { held = e.touches.length > 0; if (!held) wait(); };
        measure(); mark(at());
        // 本の置き場所：文字の空いている所に、見開きごとに、いちばん大きく入れる（css の .still も、同じ場所の計算）
        let same: { x: number; y: number; fit: number }[] = [];
        const layout = (jump = true) => {
            measure(); if (!b || !cv.current) return; const w = cv.current.clientWidth, h = cv.current.clientHeight, wide = matchMedia(WIDE).matches, low = h < 520;
            const rs = secs.map((e, i) => {
                const o = e.firstElementChild!.getBoundingClientRect(), t = txt[i].getBoundingClientRect(), [x0, x1, y0, y1] = BOX[i];
                const L = wide ? t.right - o.left + (low ? 4 : w * 0.02) : w * 0.012, R = wide ? w - (low ? 8 : 34) : w * 0.988, T = low ? 10 : wide ? 54 : 62, B = wide ? o.height - (low ? 8 : 30) : t.top - o.top - 12;
                return { L, R, T, B, x0, x1, y0, y1, fit: Math.max(0.2, Math.min((2 * (R - L)) / ((x1 - x0) * h), (2 * (B - T)) / ((y1 - y0) * h))) };
            });
            const least = Math.min(...rs.slice(1).map((r) => r.fit)); // 見開きごとに大きさが変わりすぎないように
            const lay = (r: (typeof rs)[0], f: number) => { const cy = wide ? (r.T + r.B) / 2 : r.B - Math.max(0, (r.B - r.T - ((r.y1 - r.y0) * f * h) / 2) * 0.45) - ((r.y1 - r.y0) * f * h) / 4; return { fit: f, x: ((r.L + r.R) / w - 1) - (f * (r.x0 + r.x1) * h) / (2 * w), y: 1 - (2 * cy) / h - (f * (r.y0 + r.y1)) / 2 }; };
            same = rs.map((r, i) => lay(r, i ? r.fit : r.fit * 0.85)); b.place(rs.map((r, i) => lay(r, i ? Math.min(r.fit, least * 1.22) : Math.min(r.fit, least * 1.3))), jump);
            if (jump) b.size(w, h, Math.min(devicePixelRatio || 1, w < 900 ? 2 : 1.75)); onScroll();
        };
        let iw = innerWidth; // 向きを変えたら、見ていたページのまま
        const relay = () => { const i = Math.min(Math.max(act, 0), N), turned = innerWidth !== iw && scrollY < tops[N] + hs[N] - innerHeight; iw = innerWidth; layout(); if (turned) { scrollTo({ top: tops[i], behavior: "instant" }); b?.go(i, true); fade(i); } };
        addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", relay); for (const k of ["touchstart", "touchend", "touchcancel"] as const) addEventListener(k, press, { passive: true });
        const ro = new ResizeObserver(() => { measure(); onScroll(); }); ro.observe(main.current!); const ts = new ResizeObserver(() => layout(false)); txt.forEach((e) => ts.observe(e));
        const boot = async (first: boolean) => {
            try {
                // 静止画の表紙が出てから、本を組み立てる
                if (document.readyState !== "complete") await new Promise((r) => addEventListener("load", r, { once: true }));
                await new Promise<void>((r) => ("requestIdleCallback" in window ? requestIdleCallback(() => r(), { timeout: 600 }) : setTimeout(r, 60)));
                const [{ Book: B }, { makeSpec }] = await Promise.all([import("./engine/book"), import("./spec")]);
                await Promise.race([document.fonts.load('900 40px "TJ Kirigami"', "とびだすTJ海紙"), new Promise((r) => setTimeout(r, 2500))]);
                if (off || !cv.current) return;
                b = new B(cv.current, makeSpec(TOPIC_GROUPS[grp.current].topics.map((t) => t.title)), { small: innerWidth < 900 }); book.current = b; (window as unknown as { __book: Book }).__book = b;
                b.set("spin", 0, true); layout(); const p0 = at(); b.go(p0, true); await b.warm(); if (off) return; b.start();
                // 静止画と同じ場所に置いて、影まで描けてから入れかえる
                const i0 = Math.round(p0); if (Math.abs(p0 - i0) < 0.01 && b.lays) { b.lays[i0] = { ...same[i0] }; b.wait = true; b.poke(); }
                for (let i = 0; i < 160 && !(b.loaded(i0) && b.frames > 2 && (b.still > 30 || i > 45)); i++) await new Promise((r) => setTimeout(r, 40));
                if (off) return; setTimeout(() => { if (b) { b.wait = false; b.poke(); } }, 120); setLive(true); root.classList.add("is-live");
                // はじめて来た時だけ、表紙が少し開いて、中がちらっと見える
                if (first && p0 < 0.01) { await new Promise((r) => setTimeout(r, 900)); if (!off && at() < 0.01) { b.go(0.34); rustle(0.5); await new Promise((r) => setTimeout(r, 950)); if (!off && at() < 0.01) b.go(at()); } }
            } catch (e) { console.warn("本を開けませんでした（静止画で表示）", e); b?.destroy(); b = null; book.current = null; }
        };
        // 長く裏に回すと、スマホが絵の部品を取り上げる。その間は静止画にして、返ってきたら本を作り直す
        const lost = (e: Event) => { e.preventDefault(); b?.stop(); b = null; book.current = null; root.classList.remove("is-live"); setLive(false); setStk([]); setDive(0); fade(0); }, back = () => { if (!off && !b) void boot(false); };
        if (!still) { cv.current!.addEventListener("webglcontextlost", lost); cv.current!.addEventListener("webglcontextrestored", back); void boot(true); }

        // 指・マウス
        const ndc = (x: number, y: number): [number, number] => [(x / innerWidth) * 2 - 1, 1 - ((y - (cv.current?.getBoundingClientRect().top ?? 0)) / (cv.current?.clientHeight || innerHeight)) * 2]; const UI = "a,button,input,summary,label,.card,.dlg,.stk,.idx,.foot,.bar";
        const tap = { x: 0, y: 0, id: "", t: 0 };
        const free = (e: Event) => !(e.target as HTMLElement).closest?.(UI);
        const move = (e: PointerEvent) => {
            if (sw && e.pointerId === sw.id && !drag) grab(e);
            if (drag) { e.preventDefault(); if (drag.k === "turn") pull(e); else if (drag.k === "dive") { const v = Math.min(100, Math.max(0, drag.v + ((e.clientY - drag.y) / (innerHeight * 0.3)) * 100)); setDive(v); b?.set("dive", v / 100); } else if (drag.k === "stk" && drag.el) { drag.el.style.left = e.pageX + "px"; drag.el.style.top = e.pageY + "px"; } return; }
            if (!b) return; if (e.pointerType === "mouse") { const [x, y] = ndc(e.clientX, e.clientY); b.look(x, y); const id = free(e) ? b.pick(x, y) : ""; root.classList.toggle("can-tap", !!id); root.classList.toggle("can-turn", !id && onBook(e)); if (id !== b.hover) { b.hover = id; } }
        };
        // 紙をつまんで、めくる：ページのはしが、指といっしょに動く（スクロールの場所を動かすので、ほかのしくみはそのまま）
        let sw: { x: number; y: number; id: number } | null = null, tn: { base: number; x: number; from: number; r: number } | null = null;
        const spine = (x: number) => { const l = b?.lays?.[Math.max(1, Math.min(N, Math.round(at())))], w = innerWidth, pw = l ? l.fit * (cv.current?.clientHeight ?? innerHeight) * 0.62 : w / 2; return { d: x - (l ? ((l.x + 1) / 2) * w : w / 2), pw }; };
        const onBook = (e: PointerEvent) => { if (!b || !free(e) || (e.target as HTMLElement).closest?.(".txt") || at() > N - 0.01 && scrollY > tops[N] + innerHeight * 0.3) return false; const { d, pw } = spine(e.clientX), r = secs[Math.min(N, Math.round(at()))].firstElementChild!.getBoundingClientRect(); return Math.abs(d) < pw * 1.12 && e.clientY > r.top + r.height * 0.12 && e.clientY < r.bottom; };
        const canTurn = (e: PointerEvent) => !!b && e.isPrimary && (e.pointerType === "mouse" ? e.button === 0 && onBook(e) : e.clientX > 20 && e.clientX < innerWidth - 20 && !!(e.target as HTMLElement).closest?.("[data-sp]") && !(e.target as HTMLElement).closest(".chips,input,.stk"));
        const grab = (e: PointerEvent) => {
            const dx = e.clientX - sw!.x, dy = e.clientY - sw!.y; if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; } if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
            const p = at(), n = Math.round(p), flat = Math.abs(p - n) < 0.03, base = flat ? (dx < 0 ? n : n - 1) : Math.floor(p); if (base < 0 || base >= N) { sw = null; return; }
            const { d, pw } = spine(sw!.x); tn = { base, x: e.clientX, from: flat ? (dx < 0 ? 1 : -1) : b!.edge(p - base), r: Math.max(pw * 0.6, Math.min(pw, Math.abs(d))) };
            px = e.clientX; way = dx < 0 ? 1 : -1; sw = null; tap.id = ""; drag = { k: "turn", x: -99, y: -99, v: 0 }; b!.grip = true; getSelection()?.removeAllRanges(); root.classList.add("is-turn"); rustle(0.35);
        };
        let px = 0, way = 1; // 指が最後に動いた向き（左＝進む）
        const pull = (e: PointerEvent) => { if (Math.abs(e.clientX - px) > 3) { way = e.clientX < px ? 1 : -1; px = e.clientX; } scrollTo({ top: yOf(tn!.base + b!.bend(tn!.from + (e.clientX - tn!.x) / tn!.r)), behavior: "instant" }); };
        const leave = () => { sw = null; if (!tn) return; tn = null; drag = null; held = false; if (b) b.grip = false; root.classList.remove("is-turn"); dir = way; sy = scrollY; clearTimeout(fall); fall = window.setTimeout(() => { dir = way; settle(); }, 70); };
        const keys = (e: KeyboardEvent) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0, t = e.target as HTMLElement; if (!d || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || t.closest?.("input,textarea,select") || scrollY > tops[N] + hs[N]) return; const i = Math.round(at()) + d; if (i < 0 || i > N) return; e.preventDefault(); scrollTo({ top: tops[i] + 1, behavior: still ? "instant" : "smooth" }); };
        const down = (e: PointerEvent) => { tap.id = ""; sw = canTurn(e) ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null; if (!b || !free(e)) return; const id = b.pick(...ndc(e.clientX, e.clientY)); tap.x = e.clientX; tap.y = e.clientY; tap.id = id; tap.t = e.timeStamp; if (id === "diver") { drag = { k: "dive", x: e.clientX, y: e.clientY, v: (b.live.dive ?? 0) * 100 }; } else if (id.startsWith("s:")) { const n = id.slice(2), el = document.createElement("img"); el.src = `/book/${n}.webp${V}`; el.className = "stk stk--drag"; el.style.left = e.pageX + "px"; el.style.top = e.pageY + "px"; document.body.append(el); b.set("gone:" + n, 1, true); drag = { k: "stk", el, id: n, x: e.clientX, y: e.clientY, v: 0 }; rustle(0.5); } if (drag) { getSelection()?.removeAllRanges(); root.classList.add("is-turn"); } }; // 引っぱっている間は、文字を選ばない
        const up = (e: PointerEvent) => { if (tn) return leave(); sw = null; root.classList.remove("is-turn"); if (drag?.k === "stk" && drag.el) { const n = drag.id!, r = ((n.charCodeAt(4) * 13) % 17) - 8, w = drag.el.offsetWidth; drag.el.remove(); setStk((s) => [...s, { id: n + e.timeStamp, n, x: e.pageX, y: e.pageY, r, w }]); rustle(0.4); drag = null; return; } const was = drag; drag = null; if (was && Math.hypot(e.clientX - was.x, e.clientY - was.y) > 6) return; if (!tap.id || Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 9) return; act_(tap.id); };
        const cancel = () => { if (tn) return leave(); sw = null; root.classList.remove("is-turn"); if (drag?.k === "stk") { drag.el?.remove(); b?.set("gone:" + drag.id, 0, true); } drag = null; tap.id = ""; };
        const act_ = (id: string) => { if (id.startsWith("app:")) pickApp(id.slice(4)); else if (id.startsWith("bk:")) pickBook(id.slice(3)); else if (id === "wheel") turnWheel(); else if (id === "line") open(LINKS.line, "_blank", "noopener"); else hop(id); };
        const touch = (e: TouchEvent) => { if (!b || !free(e)) return; const t = e.touches[0], id = b.pick(...ndc(t.clientX, t.clientY)); if (id.startsWith("s:") || id === "diver") e.preventDefault(); };
        addEventListener("pointermove", move, { passive: false }); addEventListener("pointerdown", down); addEventListener("pointerup", up); addEventListener("pointercancel", cancel); addEventListener("keydown", keys); main.current!.addEventListener("touchstart", touch, { passive: false });

        // 上映中の映像・ゆれ・回るレコード（その見開きを見ている時だけ）
        const vid = document.createElement("video"); vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = "none"; vid.src = "/book/film.mp4?v=2"; let last = 0; const t0 = performance.now();
        const loop = (now: number) => { timer = requestAnimationFrame(loop); if (!b || document.hidden) return; const s = Math.abs(b.pos - Math.round(b.pos)) < 0.3 ? Math.round(b.pos) : -1; if (s === 5) { if (vid.paused) vid.play().catch(() => {}); if (now - last > 40 && vid.readyState >= 2) { last = now; b.set("spin", (b.live.spin ?? 0) + 0.02, true); b.feed("screen", vid); } } else if (!vid.paused) vid.pause(); if (s === 2 && now - last > 33) { last = now; b.live.sway = (now - t0) / 1000; b.poke(); } };
        timer = requestAnimationFrame(loop);
        // Tab キーで進んだら、その見開きまで、めくる
        const tab = (e: FocusEvent) => { const t = e.target as HTMLElement, i = secs.indexOf(t.closest<HTMLElement>("[data-sp]")!); if (b && i >= 0 && Math.abs(at() - i) > 0.02 && t.matches(":focus-visible")) scrollTo({ top: tops[i] + 2 }); }; document.addEventListener("focusin", tab);
        const vis = () => { if (document.hidden) b?.stop(); else b?.start(); }; document.addEventListener("visibilitychange", vis);
        const cvs = cv.current; return () => { off = true; cvs?.removeEventListener("webglcontextlost", lost); cvs?.removeEventListener("webglcontextrestored", back); cancelAnimationFrame(timer); clearTimeout(fall); for (const k of ["touchstart", "touchend", "touchcancel"] as const) removeEventListener(k, press); removeEventListener("scroll", onScroll); document.removeEventListener("focusin", tab); removeEventListener("resize", relay); ts.disconnect(); removeEventListener("pointermove", move); removeEventListener("pointerdown", down); removeEventListener("pointerup", up); removeEventListener("pointercancel", cancel); removeEventListener("keydown", keys); document.removeEventListener("visibilitychange", vis); ro.disconnect(); vid.pause(); b?.destroy(); root.classList.remove("is-live"); };
    }, [hop, pickApp, pickBook, turnWheel]);

    // 立っているスマホを押した時、名前の札も見える所へ
    const center = (k?: HTMLElement | null) => { const c = chips.current; if (c && k) c.scrollTo({ left: k.offsetLeft - (c.clientWidth - k.offsetWidth) / 2, behavior: "smooth" }); };
    useEffect(() => center(chips.current?.querySelector<HTMLElement>('[aria-pressed="true"]')), [sel.app]);
    const app = WORKS[sel.app], bk = useMemo(() => BOOKS.find((b) => b.image.includes(`/${sel.book}.`))!, [sel.book]);
    const peel = () => { stk.forEach((s) => book.current?.set("gone:" + s.n, 0, true)); setStk([]); rustle(0.6); };

    const topics = TOPIC_GROUPS[sel.group].topics;
    return (
        <>
            <header className="bar">
                <a className="bar__tj" href="#top" aria-label="TJ 表紙へ">TJ</a>
                <button type="button" className="bar__b" aria-pressed={snd} onClick={() => { setSnd(!snd); setSound(!snd); if (!snd) rustle(0.8, true); }}>{snd ? "音 あり" : "音 なし"}</button>
                <button type="button" className="bar__b" aria-expanded={menu} aria-controls="toc" onClick={() => setMenu(!menu)}>もくじ</button>
            </header>
            <nav id="toc" className={"toc" + (menu ? " is-open" : "")} aria-label="もくじ">
                <ol>{NAMES.map((n, i) => (<li key={n}><a href={i ? "#" + COLORS[i].id : "#top"} aria-current={cur === i ? "true" : undefined} style={{ "--c": COLORS[i].page === "#FF5A5F" ? "#FF5A5F" : COLORS[i].bg } as CSSProperties} onClick={() => setMenu(false)}><span>{n}</span></a></li>))}
                    <li><a href="#index" aria-current={cur === N + 1 ? "true" : undefined} style={{ "--c": "#fff" } as CSSProperties} onClick={() => setMenu(false)}><span>さくいん</span></a></li></ol>
            </nav>
            {/* iPhone の Safari は、下の帯の色を「画面にはりついた部品」から、部品ごとに1回だけ取る。ページごとに新しい部品にすると、帯の色もめくれる */}
            <i key={cur} className="edge" style={{ background: COLORS[cur]?.bg ?? "#FFF6E3" }} aria-hidden="true" />
            <main ref={main} className={live ? "book is-live" : "book"}>
                <div className="stage" aria-hidden="true"><canvas ref={cv} /></div>
                {sp(0, "top", <>
                    <p className="who">TJ（吉田 哲司）</p>
                    <h1 className="h1"><span>海も、</span><span>AIも、</span><span>とびだす。</span></h1>
                    <p className="lead">{ph("僕の仕事を、｜紙のしかけ絵本に｜しました。")}</p>
                    <a className="btn btn--big" href="#hello">めくる<i aria-hidden="true">↓</i></a>
                </>)}
                {sp(1, "hello", <>
                    <h2 className="h2"><span>はじめ</span><span>まして。</span></h2>
                    <p className="lead">{ph("海で人に教えて、｜もうすぐ30年。｜いまは｜同じやり方で、｜AIでつくり、｜教えています。")}</p>
                    <dl className="nums"><div><dt>プロダイバーに</dt><dd>1997<small>年</small></dd></div><div><dt>認定したダイバー</dt><dd>1,500<small>人以上</small></dd></div><div><dt>AIのウェビナー</dt><dd>50<small>回以上</small></dd></div></dl>
                </>)}
                {sp(2, "sea", <>
                    <h2 className="h2"><span>海が、</span><span>しごと場。</span></h2>
                    <p className="lead">{ph("神奈川の三浦で、｜ダイビングを｜教えています。｜PADIコースディレクターです。")}</p>
                    <label className="pull"><span>ひっぱると、もぐる</span><input type="range" min={0} max={100} value={dive} onChange={(e) => sink(+e.target.value)} aria-valuetext={`水深 ${Math.round(dive / 5)}メートル`} /><output>{Math.round(dive / 5)}m</output></label>
                    <div className="row"><Ext href={LINKS.marine}>三浦 海の学校</Ext><Ext href={LINKS.instructor} className="lnk">インストラクター紹介</Ext></div>
                </>)}
                {sp(3, "apps", <>
                    <h2 className="h2"><span>アプリ、</span><span>8本。</span></h2>
                    <div className="chips" ref={chips} role="group" aria-label="アプリをえらぶ">{APP_ORDER.map((a) => (<button key={a} type="button" aria-pressed={sel.app === a} onClick={() => pickApp(a)} onFocus={(e) => center(e.currentTarget)}>{WORKS[a].title}</button>))}</div>
                    <div className="card" aria-live="polite"><h3>{app.title}</h3><p>{ph(SHORT[app.id])}</p><Ext href={app.href} className="lnk">{app.linkLabel}</Ext></div>
                </>)}
                {sp(4, "books", <>
                    <h2 className="h2"><span>本が12冊、</span><span>まんが24話。</span></h2>
                    <div className="card card--bk" aria-live="polite"><h3>{bk.title}</h3><p>{bk.subtitle}</p><div className="act"><Ext href={bk.link} className="lnk">Amazonで見る</Ext><button type="button" className="next" onClick={() => pickBook(BOOK_ORDER[(BOOK_ORDER.indexOf(sel.book as (typeof BOOK_ORDER)[number]) + 1) % BOOK_ORDER.length])}>つぎの本</button></div></div>
                    <div className="row"><Ext href={LINKS.manga}>まんがを読む</Ext></div>
                </>)}
                {sp(5, "film", <>
                    <h2 className="h2"><span>映画と、</span><span>歌。</span></h2>
                    <p className="lead">{ph("AIといっしょに、｜映像とアルバム3枚。")}</p>
                    <div className="row"><Ext href={LINKS.pvFilm}>映像を見る</Ext><Ext href={LINKS.music}>歌を聴く</Ext></div>
                    <div className="row"><Ext href={LINKS.spotifyArtist} className="lnk">Spotify</Ext><Ext href={LINKS.appleMusicArtist} className="lnk">Apple Music</Ext></div>
                </>)}
                {sp(6, "stamps", <>
                    <h2 className="h2"><span>スタンプ、</span><span>47セット。</span></h2>
                    <p className="lead only-live">{ph("はがして、｜好きな所に｜貼れます。")}</p>
                    <div className="row"><Ext href={LINKS.lineStickers}>LINEのお店</Ext>{stk.length > 0 && <button type="button" className="lnk" onClick={peel}>ぜんぶはがす</button>}</div>
                </>)}
                {sp(7, "make", <>
                    <h2 className="h2"><span>いっしょに、</span><span>つくる。</span></h2>
                    <p className="lead">{ph("海でも、AIでも、｜はじめての人に教えてきました。")}</p>
                    <div className="chips" role="group" aria-label="だれ向けかをえらぶ">{TOPIC_GROUPS.map((g, i) => (<button key={g.id} type="button" aria-pressed={sel.group === i} onClick={() => pickGroup(i)}>{g.label}</button>))}</div>
                    <div className="card" aria-live="polite"><p className="tag">{TOPIC_GROUPS[sel.group].id === "work" ? "教えること・作ること" : "教えられること"} {sel.topic + 1}／{topics.length}</p><h3>{topics[sel.topic].title}</h3><p>{ph(topics[sel.topic].can)}</p><div className="act"><button type="button" className="next" onClick={() => turnWheel()}>まわす</button><a className="lnk" href={`#tp-${TOPIC_GROUPS[sel.group].id}`} onClick={() => document.getElementById(`tp-${TOPIC_GROUPS[sel.group].id}`)?.setAttribute("open", "")}>ぜんぶ見る</a></div></div>
                    <div className="row">{TOPIC_GROUPS[sel.group].id === "work" ? <Ext href={LINKS.aiService}>AI導入の相談</Ext> : <Ext href={LINKS.contact}>習いたい方はこちら</Ext>}</div>
                </>)}
                {sp(8, "letter", <>
                    <h2 className="h2"><span>お手紙、</span><span>待ってます。</span></h2>
                    <p className="lead">{ph("ひとことで、｜大丈夫です。")}</p>
                    <div className="chips chips--w only-live" role="group" aria-label="手紙に書くことをえらぶ">{WISH.map((w, i) => (<button key={w[0]} type="button" aria-pressed={wish === i} onClick={() => write(i)}>{w[0]}</button>))}</div>
                    <div className="row"><a className="btn btn--line" href={LINKS.line} target="_blank" rel="noopener" onClick={() => { if (wish >= 0) navigator.clipboard?.writeText(`TJさんへ\n${WISH[wish][2]}`).then(() => setNote(true)).catch(() => {}); }}>LINEで送る</a></div>
                    <p className="note" aria-live="polite">{note ? "手紙の文をコピーしました。LINEに貼れます。" : ""}</p>
                </>)}
            </main>
            {stk.map((s) => (<img key={s.id} src={`/book/${s.n}.webp${V}`} alt="" className="stk" style={{ left: s.x, top: s.y, rotate: `${s.r}deg` }} onClick={() => { setStk((a) => a.filter((q) => q.id !== s.id)); book.current?.set("gone:" + s.n, 0, true); rustle(0.4); }} />))}
            {children}
            <noscript><style>{".bar__b, .next { display: none; }"}</style></noscript>
        </>
    );
}

function sp(i: number, id: string, children: ReactNode) {
    return (
        <section id={id} data-sp={i} className={"sp sp--" + COLORS[i].id} style={{ "--bg": COLORS[i].bg } as CSSProperties}>
            <div className="sp__in">
                <picture className="still" aria-hidden="true"><source media={WIDE} type="image/avif" srcSet={`/book/still-${i}-l.avif${V}`} /><source media={WIDE} srcSet={`/book/still-${i}-l.webp${V}`} /><source type="image/avif" srcSet={`/book/still-${i}-p.avif${V}`} /><img src={`/book/still-${i}-p.webp${V}`} alt="" loading={i ? "lazy" : "eager"} fetchPriority={i ? "auto" : "high"} decoding="async" /></picture>
                <div className="txt">{children}</div>
            </div>
        </section>
    );
}

/** カードに出す短い説明（くわしい説明は「さくいん」の先） */
const SHORT: Record<string, string> = {
    bluelogbook: "潜った海を、｜ぜんぶ手のひらに。｜ダイバーのための｜ログブック。",
    "umigaku-app": "歩いた歩数で、｜海の相棒と過ごす。｜三浦 海の学校の｜公式アプリ。",
    "kakurenbo-dive": "岩だと思ったら、｜タコだった。｜かくれた生きものを｜撮るゲーム。",
    imameshi: "「家族4人で1500円くらい」と、｜ことばで｜お店が探せる。",
    ryumyaku: "神社と、｜その土地のかたちを｜見る地図。｜尾根のつながりを｜金の線で。",
    hotoke: "お経に出てくる｜たとえ話を、｜ひとつずつ短く。｜原文もついている。",
    "gyoji-album": "誕生日も七五三も｜運動会も。｜子どもの行事を｜1枚ずつの券に。",
    "umi-himekuri": "月と潮と季節の暦を、｜毎日1枚の｜白い紙でめくる。",
};
