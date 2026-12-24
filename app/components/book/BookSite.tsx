"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AI_WORKS, BOOKS, FUSION_WORKS, LINKS, TOPICS, type Work } from "../../content";
import { APP_ORDER, BOOK_ORDER, COLORS } from "./spec";
import type { Book } from "./engine/book";
import { rustle, setSound } from "./sound";

const WORKS: Record<string, Work> = Object.fromEntries([...FUSION_WORKS, ...AI_WORKS].map((w) => [w.id, w]));
const NAMES = ["表紙", "はじめまして", "海", "アプリ", "本とまんが", "映画と歌", "スタンプ", "つくる", "お手紙"];
const N = 8;
/** 横に並べる画面（本が右・文字が左）。css の @media と同じにする */
const WIDE = "(min-aspect-ratio: 3/2), (min-width: 900px) and (min-aspect-ratio: 21/20)";
/** 見開きごとの、本と紙の外わく [左, 右, 下, 上]（作業フォルダの box.mjs で測った） */
const BOX = [[-0.815, 0.981, -1.045, 0.662], [-1.375, 1.37, -0.834, 1.162], [-1.327, 1.324, -0.848, 1.462], [-1.386, 1.382, -0.835, 1.239], [-1.374, 1.369, -0.852, 1.036], [-1.391, 1.387, -0.86, 0.959], [-1.354, 1.349, -0.847, 0.62], [-1.367, 1.362, -0.844, 0.978], [-1.37, 1.365, -0.857, 0.968]];
type Sel = { app: string; book: string; topic: number };
type Stick = { id: string; n: string; x: number; y: number; r: number; w: number };

const Ext = ({ href, children, className = "btn" }: { href: string; children: ReactNode; className?: string }) => (
    <a className={className} href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>{children}</a>
);

export default function BookSite({ children }: { children?: ReactNode }) {
    const cv = useRef<HTMLCanvasElement>(null), book = useRef<Book | null>(null), main = useRef<HTMLElement>(null), chips = useRef<HTMLDivElement>(null);
    const [live, setLive] = useState(false), [cur, setCur] = useState(0), [sel, setSel] = useState<Sel>({ app: "bluelogbook", book: "start-diving", topic: 0 });
    const [snd, setSnd] = useState(false), [stk, setStk] = useState<Stick[]>([]), [menu, setMenu] = useState(false), [dive, setDive] = useState(0);
    const spin = useRef(0), popT = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

    /** 紙が、ぴょんと上がる */
    const hop = useCallback((id: string) => { const b = book.current; if (!b) return; b.set("p:" + id, 1); clearTimeout(popT.current[id]); popT.current[id] = setTimeout(() => b.set("p:" + id, 0), 420); rustle(0.3); }, []);
    const pickApp = useCallback((id: string) => { setSel((s) => ({ ...s, app: id })); hop("app:" + id); }, [hop]);
    const pickBook = useCallback((id: string) => { setSel((s) => ({ ...s, book: id })); hop("bk:" + id); }, [hop]);
    const turnWheel = useCallback((to?: number) => { setSel((s) => { const n = TOPICS.length, t = to ?? (s.topic + 1) % n; let d = t - s.topic; if (d > n / 2) d -= n; if (d < -n / 2) d += n; spin.current += d; book.current?.set("wheel", (spin.current / n) * Math.PI * 2); return { ...s, topic: t }; }); rustle(0.25); }, []);
    const sink = useCallback((v: number) => { setDive(v); book.current?.set("dive", v / 100); }, []);

    useEffect(() => {
        const root = document.documentElement, q = new URLSearchParams(location.search), still = q.get("book") === "off" || (matchMedia("(prefers-reduced-motion: reduce)").matches && q.get("book") !== "on");
        const secs = [...main.current!.querySelectorAll<HTMLElement>("[data-sp]")]; let tops: number[] = [], hs: number[] = [], b: Book | null = null, off = false, act = -1, timer = 0;
        const measure = () => { tops = secs.map((s) => s.getBoundingClientRect().top + scrollY); hs = secs.map((s) => s.offsetHeight); };
        const at = () => { const y = scrollY; let i = 0; for (let k = 0; k < tops.length; k++) if (y >= tops[k] - 1) i = k; const l = (y - tops[i]) / hs[i], turn = 1 - innerHeight / hs[i]; return i >= N ? N : i + Math.min(1, Math.max(0, (l - turn * 0.86) / (1 - turn * 0.86))); };
        const mark = (p: number) => { const i = Math.round(p); if (i !== act) { if (act >= 0) rustle(0.8); act = i; setCur(i); root.style.setProperty("--desk", COLORS[i].bg); document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COLORS[i].bg); } };
        const txt = secs.map((e) => e.querySelector<HTMLElement>(".txt")!), fade = (p: number) => txt.forEach((e, i) => { const d = p - i, o = !b || i === N && d > 0 ? 1 : d >= 0 ? 1 - d / 0.22 : 1 + (d + 0.06) / 0.3; e.style.opacity = String(Math.min(1, Math.max(0, o))); e.style.visibility = o <= 0 ? "hidden" : ""; });
        const onScroll = () => { const p = at(); mark(p); fade(p); b?.go(p); };
        measure(); mark(at());
        // 本の置き場所：文字の空いている所に、見開きごとに、いちばん大きく入れる
        const layout = (jump = true) => {
            measure(); if (!b || !cv.current) return; const w = cv.current.clientWidth, h = cv.current.clientHeight, wide = matchMedia(WIDE).matches, low = h < 520;
            const rs = secs.map((e, i) => {
                const o = e.firstElementChild!.getBoundingClientRect(), t = txt[i].getBoundingClientRect(), [x0, x1, y0, y1] = BOX[i];
                const L = wide ? t.right - o.left + (low ? 4 : w * 0.02) : w * 0.012, R = wide ? w - (low ? 8 : 34) : w * 0.988, T = low ? 10 : wide ? 54 : 62, B = wide ? o.height - (low ? 8 : 30) : t.top - o.top - 12;
                return { L, R, T, B, x0, x1, y0, y1, fit: Math.max(0.2, Math.min((2 * (R - L)) / ((x1 - x0) * h), (2 * (B - T)) / ((y1 - y0) * h))) };
            });
            const least = Math.min(...rs.slice(1).map((r) => r.fit)); // 見開きごとに大きさが変わりすぎないように
            b.place(rs.map((r, i) => { const f = i ? Math.min(r.fit, least * 1.22) : Math.min(r.fit, least * 1.3), cy = wide ? (r.T + r.B) / 2 : r.B - Math.max(0, (r.B - r.T - ((r.y1 - r.y0) * f * h) / 2) * 0.45) - ((r.y1 - r.y0) * f * h) / 4; return { fit: f, x: ((r.L + r.R) / w - 1) - (f * (r.x0 + r.x1) * h) / (2 * w), y: 1 - (2 * cy) / h - (f * (r.y0 + r.y1)) / 2 }; }), jump);
            if (jump) b.size(w, h, Math.min(devicePixelRatio || 1, w < 900 ? 2 : 1.75)); onScroll();
        };
        const relay = () => layout();
        addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", relay);
        const ro = new ResizeObserver(() => { measure(); onScroll(); }); ro.observe(main.current!); const ts = new ResizeObserver(() => layout(false)); txt.forEach((e) => ts.observe(e));
        if (!still) (async () => {
            try {
                // 静止画の表紙が出てから、本を組み立てる
                if (document.readyState !== "complete") await new Promise((r) => addEventListener("load", r, { once: true }));
                await new Promise<void>((r) => ("requestIdleCallback" in window ? requestIdleCallback(() => r(), { timeout: 600 }) : setTimeout(r, 60)));
                const [{ Book: B }, { makeSpec }] = await Promise.all([import("./engine/book"), import("./spec")]);
                await Promise.race([document.fonts.load('900 40px "TJ Kirigami"', "とびだすTJ海紙"), new Promise((r) => setTimeout(r, 2500))]);
                if (off || !cv.current) return;
                b = new B(cv.current, makeSpec(TOPICS), { small: innerWidth < 900 }); book.current = b; (window as unknown as { __book: Book }).__book = b;
                b.set("spin", 0, true); layout(); const p0 = at(); b.go(p0, true); b.start();
                for (let i = 0; i < 160 && !(b.loaded(Math.round(p0)) && b.frames > 2); i++) await new Promise((r) => setTimeout(r, 40));
                if (off) return; setLive(true); root.classList.add("is-live");
            } catch (e) { console.warn("本を開けませんでした（静止画で表示）", e); b?.destroy(); b = null; book.current = null; }
        })();

        // 指・マウス
        const ndc = (x: number, y: number): [number, number] => [(x / innerWidth) * 2 - 1, 1 - (y / (cv.current?.clientHeight || innerHeight)) * 2]; const UI = "a,button,input,summary,label,.card,.dlg,.stk,.idx,.foot,.bar";
        let drag: { k: string; el?: HTMLElement; id?: string; x: number; y: number; v: number; a?: number } | null = null; const tap = { x: 0, y: 0, id: "", t: 0 };
        const free = (e: Event) => !(e.target as HTMLElement).closest?.(UI);
        const move = (e: PointerEvent) => {
            if (drag) { e.preventDefault(); if (drag.k === "dive") { const v = Math.min(100, Math.max(0, drag.v + ((e.clientY - drag.y) / (innerHeight * 0.3)) * 100)); setDive(v); b?.set("dive", v / 100); } else if (drag.k === "stk" && drag.el) { drag.el.style.left = e.pageX + "px"; drag.el.style.top = e.pageY + "px"; } return; }
            if (!b) return; if (e.pointerType === "mouse") { const [x, y] = ndc(e.clientX, e.clientY); b.look(x, y); const id = free(e) ? b.pick(x, y) : ""; root.classList.toggle("can-tap", !!id); if (id !== b.hover) { b.hover = id; } }
        };
        const down = (e: PointerEvent) => { tap.id = ""; if (!b || !free(e)) return; const id = b.pick(...ndc(e.clientX, e.clientY)); tap.x = e.clientX; tap.y = e.clientY; tap.id = id; tap.t = e.timeStamp; if (id === "diver") { drag = { k: "dive", x: e.clientX, y: e.clientY, v: (b.live.dive ?? 0) * 100 }; } else if (id.startsWith("s:")) { const n = id.slice(2), el = document.createElement("img"); el.src = `/book/${n}.webp`; el.className = "stk stk--drag"; el.style.left = e.pageX + "px"; el.style.top = e.pageY + "px"; document.body.append(el); b.set("gone:" + n, 1, true); drag = { k: "stk", el, id: n, x: e.clientX, y: e.clientY, v: 0 }; rustle(0.5); } };
        const up = (e: PointerEvent) => { if (drag?.k === "stk" && drag.el) { const n = drag.id!, r = ((n.charCodeAt(4) * 13) % 17) - 8, w = drag.el.offsetWidth; drag.el.remove(); setStk((s) => [...s, { id: n + e.timeStamp, n, x: e.pageX, y: e.pageY, r, w }]); rustle(0.4); drag = null; return; } const was = drag; drag = null; if (was && Math.hypot(e.clientX - was.x, e.clientY - was.y) > 6) return; if (!tap.id || Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 9) return; act_(tap.id); };
        const cancel = () => { if (drag?.k === "stk") { drag.el?.remove(); b?.set("gone:" + drag.id, 0, true); } drag = null; tap.id = ""; };
        const act_ = (id: string) => { if (id.startsWith("app:")) pickApp(id.slice(4)); else if (id.startsWith("bk:")) pickBook(id.slice(3)); else if (id === "wheel") turnWheel(); else if (id === "line") open(LINKS.line, "_blank", "noopener"); else hop(id); };
        const touch = (e: TouchEvent) => { if (!b || !free(e)) return; const t = e.touches[0], id = b.pick(...ndc(t.clientX, t.clientY)); if (id.startsWith("s:") || id === "diver") e.preventDefault(); };
        addEventListener("pointermove", move, { passive: false }); addEventListener("pointerdown", down); addEventListener("pointerup", up); addEventListener("pointercancel", cancel); main.current!.addEventListener("touchstart", touch, { passive: false });

        // 上映中の映像・ゆれ・回るレコード（その見開きを見ている時だけ）
        const vid = document.createElement("video"); vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = "none"; vid.src = "/book/film.mp4?v=2"; let last = 0, t0 = performance.now();
        const loop = (now: number) => { timer = requestAnimationFrame(loop); if (!b || document.hidden) return; const s = Math.abs(b.pos - Math.round(b.pos)) < 0.3 ? Math.round(b.pos) : -1; if (s === 5) { if (vid.paused) vid.play().catch(() => {}); if (now - last > 40 && vid.readyState >= 2) { last = now; b.live.spin = (b.live.spin ?? 0) + 0.02; b.feed("screen", vid); } } else if (!vid.paused) vid.pause(); if (s === 2 && now - last > 33) { last = now; b.live.sway = (now - t0) / 1000; b.poke(); } };
        timer = requestAnimationFrame(loop);
        const vis = () => { if (document.hidden) b?.stop(); else b?.start(); }; document.addEventListener("visibilitychange", vis);
        return () => { off = true; cancelAnimationFrame(timer); removeEventListener("scroll", onScroll); removeEventListener("resize", relay); ts.disconnect(); removeEventListener("pointermove", move); removeEventListener("pointerdown", down); removeEventListener("pointerup", up); removeEventListener("pointercancel", cancel); document.removeEventListener("visibilitychange", vis); ro.disconnect(); vid.pause(); b?.destroy(); root.classList.remove("is-live"); };
    }, [hop, pickApp, pickBook, turnWheel]);

    // 立っているスマホを押した時、名前の札も見える所へ
    useEffect(() => { const c = chips.current, k = c?.querySelector<HTMLElement>('[aria-pressed="true"]'); if (c && k) c.scrollTo({ left: k.offsetLeft - (c.clientWidth - k.offsetWidth) / 2, behavior: "smooth" }); }, [sel.app]);
    const app = WORKS[sel.app], bk = useMemo(() => BOOKS.find((b) => b.image.includes(`/${sel.book}.`))!, [sel.book]);
    const peel = () => { stk.forEach((s) => book.current?.set("gone:" + s.n, 0, true)); setStk([]); rustle(0.6); };

    return (
        <>
            <div className="stage" aria-hidden="true"><canvas ref={cv} /></div>
            <header className="bar">
                <a className="bar__tj" href="#top" aria-label="TJ 表紙へ">TJ</a>
                <button type="button" className="bar__b" aria-pressed={snd} onClick={() => { setSnd(!snd); setSound(!snd); if (!snd) rustle(0.8, true); }}>{snd ? "音 あり" : "音 なし"}</button>
                <button type="button" className="bar__b" aria-expanded={menu} aria-controls="toc" onClick={() => setMenu(!menu)}>もくじ</button>
            </header>
            <nav id="toc" className={"toc" + (menu ? " is-open" : "")} aria-label="もくじ">
                <ol>{NAMES.map((n, i) => (<li key={n}><a href={i ? "#" + COLORS[i].id : "#top"} aria-current={cur === i ? "true" : undefined} style={{ "--c": COLORS[i].page === "#FF5A5F" ? "#FF5A5F" : COLORS[i].bg } as CSSProperties} onClick={() => setMenu(false)}><span>{n}</span></a></li>))}
                    <li><a href="#index" style={{ "--c": "#fff" } as CSSProperties} onClick={() => setMenu(false)}><span>さくいん</span></a></li></ol>
            </nav>
            <main ref={main} className={live ? "book is-live" : "book"}>
                {sp(0, "top", <>
                    <p className="who">TJ（吉田 哲司）</p>
                    <h1 className="h1"><span>海も、</span><span>AIも、</span><span>とびだす。</span></h1>
                    <p className="lead">僕の仕事を、紙のしかけ絵本にしました。</p>
                    <a className="btn btn--big" href="#hello">めくる<i aria-hidden="true">↓</i></a>
                </>)}
                {sp(1, "hello", <>
                    <h2 className="h2"><span>はじめ</span><span>まして。</span></h2>
                    <p className="lead">海で人に教えて、もうすぐ30年。いまは同じやり方で、AIでつくり、教えています。</p>
                    <dl className="nums"><div><dt>プロダイバーに</dt><dd>1997<small>年</small></dd></div><div><dt>認定したダイバー</dt><dd>1,500<small>人以上</small></dd></div><div><dt>AIのウェビナー</dt><dd>50<small>回以上</small></dd></div></dl>
                </>)}
                {sp(2, "sea", <>
                    <h2 className="h2"><span>海が、</span><span>しごと場。</span></h2>
                    <p className="lead">神奈川の三浦で、ダイビングを教えています。PADIコースディレクターです。</p>
                    <label className="pull"><span>ひっぱると、もぐる</span><input type="range" min={0} max={100} value={dive} onChange={(e) => sink(+e.target.value)} aria-valuetext={`水深 ${Math.round(dive / 5)}メートル`} /><output>{Math.round(dive / 5)}m</output></label>
                    <div className="row"><Ext href={LINKS.marine}>三浦 海の学校</Ext><Ext href={LINKS.instructor} className="lnk">インストラクター紹介</Ext></div>
                </>)}
                {sp(3, "apps", <>
                    <h2 className="h2"><span>アプリ、</span><span>8本。</span></h2>
                    <div className="chips" ref={chips} role="group" aria-label="アプリをえらぶ">{APP_ORDER.map((a) => (<button key={a} type="button" aria-pressed={sel.app === a} onClick={() => pickApp(a)}>{WORKS[a].title}</button>))}</div>
                    <div className="card" aria-live="polite"><h3>{app.title}</h3><p>{SHORT[app.id]}</p><Ext href={app.href} className="lnk">{app.linkLabel}</Ext></div>
                </>)}
                {sp(4, "books", <>
                    <h2 className="h2"><span>本が12冊、</span><span>まんが24話。</span></h2>
                    <div className="card card--bk" aria-live="polite"><h3>{bk.title}</h3><p>{bk.subtitle}</p><div className="act"><Ext href={bk.link} className="lnk">Amazonで見る</Ext><button type="button" className="next" onClick={() => pickBook(BOOK_ORDER[(BOOK_ORDER.indexOf(sel.book as (typeof BOOK_ORDER)[number]) + 1) % BOOK_ORDER.length])}>つぎの本</button></div></div>
                    <div className="row"><Ext href={LINKS.manga}>まんがを読む</Ext></div>
                </>)}
                {sp(5, "film", <>
                    <h2 className="h2"><span>映画と、</span><span>歌。</span></h2>
                    <p className="lead">AIといっしょに、映像とアルバム3枚。</p>
                    <div className="row"><Ext href={LINKS.pvFilm}>映像を見る</Ext><Ext href={LINKS.music}>歌を聴く</Ext></div>
                    <div className="row"><Ext href={LINKS.spotifyArtist} className="lnk">Spotify</Ext><Ext href={LINKS.appleMusicArtist} className="lnk">Apple Music</Ext></div>
                </>)}
                {sp(6, "stamps", <>
                    <h2 className="h2"><span>スタンプ、</span><span>47セット。</span></h2>
                    <p className="lead only-live">はがして、好きな所に貼れます。</p>
                    <div className="row"><Ext href={LINKS.lineStickers}>LINEのお店</Ext>{stk.length > 0 && <button type="button" className="lnk" onClick={peel}>ぜんぶはがす</button>}</div>
                </>)}
                {sp(7, "make", <>
                    <h2 className="h2"><span>いっしょに、</span><span>つくる。</span></h2>
                    <p className="lead">AIの講座と、つくる仕事。</p>
                    <div className="card" aria-live="polite"><p className="tag">教えられること {sel.topic + 1}／{TOPICS.length}</p><h3>{TOPICS[sel.topic]}</h3><button type="button" className="next" onClick={() => turnWheel()}>まわす</button></div>
                    <div className="row"><Ext href={LINKS.aquabit}>AquaBit LAB</Ext></div>
                </>)}
                {sp(8, "letter", <>
                    <h2 className="h2"><span>お手紙、</span><span>待ってます。</span></h2>
                    <p className="lead">習いたい、頼みたい、潜りたい。ひとことで大丈夫です。</p>
                    <div className="row"><Ext href={LINKS.line} className="btn btn--line">LINEで送る</Ext></div>
                </>)}
            </main>
            {stk.map((s) => (<img key={s.id} src={`/book/${s.n}.webp`} alt="" className="stk" style={{ left: s.x, top: s.y, rotate: `${s.r}deg` }} onClick={() => { setStk((a) => a.filter((q) => q.id !== s.id)); book.current?.set("gone:" + s.n, 0, true); rustle(0.4); }} />))}
            {children}
        </>
    );
}

function sp(i: number, id: string, children: ReactNode) {
    return (
        <section id={id} data-sp={i} className={"sp sp--" + COLORS[i].id} style={{ "--bg": COLORS[i].bg } as CSSProperties}>
            <div className="sp__in">
                <picture className="still" aria-hidden="true"><source media={WIDE} srcSet={`/book/still-${i}-l.webp`} /><img src={`/book/still-${i}-p.webp`} alt="" loading={i ? "lazy" : "eager"} fetchPriority={i ? "auto" : "high"} decoding="async" /></picture>
                <div className="txt">{children}</div>
            </div>
        </section>
    );
}

/** カードに出す短い説明（くわしい説明は「さくいん」の先） */
const SHORT: Record<string, string> = {
    bluelogbook: "潜った海を、ぜんぶ手のひらに。ダイバーのためのログブック。",
    "umigaku-app": "歩いた歩数で、海の相棒と過ごす。三浦 海の学校の公式アプリ。",
    "kakurenbo-dive": "岩だと思ったら、タコだった。かくれた生きものを撮るゲーム。",
    imameshi: "「家族4人で1500円くらい」と、ことばでお店が探せる。",
    ryumyaku: "神社と、その土地のかたちを見る地図。尾根のつながりを金の線で。",
    hotoke: "お経に出てくるたとえ話を、ひとつずつ短く。原文もついている。",
    "gyoji-album": "誕生日も七五三も運動会も。子どもの行事を1枚ずつの券に。",
    "umi-himekuri": "月と潮と季節の暦を、毎日1枚の白い紙でめくる。",
};
