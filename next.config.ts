import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ホームディレクトリに余分な package-lock.json があるとワークスペースルートを
  // 誤検出して CSS の解決に失敗するため、このプロジェクトを明示的にルートにする。
  turbopack: {
    root: process.cwd(),
  },
  // 手元（~/Documents は iCloud 同期）では、ビルドの出力を同期しない名前にする。
  // iCloud が .next を「dev 2」のように複製すると、古いCSSが出続ける事故が起きたため。
  // Vercel では従来どおり .next。
  ...(process.env.VERCEL ? {} : { distDir: ".next.nosync" }),
  // 番号つき（?v=…・ファイル名の v1）の絵と書体は、長くおぼえてもらう。番号なしの絵は1日だけ
  async headers() {
    const long = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    return [
      { source: "/book/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
      { source: "/book/:path*", has: [{ type: "query", key: "v" }], headers: long },
      { source: "/fonts/:path*", headers: long },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
};

export default nextConfig;
