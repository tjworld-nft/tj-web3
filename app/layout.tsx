import type { Metadata, Viewport } from "next";
import { AI_WORKS, BOOKS, FUSION_WORKS, LINKS, SITE_URL } from "./content";
import "./globals.css";

const TITLE = "TJ（吉田哲司）｜海も、AIも、とびだす。しかけ絵本のポートフォリオ";
const DESCRIPTION =
    "PADIコースディレクター × AIクリエイター、TJ（吉田哲司）のポートフォリオ。三浦の海で1,500名以上のダイバーを育て、AIで本・音楽・まんが・アプリ・映像をつくる。僕の仕事を、めくると紙が立ち上がる1冊のしかけ絵本にしました。";

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: {
        default: TITLE,
        template: "%s | TJ",
    },
    description: DESCRIPTION,
    applicationName: "TJ Portfolio",
    authors: [{ name: "TJ（吉田哲司）", url: SITE_URL }],
    creator: "TJ（吉田哲司）",
    publisher: "AquaBit LAB",
    keywords: [
        "TJ",
        "ティージェー",
        "吉田哲司",
        "PADIコースディレクター",
        "AIクリエイター",
        "AIウェビナー",
        "Vibe Coding",
        "Claude Code",
        "三浦 海の学校",
        "AquaBit LAB",
        "Blue Logbook",
        "魚歌",
        "WebGL",
        "ポートフォリオ",
    ],
    alternates: { canonical: "/" },
    openGraph: {
        type: "profile",
        locale: "ja_JP",
        url: SITE_URL,
        siteName: "TJ Portfolio",
        title: TITLE,
        description: DESCRIPTION,
        images: [
            {
                url: "/og-popup-2026-12.jpg",
                width: 1200,
                height: 630,
                alt: "海も、AIも、とびだす。— TJ のしかけ絵本",
                type: "image/jpeg",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: TITLE,
        description: DESCRIPTION,
        images: ["/og-popup-2026-12.jpg"],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
        },
    },
    formatDetection: { telephone: false },
};

export const viewport: Viewport = {
    themeColor: "#FFD45E",
    colorScheme: "light",
};

const APP_KIND: Record<string, string> = { bluelogbook: "SportsApplication", imameshi: "FoodAndDrinkApplication", "kakurenbo-dive": "GameApplication", ryumyaku: "TravelApplication" };

/** 構造化データ（Person + WebSite + ProfilePage + 作品） */
const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "Person",
            "@id": `${SITE_URL}/#person`,
            name: "吉田哲司",
            alternateName: ["TJ", "ティージェー", "Tetsuji Yoshida"],
            url: SITE_URL,
            image: `${SITE_URL}/brand/tj-portrait.webp`,
            mainEntityOfPage: { "@id": `${SITE_URL}/#page` },
            jobTitle: ["PADIコースディレクター", "AIクリエイター"],
            description: DESCRIPTION,
            knowsAbout: [
                "スクーバダイビング",
                "PADI インストラクター育成",
                "生成AI",
                "Vibe Coding",
                "AIウェビナー",
                "AI音楽制作",
                "iOSアプリ開発",
                "AIショート動画の制作",
                "AIによる業務の自動化",
                "小さなお店・個人事業のAI導入",
                "AIエージェント・AIスキルの設計",
                "Blender による3D映像",
                "WebGL / WebGPU",
            ],
            worksFor: [
                { "@type": "Organization", name: "AquaBit LAB", url: LINKS.aquabit },
                { "@type": "Organization", name: "三浦 海の学校", url: LINKS.marine },
            ],
            sameAs: [
                LINKS.marine,
                LINKS.instructor,
                LINKS.aquabit,
                LINKS.music,
                LINKS.spotifyArtist,
                LINKS.appleMusicArtist,
                LINKS.lineStickers,
            ],
        },
        {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            url: SITE_URL,
            name: TITLE,
            description: DESCRIPTION,
            inLanguage: "ja",
            publisher: { "@id": `${SITE_URL}/#person` },
        },
        {
            "@type": "ProfilePage",
            "@id": `${SITE_URL}/#page`,
            url: SITE_URL,
            name: TITLE,
            inLanguage: "ja",
            isPartOf: { "@id": `${SITE_URL}/#website` },
            mainEntity: { "@id": `${SITE_URL}/#person` },
            primaryImageOfPage: `${SITE_URL}/og-popup-2026-12.jpg`,
        },
        // App Store のアプリ（どれも無料）。content.ts に足せば、ここにも入る
        ...[...FUSION_WORKS, ...AI_WORKS].filter((w) => w.kind.startsWith("iOS App")).map((w) => ({
            "@type": "MobileApplication",
            name: w.title,
            description: w.body,
            operatingSystem: "iOS",
            applicationCategory: APP_KIND[w.id] ?? "LifestyleApplication",
            url: w.extra?.find((e) => e.label === "App Store")?.href ?? w.href,
            author: { "@id": `${SITE_URL}/#person` },
            offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
        })),
        {
            "@type": "MusicAlbum",
            name: "魚歌 - UO-UTA -",
            byArtist: { "@type": "MusicGroup", name: "ティージェー", url: LINKS.music },
            numTracks: 19,
            datePublished: "2026-07-30",
            url: LINKS.music,
        },
        ...BOOKS.map((b) => ({
            "@type": "Book",
            name: b.title,
            author: { "@id": `${SITE_URL}/#person` },
            url: b.link,
        })),
    ],
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="ja"
            suppressHydrationWarning
        >
            <head>
                <link
                    rel="preload"
                    href="/fonts/tj-kirigami-v3.woff2"
                    as="font"
                    type="font/woff2"
                    crossOrigin="anonymous"
                />
                <script
                    type="application/ld+json"
                    // 構造化データは静的な自前オブジェクトのみを埋め込む
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
                />
            </head>
            <body>{children}</body>
        </html>
    );
}
