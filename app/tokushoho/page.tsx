import Doc from "../components/book/Doc";
import type { Metadata, Viewport } from "next";

export const viewport: Viewport = { themeColor: "#9ADCF3" };

export const metadata: Metadata = {
    title: "特定商取引法に基づく表記",
    description: "TJ（AquaBit LAB / 三浦海の学校）の特定商取引法に基づく表記です。",
};

export default function TokushohoPage() {
    const items = [
        { label: "販売事業者", value: "TJ（吉田哲司）" },
        { label: "運営責任者", value: "吉田哲司" },
        { label: "所在地", value: "請求があった際に遅滞なく開示いたします" },
        { label: "電話番号", value: "請求があった際に遅滞なく開示いたします" },
        { label: "メールアドレス", value: "LINE公式アカウントよりお問い合わせください" },
        { label: "販売URL", value: "https://tj-web3.com" },
        {
            label: "販売価格",
            value: "各サービスページに記載の料金に準じます（税込表示）",
        },
        {
            label: "商品代金以外の必要料金",
            value: "インターネット接続料金、通信料金等はお客様のご負担となります",
        },
        {
            label: "お支払い方法",
            value: "銀行振込、各種電子決済（サービスにより異なります）",
        },
        {
            label: "お支払い時期",
            value: "サービスお申し込み時、または当方が指定する期日までにお支払いください",
        },
        {
            label: "商品の引き渡し時期",
            value: "ウェビナー：開催日当日 / マリンアクティビティ：予約日当日 / デジタルコンテンツ：決済確認後速やかに提供",
        },
        {
            label: "返品・キャンセルについて",
            value: "ウェビナー：開催3日前までのキャンセルは全額返金。それ以降のキャンセルは返金不可。\nマリンアクティビティ：開催3日前までのキャンセルは全額返金。前日・当日のキャンセルは料金の100%をキャンセル料としていただきます。天候等によりやむを得ず中止となった場合は全額返金または日程変更にて対応いたします。\nデジタルコンテンツ：その性質上、提供後の返品・返金はお受けできません。",
        },
        {
            label: "動作環境",
            value: "オンラインサービスをご利用の場合、インターネット環境およびZoom等のビデオ会議ツールが必要です",
        },
    ];

    return (
        <Doc title="特定商取引法に基づく表記">
            <dl className="tk">
                {items.map((item) => (<div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>))}
            </dl>
        </Doc>
    );
}
