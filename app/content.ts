/**
 * サイトに載せる文章・実績・リンクはすべてここに集約する。
 * 数字は「実際に確認できるもの」だけを載せる（作らない）。
 *   - 1,500名+ / ウェビナー50回+ / 参加500名+ … 本人確認済みの実績値
 *   - アプリ8本 … App Store で公開中（Blue Logbook / いまメシ / 海学 / 龍脈マップ / 仏のたとえ / うちの行事アルバム / 海の日めくり / かくれんぼダイブ）
 *   - アルバム3枚・魚歌19曲 … tj-music.com・各配信サービス
 *   - まんが24話 … miura-diving.com/manga/
 *   - 著書12冊 … 下の books の件数
 *   - LINEスタンプ・絵文字47セット … LINE STORE の作者ページの件数（2026-12-25確認）
 *   - 東京湾の動画 27万回 … Facebook の表示の記録（aquabit-lab.com/lab にも同じ数字）
 *   2026-12-25：アプリ8本は App Store の公開中を、まんが24話・スタンプ47は本番のページで確認ずみ
 */

export const SITE_URL = "https://www.tj-web3.com";

export const LINKS = {
    line: "https://lin.ee/obePsOF",
    marine: "https://miura-diving.com/",
    aquabit: "https://aquabit-lab.com/",
    music: "https://tj-music.com/",
    spotifyArtist: "https://open.spotify.com/artist/15LulfyOQ38iy3H7ce7Ivr",
    appleMusicArtist:
        "https://music.apple.com/jp/artist/%E3%83%86%E3%82%A3%E3%83%BC%E3%82%B8%E3%82%A7%E3%83%BC/1821365578",
    lineStickers: "https://store.line.me/stickershop/author/4627048/ja",
    blueLogbook: "https://apps.apple.com/jp/app/id6806158093",
    imameshi: "https://apps.apple.com/jp/app/id6806607641",
    umigakuApp: "https://miura-diving.com/umigaku-app/",
    umigakuAppStore: "https://apps.apple.com/jp/app/id6810276864",
    ryumyaku: "https://apps.apple.com/jp/app/id6831985741",
    ryumyakuGuide: "https://aquabit-lab.com/ryumyaku/",
    hotoke: "https://apps.apple.com/jp/app/id6832482210",
    hotokeGuide: "https://aquabit-lab.com/hotoke/",
    gyojiAlbum: "https://apps.apple.com/jp/app/id6833319101",
    gyojiAlbumGuide: "https://aquabit-lab.com/gyoji-album/",
    umiHimekuri: "https://apps.apple.com/jp/app/id6834386701",
    umiHimekuriGuide: "https://aquabit-lab.com/umi-himekuri/",
    kakurenbo: "https://apps.apple.com/jp/app/id6835076333",
    kakurenboSupport: "https://miura-diving.com/kakurenbo-dive/support/",
    manga: "https://miura-diving.com/manga/",
    winterFilm: "https://miura-diving.com/winter-diving/",
    pvFilm: "https://miura-diving.com/#film",
    instructor: "https://miura-diving.com/instructor/",
    seaLife: "https://miura-diving.com/sea-life/",
    lab: "https://aquabit-lab.com/lab",
    aiService: "https://aquabit-lab.com/ai-service",
    contact: "https://aquabit-lab.com/contact",
    kaisuken: "https://miura-diving.com/kaisuken/",
} as const;

/** プロフィールの数字（盛らない・作らない） */
export const STATS = [
    { value: "1997", unit: "", label: "プロダイバーになった年" },
    { value: "1,500", unit: "+", label: "認定したダイバー" },
    { value: "50", unit: "+", label: "AIウェビナー開催" },
    { value: "12", unit: "冊", label: "著書（Kindle ほか）" },
    { value: "47", unit: "", label: "LINEスタンプ・絵文字" },
    { value: "3", unit: "枚", label: "配信中のアルバム" },
    { value: "24", unit: "話", label: "解説まんが" },
    { value: "8", unit: "本", label: "App Store のアプリ" },
] as const;

/**
 * キャリアのダイブプロファイル。
 * depth はグラフ上の「深さ」（数字の意味ではなく、潜っていく感じを描くための相対値）。
 */
export const CAREER = [
    { year: "1997", title: "オーストラリアでプロダイバーに", depth: 0.08 },
    { year: "1999", title: "PADIインストラクター", depth: 0.2 },
    { year: "2001", title: "PADIコースディレクター", note: "インストラクターを育てる立場へ", depth: 0.34 },
    { year: "2010年代", title: "三浦の海をホームに", note: "城ヶ島・宮川湾", depth: 0.46 },
    { year: "2020年代", title: "AIでつくり、AIを教える", note: "ウェビナー・AquaBit LAB", depth: 0.7 },
    { year: "2026", title: "アプリ・歌・まんが・動画・自動化", note: "いま、いちばん深い所", depth: 0.94 },
] as const;

export type Work = {
    id: string;
    title: string;
    kind: string;
    /** 「いつ」— 年月だけ。日付は書かない */
    date: string;
    body: string;
    image: string;
    imageAlt: string;
    /** 画像の縦横比（CSS aspect-ratio） */
    ratio?: string;
    href: string;
    linkLabel: string;
    /** 一緒に潜ったもの（使った道具）。ログブックの "BUDDY" 欄 */
    buddy: string[];
    /** 水深の値（ログの "DEPTH"）。どの海域にある作品か */
    depth: string;
    video?: string;
    icon?: string;
    extra?: { label: string; href: string }[];
};

/** 40m ─ 海とAIがまざる層（ハロクライン）にある作品 */
export const FUSION_WORKS: Work[] = [
    {
        id: "uo-uta",
        title: "魚歌 ─ UO-UTA ─",
        kind: "AI Music / 3rd Album",
        date: "2026.07",
        body: "海の生き物を一匹ずつ主役にして、その暮らしを歌にした全19曲。アカテガニのスカ、ネコザメのスウィング。ジャンルの境界を泳ぎ渡るアルバム。",
        image: "/works/uo-uta.webp",
        imageAlt: "アルバム「魚歌 - UO-UTA -」のジャケット。海中を泳ぐダイバーと音符",
        ratio: "1 / 1",
        href: LINKS.music,
        linkLabel: "試聴する（tj-music.com）",
        buddy: ["Suno", "画像生成AI"],
        depth: "38m",
        extra: [
            { label: "Spotify", href: LINKS.spotifyArtist },
            { label: "Apple Music", href: LINKS.appleMusicArtist },
        ],
    },
    {
        id: "manga",
        title: "まんがで読むダイビング",
        kind: "AI Manga / 全24話",
        date: "2026.08 –",
        body: "「泳げないけど大丈夫？」「ひとりで行っていい？」── 申し込む前の不安に、1話3分のまんがで先回りして答える。作画はAI、監修はコースディレクター。動画版つき。",
        image: "/works/manga-collage.webp",
        imageAlt: "「まんがで読むダイビング」の表紙6話ぶん。クラゲの帽子をかぶった案内役のクララ",
        ratio: "1 / 1",
        href: LINKS.manga,
        linkLabel: "読む（miura-diving.com）",
        buddy: ["画像生成AI", "Claude", "音声合成AI"],
        depth: "39m",
    },
    {
        id: "bluelogbook",
        title: "Blue Logbook",
        kind: "iOS App",
        date: "2026.09",
        body: "潜った海を、ぜんぶ手のひらに。ダイバーのためのログブックアプリ。紙のログブックはそのままに、スマホにも残せるように。",
        image: "/works/bluelogbook.webp",
        imageAlt: "ダイビングのログブックアプリ「Blue Logbook」のApp Store公開のお知らせ",
        href: LINKS.blueLogbook,
        linkLabel: "App Store で見る",
        buddy: ["Flutter", "Claude Code", "Codex"],
        depth: "40m",
    },
    {
        id: "umigaku-app",
        title: "海学",
        kind: "iOS App",
        date: "2026.09",
        body: "三浦 海の学校の公式アプリ。歩いた歩数で海の相棒と過ごし、1日1枚の「海のタロット」や海のなかま図鑑を楽しむ。潜らない日も、海とのつながりが続くように。",
        image: "/works/umigaku-app.webp",
        imageAlt: "公式アプリ「海学」の画面3枚。ガチャで出会った海のなかま、歩数と相棒のホーム、今日の海のタロット",
        href: LINKS.umigakuApp,
        linkLabel: "アプリの案内を見る",
        buddy: ["Flutter", "Codex", "Claude Code", "画像生成AI"],
        depth: "41m",
        extra: [{ label: "App Store", href: LINKS.umigakuAppStore }],
    },
    {
        id: "kakurenbo-dive",
        title: "かくれんぼダイブ",
        kind: "iOS App / Game",
        date: "2026.11",
        body: "岩だと思ったら、タコだった。岩や海藻、砂の色をまねてかくれる海のいきもの36しゅるいを、3Dの海でさがして写真に撮るゲーム。アザラシのコロと7つのポイントへもぐり、撮った写真は案内役クララのログブックに貼られて、図鑑とアルバムが埋まっていく。広告なし・課金なし、オフラインで遊べる。",
        image: "/works/kakurenbo.webp",
        imageAlt: "iOSゲーム「かくれんぼダイブ」の画面3枚。岩の上で色をまねてかくれるタコ、見つけたカエルアンコウを撮って下のフィルムに写真が入ったところ、カクレクマノミなどが並ぶ図鑑（まだ見つけていないいきものは「？？？」）",
        href: LINKS.kakurenbo,
        linkLabel: "App Store で見る",
        buddy: ["three.js", "Flutter", "Claude Code", "Blender"],
        depth: "42m",
        extra: [{ label: "サポート", href: LINKS.kakurenboSupport }],
    },
    {
        id: "miura-site",
        title: "三浦 海の学校",
        kind: "Web / WebGPU",
        date: "2026.09",
        body: "写真の「海の部分だけ」が波打つトップページ。水面は2次元の波動方程式をGPUで解いて描いている。スクロールすると水深が増えていく下層ページ。",
        image: "/works/miura-diving-site.webp",
        imageAlt: "三浦 海の学校のWebサイトのトップページ",
        href: LINKS.marine,
        linkLabel: "サイトを見る",
        buddy: ["WebGPU", "three.js", "Claude Code"],
        depth: "43m",
    },
    {
        id: "pv",
        title: "粒子で描くPV",
        kind: "Film / 98 sec",
        date: "2026.09",
        body: "26万の粒子が集まって、波になり、ダイバーになり、魚になる。自作シェーダと実写を重ねた、三浦 海の学校のプロモーション映像。",
        image: "/works/pv-poster.webp",
        imageAlt: "三浦 海の学校のプロモーション映像のタイトル画面",
        video: "https://miura-diving.com/video/home/umigaku-pv-2026-teaser.mp4",
        href: LINKS.pvFilm,
        linkLabel: "映像を見る",
        buddy: ["Remotion", "three.js", "音楽生成AI"],
        depth: "44m",
    },
    {
        id: "winter",
        title: "海の季節は、終わらない。",
        kind: "Data Cinema / 62 sec",
        date: "2026.09",
        body: "気象庁の水温と気温の平年値が、そのまま構図になる映像。「寒くなったらダイビングはおしまい」を、データで静かにくつがえす。",
        image: "/works/winter-poster.webp",
        imageAlt: "データシネマ「海の季節は、終わらない。」の一場面。水温の曲線が水面になっている",
        href: LINKS.winterFilm,
        linkLabel: "映像を見る",
        buddy: ["気象庁オープンデータ", "Remotion", "GLSL"],
        depth: "45m",
    },
    {
        id: "map-films",
        title: "地図で見る、海のショート動画",
        kind: "Short Film / Data",
        date: "2026.10 –",
        body: "「東京湾の水を、ぜんぶ抜いたら？」「富士山が見える町を、ぜんぶ光らせたら。」── 国土地理院などの本物のデータを、3Dで動く約30秒に。東京湾の回は、Facebookで27万回見られた（2026年12月時点）。作り方も公開している。",
        image: "/works/map-films-2026-12.webp",
        imageAlt: "縦の短い動画の一場面が4つ。富士山が見える町、6,000年前の海、横から切った三浦半島、海からの距離で色をぬった関東",
        ratio: "1200 / 467",
        href: LINKS.lab,
        linkLabel: "作り方を見る",
        buddy: ["Blender", "国土地理院のデータ", "音声合成AI", "Claude Code"],
        depth: "46m",
    },
    {
        id: "kaisuken",
        title: "海の回数券",
        kind: "Web App",
        date: "2026.12",
        body: "残りの回数が、スマホで見えるダイビングの回数券。カードで買うと、発行の案内がメールで届く。お店もスマホで、使った回数を記録。手書きの台帳がいらない形にした。",
        image: "/works/kaisuken-2026-12.webp",
        imageAlt: "青い海の中で、黄色い回数券を3枚かかげるクララ",
        ratio: "1200 / 630",
        href: LINKS.kaisuken,
        linkLabel: "回数券の案内を見る",
        buddy: ["Codex", "Claude Code", "Stripe"],
        depth: "47m",
    },
];

/** 言葉の海（AI）で作ってきたもの */
export const AI_WORKS: Work[] = [
    {
        id: "aquabit",
        title: "AquaBit LAB",
        kind: "Studio & School",
        date: "Now",
        body: "AIを「使う」から「創る」へ。個人や小さなお店のAI導入サポートと、Discordで質問できるAI学習サロン。海とAI、二つの事業の母体。",
        image: "/works/aquabit-lab-site-2026-12.webp",
        imageAlt: "AquaBit LAB のWebサイト。白い板の上を水が流れ、水車を回す装置",
        href: LINKS.aquabit,
        linkLabel: "AquaBit LAB へ",
        buddy: ["Claude Code", "Codex", "Discord"],
        depth: "120m",
    },
    {
        id: "imameshi",
        title: "いまメシ",
        kind: "iOS App",
        date: "2026.09",
        body: "旅先で「今どこで食べるか」を30秒で決める。「家族4人で1500円くらい」とことばで探せて、対応機種ではiPhoneの中のAIが条件に読みかえる。",
        image: "/works/imameshi-screen-ai.webp",
        imageAlt: "iOSアプリ「いまメシ」の検索画面",
        ratio: "3 / 4",
        icon: "/works/imameshi-icon.webp",
        href: LINKS.imameshi,
        linkLabel: "App Store で見る",
        buddy: ["SwiftUI", "Foundation Models", "Claude Code"],
        depth: "180m",
    },
    {
        id: "ryumyaku",
        title: "龍脈マップ",
        kind: "iOS App",
        date: "2026.11",
        body: "神社と、その土地のかたちを見る地図。全国の神社・お寺・自然の場所 約10万か所と、国土地理院の標高から計算した尾根のつながり「龍脈」を金の線で描く。暦と方位、百人一首の便りも。",
        image: "/works/ryumyaku.webp",
        imageAlt: "iOSアプリ「龍脈マップ」の画面3枚。金の線で描いた尾根の地図、神社の「ここの読み方」、百人一首の便り",
        href: LINKS.ryumyaku,
        linkLabel: "App Store で見る",
        buddy: ["Flutter", "Claude Code", "国土地理院の標高", "OpenStreetMap"],
        depth: "210m",
        extra: [{ label: "案内とサポート", href: LINKS.ryumyakuGuide }],
    },
    {
        id: "hotoke",
        title: "仏のたとえ",
        kind: "iOS App",
        date: "2026.11",
        body: "お経に出てくるたとえ話を、ひとつずつ短く。パーリ語と漢訳のお経の、両方に伝わる話だけを選び、文をさわると原文の一句が出る。影絵の動画つき。",
        image: "/works/hotoke.webp",
        imageAlt: "iOSアプリ「仏のたとえ」の画面3枚。影絵のオープニング、きょうの一話と悩みの言葉、お話の文の原文（パーリ語と漢訳）",
        href: LINKS.hotoke,
        linkLabel: "App Store で見る",
        buddy: ["Flutter", "Claude Code", "SuttaCentral の原文", "音声合成AI"],
        depth: "220m",
        extra: [{ label: "案内とサポート", href: LINKS.hotokeGuide }],
    },
    {
        id: "gyoji-album",
        title: "うちの行事アルバム",
        kind: "iOS App",
        date: "2026.11",
        body: "子どもの行事を、1枚ずつの券にして並べる。生年月日を入れると誕生日・七五三・入学式・運動会・お正月が並び、その日に撮った写真をiPhoneの写真から日付で見つけて入れる。きょうだいが何人でも。写真はiPhoneの外に出さない。",
        image: "/works/gyoji-album.webp",
        imageAlt: "iOSアプリ「うちの行事アルバム」の画面3枚。3人の同じ歳の誕生日の写真が並ぶ画面、うち全体の次の行事、行事の日の写真と撮る・写真からえらぶのボタン（写真は試験用の絵）",
        href: LINKS.gyojiAlbum,
        linkLabel: "App Store で見る",
        buddy: ["Flutter", "Claude Code", "PhotoKit"],
        depth: "230m",
        extra: [{ label: "案内とサポート", href: LINKS.gyojiAlbumGuide }],
    },
    {
        id: "umi-himekuri",
        title: "海の日めくり",
        kind: "iOS App",
        date: "2026.11",
        body: "月と潮と季節の暦を、毎日1枚の白い紙でめくる日めくり。日付・月の形・旧暦・潮・節気・七十二候と、外に出れば確かめられる空や季節のひとことが1枚に。紙の月をまわすと日が進み、長く押すといまの空が見える。暦は端末の中で計算し、通信はしない。",
        image: "/works/umi-himekuri.webp",
        imageAlt: "iOSアプリ「海の日めくり」の画面3枚。日付・月の形・旧暦・潮・七十二候ときょうのひとことが載った日めくりの紙、紙を長く押すと見えるいまの空（月と星、月の出・月の入りの時刻）、めくった紙と一行がたまる紙の束",
        href: LINKS.umiHimekuri,
        linkLabel: "App Store で見る",
        buddy: ["WidgetKit", "画像生成AI", "国立天文台の暦（照合）"],
        depth: "235m",
        extra: [{ label: "案内とサポート", href: LINKS.umiHimekuriGuide }],
    },
    {
        id: "tj-music",
        title: "TJ Music",
        kind: "AI Music / 3 Albums",
        date: "2025 –",
        body: "Dive Drive Collection、Certification Symphony、そして魚歌。海の気分を、AIと一緒に曲にしてきた。公式サイトは、針を落とすと、レコードの上のねんどの人形が曲に合わせておどりだす。魚歌の全19曲を試聴できる。",
        image: "/works/tj-music-site-2026-12.webp",
        imageAlt: "TJ Music のWebサイト。赤いレコードの上で、ねんどのTJと青い魚がならんで回っている",
        href: LINKS.music,
        linkLabel: "tj-music.com",
        buddy: ["Suno", "WebGL2"],
        depth: "240m",
        extra: [
            { label: "Spotify", href: LINKS.spotifyArtist },
            { label: "Apple Music", href: LINKS.appleMusicArtist },
        ],
    },
    {
        id: "line-stamps",
        title: "LINEスタンプ",
        kind: "Illustration / 47 sets",
        date: "Now",
        body: "ゆるふわの海の生き物、クラゲ女子、戦国武将まで、ストアに並ぶのは47セット。企画から申請までの流れは、講座でも教えている。",
        image: "/works/line-stamps.webp",
        imageAlt: "TJが制作したLINEスタンプの一覧",
        href: LINKS.lineStickers,
        linkLabel: "ストアで見る",
        buddy: ["画像生成AI", "Canva"],
        depth: "310m",
    },
    {
        id: "agents",
        title: "AIエージェントと働く",
        kind: "Operations",
        date: "2026 –",
        body: "決まった時間になると、AIが動画を作り、別のAIが見直し、投稿を予約して、結果を知らせてくる。サイトの点検も、数字の記録も。人が決める所と、AIが回す所を分けて、小さな海のお店を、AIのチームと一緒に回している。",
        image: "/works/ai-agent.webp",
        imageAlt: "AIエージェントを表すイラスト",
        href: LINKS.aquabit,
        linkLabel: "相談する",
        buddy: ["OpenClaw", "Claude Code", "Codex"],
        depth: "380m",
        extra: [{ label: "しくみを見る", href: LINKS.lab }],
    },
];

/**
 * 教えられること（ウェビナー・講座のテーマ）。相手ごとに4つ。「まわす盤」は1つずつ、「さくいん」には全部出る。
 * can は、教えられる中身の一言。｜は折ってよい所（表示されない）。吉田さんが実際にやった事だけを書く。
 * 2026-12-25：吉田さんの17こは全部残し、Codex と Claude が別々に出した案から、記録のある22こを足した。
 *   「ChatGPTs・Gems」は、OpenAI のカスタムGPTが 2026-12-11 に終わり、Gems もスキルへ移るので「AIスキルの作り方」に。
 *   載せない物：税・法律・健康・投資の相談、集客や売上の約束、セキュリティ診断。
 * 変えたら：書体に無い字を tools/cut-chars.txt に足す／make の静止画を撮り直す／public/llms.txt も直す
 */
export const TOPIC_GROUPS = [
    {
        id: "first", label: "はじめて", who: "まだAIをさわっていない人",
        topics: [
            { title: "AI初心者のための一歩目", can: "何から始めるかを、｜いっしょに決める。" },
            { title: "スマホで始めるAI", can: "パソコンなしで。｜話しかけて、聞いてみる。" },
            { title: "AIへの頼み方", can: "いつもの日本語で、｜思った答えに近づける。" },
            { title: "くらしの中で使うAI", can: "旅の計画も、献立も、｜手紙の下書きも。" },
            { title: "むずかしい文をやさしく", can: "中学生にもわかる言葉に、｜AIで直す。" },
            { title: "AIの答えの確かめ方", can: "もっともらしい｜まちがいに、気づくために。" },
            { title: "AIに入れてはいけない物", can: "名前や仕事の秘密を、｜どこまで伏せるか。" },
        ],
    },
    {
        id: "use", label: "もっと使う", who: "少しさわっている人",
        topics: [
            { title: "AIの使い分け", can: "ChatGPT や Claude の、｜得意なことを知る。" },
            { title: "メールと文章を整える", can: "下書き、言い直し、｜長い文を短く。" },
            { title: "資料とスライドを作る", can: "読む人に合わせて、｜文と図を組み立てる。" },
            { title: "調べて、くらべて、決める", can: "良い点と弱い点を、｜表にして考える。" },
            { title: "教材と動画講義を作る", can: "授業や講座の中身を、｜スライドと動画に。" },
            { title: "AIっぽさを消す", can: "文も絵も、｜自分らしくなるまで直す。" },
            { title: "AIに自分のことを教える", can: "好みや決まりを、｜次の会話にも残す。" },
            { title: "AIスキルの作り方", can: "いつものやり方を書いて、｜何度も使えるように。" },
            { title: "AIチームの組み方", can: "作る係と、確かめる係に、｜分けて働いてもらう。" },
        ],
    },
    {
        id: "make", label: "つくる", who: "作品やアプリを作りたい人",
        topics: [
            { title: "AIでアプリを作る", can: "考える所から、｜App Store に｜出すまで。" },
            { title: "AIショート動画の作り方", can: "題えらびから、声、字幕、｜予約投稿まで。" },
            { title: "AIでゲームを作る", can: "思いつきから、｜遊べる形になるまで。" },
            { title: "AIで3D映像を作る", can: "Blender と地図のデータで、｜動く絵に。" },
            { title: "AIキャラクターの育て方", can: "まんが、3D、スタンプで、｜同じ子を動かす。" },
            { title: "AIで漫画を作る", can: "絵が描けなくても、｜話づくりから動画版まで。" },
            { title: "AIで絵本を作る", can: "お話から、｜Kindle で出すまで。" },
            { title: "AIでLINEスタンプを作る", can: "せりふ選びから、｜申請まで。" },
            { title: "AIで音楽を作る", can: "曲づくりから、｜配信するまで。" },
            { title: "AIで本を出す", can: "知っていることを、｜1冊にまとめる。" },
            { title: "NFT名刺を作る", can: "NFTを名刺に使う、｜考え方から。" },
            { title: "Vibe Coding 入門", can: "言葉で頼んで、｜作りながら直していく。" },
            { title: "Claude Code 入門", can: "自分のパソコンの中で、｜作って直してもらう。" },
            { title: "Codex 入門", can: "OpenAI の道具で、｜作る、見直す、調べる。" },
            { title: "Antigravity 入門", can: "Google の開発道具で、｜できることを知る。" },
        ],
    },
    {
        id: "work", label: "お店・会社", who: "AIを入れたいお店・会社・個人事業の人",
        topics: [
            { title: "うちの仕事にAIを入れる", can: "仕事を並べて、｜AIの分と人の分に分ける。" },
            { title: "仕事でAIを使う時の決まり", can: "お客さんの情報を、｜どこまで入れるか。" },
            { title: "問い合わせの返事を下書き", can: "よくある質問から、｜返事の型を作る。" },
            { title: "見積書・提案書・POP", can: "見積もりから、｜お店の値札まで。" },
            { title: "スタッフの手引きを作る", can: "頭の中のコツを、｜手順書に。" },
            { title: "社員みんなのAI研修", can: "同じ所から始めて、｜自分の仕事で試す。" },
            { title: "自動化システムの組み方", can: "AIが回す所と、｜人が決める所を分ける。" },
            { title: "公式LINEを使いやすく", can: "あいさつ、メニュー、｜返事の文まで。" },
            { title: "Googleのお店情報を整える", can: "写真、商品、｜予約の入口を見直す。" },
            { title: "お店のSNSとブログ", can: "題材さがしから、｜予約投稿まで。" },
            { title: "AIでHP・LPを作る", can: "検索やAIにも伝わる、｜申し込みのページを。" },
            { title: "お店のアプリを作る", can: "紙の回数券や台帳を、｜スマホに。" },
        ],
    },
];

/** 言葉の海を漂うことば（背景の発光プランクトンになる） */
export const SEA_WORDS = [
    "海", "光", "潜", "泡", "波", "魚", "月", "創", "言", "夢", "学", "声", "歌", "潮", "青",
    "AI", "Claude", "Codex", "WebGPU", "GLSL", "Suno", "Flutter", "Swift", "Remotion",
    "prompt", "token", "{ }", "</>", "=>", "01", "∞", "λ", "Δ", "✦",
    "クラゲ", "ことば", "ひかり", "うみ",
] as const;

export type Book = {
    title: string;
    subtitle: string;
    image: string;
    link: string;
    badge?: string;
    shelf: "sea" | "ai" | "picture";
};

export const BOOKS: Book[] = [
    { title: "ダイビングのはじめ方", subtitle: "「私にはムリ・・」から「潜りたい」に変わる", image: "/books/start-diving.png", link: "https://amzn.to/40BBpqn", shelf: "sea" },
    { title: "はじめてのセルフダイビング", subtitle: "自由と安全を楽しむための第一歩", image: "/books/self-diving.png", link: "https://amzn.to/4003YO7", shelf: "sea" },
    { title: "今日から始めるごきげんスノーケリング", subtitle: "プロが教える安心安全テクニック", image: "/books/snorkel.png", link: "https://amzn.to/44ToUbh", shelf: "sea" },
    { title: "60代からのダイビング入門", subtitle: "海に一歩、人生にひと花", image: "/books/senior-diver.png", link: "https://amzn.to/40z9qaN", shelf: "sea" },
    { title: "ブランクダイバー復活ガイド", subtitle: "半年以上潜っていない人のためのロードマップ", image: "/books/brank-diver.png", link: "https://amzn.to/44eH3kD", shelf: "sea" },
    { title: "水中で学ぶマインドフルネス", subtitle: "Amazonの売れ筋（スポーツ）で、1位になった本", image: "/books/maindfulness.png", link: "https://amzn.to/3I9PdlI", badge: "Amazon 1位", shelf: "sea" },
    { title: "マリンアクティビティ完全ガイド", subtitle: "親子で楽しむ、プロが教える海の遊び方", image: "/books/marine.png", link: "https://amzn.to/44LzvpB", shelf: "sea" },
    { title: "はじめてのSUP", subtitle: "ドキドキの初体験から、ワンちゃんとの水上散歩まで", image: "/books/sup.png", link: "https://amzn.to/3TSlwYL", shelf: "sea" },
    { title: "やさしいシーカヤック入門", subtitle: "大切な人と、海の上で過ごす時間", image: "/books/kayac.png", link: "https://amzn.to/4nxWYCa", shelf: "sea" },
    { title: "AIは、あなたの「魔法の杖」", subtitle: "知識ゼロでも大丈夫。今日から使えるAI超入門", image: "/books/ai.png", link: "https://amzn.to/45TGvBY", shelf: "ai" },
    { title: "うみがめになったぜん君の大冒険", subtitle: "AmazonのAI絵本ランキングで、2位になった絵本", image: "/books/zenkun.png", link: "https://amzn.to/4ny1P6k", badge: "Amazon 2位", shelf: "picture" },
    { title: "おかしだいすき みーちゃん", subtitle: "AI絵本。Kindle Unlimited で読み放題", image: "/books/mi-chan.png", link: "https://amzn.to/3TmIyqI", shelf: "picture" },
];

/** 「AIに聞く」ボタン。訪問者が自分のAIでTJのことを調べられるようにする */
export const ASK_AI_PROMPT = `TJ（吉田哲司）について知りたいです。まず ${SITE_URL}/llms.txt と ${SITE_URL}/ を読んでください。
そのうえで、私の目的（AIを学びたい／制作や講演を頼みたい／ダイビングを始めたい など）を先に1つ質問してから、
TJに頼めること・頼めないことを率直に整理してください。
料金や空き状況など最新の情報は、LINE公式アカウント（${LINKS.line}）で確認するよう案内してください。`;

export const ASK_AI_TARGETS = [
    { name: "ChatGPT", href: (q: string) => `https://chatgpt.com/?q=${encodeURIComponent(q)}` },
    { name: "Claude", href: (q: string) => `https://claude.ai/new?q=${encodeURIComponent(q)}` },
    { name: "Perplexity", href: (q: string) => `https://www.perplexity.ai/search?q=${encodeURIComponent(q)}` },
] as const;
