import BookSite from "./components/book/BookSite";
import Index from "./components/book/Index";

/** ページ全体が、1冊のしかけ絵本。スクロールでめくれる（しくみは app/components/book/engine/） */
export default function Home() {
    return (
        <>
            <a className="skip" href="#index">さくいん（文字だけの一覧）へ</a>
            <BookSite><Index /></BookSite>
        </>
    );
}
