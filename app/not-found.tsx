import Link from "next/link";
import type { Metadata, Viewport } from "next";

export const viewport: Viewport = { themeColor: "#C9BBF4" };

export const metadata: Metadata = { title: "ページが見つかりません", robots: { index: false, follow: true } };

export default function NotFound() {
    return (
        <main className="lost">
            <img src="/book/clara-point.webp" alt="" width="410" height="820" loading="lazy" />
            <div>
                <p className="lost__n">404ページ</p>
                <h1 className="h2"><span>このページは、</span><span>まだ、白い紙。</span></h1>
                <Link href="/" className="btn btn--big">表紙にもどる</Link>
            </div>
        </main>
    );
}
