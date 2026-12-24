import Link from "next/link";
import type { ReactNode } from "react";

/** 規約などの、文字だけのページ。1枚の紙 */
export default function Doc({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="doc">
            <header className="bar"><Link className="bar__tj" href="/" aria-label="TJ トップへ">TJ</Link><Link className="bar__b bar__a" href="/">絵本にもどる</Link></header>
            <main className="doc__p"><h1>{title}</h1>{children}</main>
        </div>
    );
}
