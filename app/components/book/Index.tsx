import { AI_WORKS, ASK_AI_PROMPT, ASK_AI_TARGETS, BOOKS, CAREER, FUSION_WORKS, LINKS, STATS, TOPIC_GROUPS, type Work } from "../../content";

const PAGE: Record<string, number> = { "uo-uta": 5, manga: 4, bluelogbook: 3, "umigaku-app": 3, "kakurenbo-dive": 3, "miura-site": 2, pv: 5, winter: 5, aquabit: 7, imameshi: 3, ryumyaku: 3, hotoke: 3, "gyoji-album": 3, "umi-himekuri": 3, "tj-music": 5, "line-stamps": 6, agents: 7, "map-films": 5, kaisuken: 2 };
const ANCHOR = ["top", "hello", "sea", "apps", "books", "film", "stamps", "make", "letter"];
const A = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noopener">{children}</a>;

const Row = ({ w }: { w: Work }) => (
    <li className="ix">
        <details>
            <summary><span className="ix__t">{w.title}</span><span className="ix__d" aria-hidden="true" /><span className="ix__p">{PAGE[w.id] * 2}</span></summary>
            <div className="ix__b"><img src={w.image} alt={w.imageAlt} loading="lazy" style={{ aspectRatio: (w.ratio || "8 / 5").replace(/ /g, "") }} /><p>{w.body}</p><p className="ix__l"><A href={w.href}>{w.linkLabel}</A>{w.extra?.map((e) => <A key={e.href} href={e.href}>{e.label}</A>)}<a href={"#" + ANCHOR[PAGE[w.id]]}>このページへ</a></p><p className="ix__m">{w.date}・{w.buddy.join("・")}</p></div>
        </details>
    </li>
);

/** 絵本の最後の「さくいん」。くわしい説明とリンクは、全部ここにある */
export default function Index() {
    const all = [...FUSION_WORKS, ...AI_WORKS];
    return (
        <section id="index" className="idx" aria-labelledby="idx-h">
            <div className="idx__in">
                <h2 id="idx-h" className="h2">さくいん</h2>
                <div className="idx__g">
                    <div><h3>つくった物</h3><ul>{all.map((w) => <Row key={w.id} w={w} />)}</ul></div>
                    <div>
                        <h3>本</h3><ul className="bks">{BOOKS.map((b) => <li key={b.link}><A href={b.link}><img src={`/book/bk-${b.image.split("/").pop()!.replace(".png", "")}.webp`} alt={b.title} loading="lazy" width="120" height="180" /></A></li>)}</ul>
                        <h3>教えられること</h3>{TOPIC_GROUPS.map((g) => <details className="tpg" id={`tp-${g.id}`} key={g.id} open={g.id === "first"}><summary><span className="ix__t">{g.label}</span><span className="ix__d" aria-hidden="true" /><span className="ix__p">{g.topics.length}</span></summary><ul className="tps">{g.topics.map((t) => <li key={t.title}><b>{t.title}</b><span>{t.can.replace(/｜/g, "")}</span></li>)}</ul></details>)}
                    </div>
                    <div>
                        <h3>これまで</h3><ol className="car">{CAREER.map((c) => <li key={c.year}><b>{c.year}</b>{c.title}</li>)}</ol>
                        <h3>数字</h3><dl className="sts">{STATS.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}{s.unit}</dd></div>)}</dl>
                        <h3>TJのことを、AIに聞く</h3><p className="ix__l">{ASK_AI_TARGETS.map((t) => <A key={t.name} href={t.href(ASK_AI_PROMPT)}>{t.name}</A>)}</p>
                    </div>
                </div>
            </div>
            <p className="colo">この絵本は、紙の折れ方を計算して、あなたの画面の中で立ち上げています。動画ではありません。</p>
            <footer className="foot">
                <p className="foot__l"><A href={LINKS.marine}>三浦 海の学校</A><A href={LINKS.aquabit}>AquaBit LAB</A><A href={LINKS.music}>TJ Music</A><a href="/privacy-policy">プライバシーポリシー</a><a href="/tokushoho">特定商取引法</a><a href="/terms">利用規約</a></p>
                <p>© {new Date().getFullYear()} TJ / AquaBit LAB</p>
            </footer>
        </section>
    );
}
