# tools

## 見出しの書体（`public/fonts/tj-kirigami-v1.woff2`）

Zen Kaku Gothic New Black（SIL OFL）の角を、はさみで切ったように作りかえた「TJ Kirigami」。使う字だけ入っている。

1. `cut-chars.txt` に、足したい字を書く
2. `python3 tools/cut-font.py <ZenKakuGothicNew-Black.ttf>`
3. 公開ずみの書体を変える時は、名前の `v1` を上げる（`app/globals.css`・`app/layout.tsx`）

## 静止画（`public/book/still-番号-l・p.webp / .avif`）

本物の描画から、本だけを切り抜いて作る（まわり13%は影の分で、はしへ行くほど消える）。l＝横長の画面、p＝縦長の画面。

1. `npm run build && npm run start -- -p 3108`
2. `node tools/stills.mjs l 0 1 2 3 4 5 6 7 8` と `node tools/stills.mjs p 0 1 … 8`（ヘッドレス Chrome・playwright-core が要る）
3. `python3 tools/stills.py`（Pillow・numpy）→ `spec.ts` の `V` を上げる

## シェア用の画像（`public/og-popup-2026-12.jpg`）

1200×630。本物の描画から作る。**ファイル名は日付入りで新しく作る**（同じ名前のまま中身を替えると、SNS側で古い画像が出続ける）。
`app/layout.tsx` の `openGraph.images` と `twitter.images` を新しい名前に替える。

## タブとホーム画面のアイコン（`app/icon.png`・`apple-icon.png`・`favicon.ico`）

`python3 tools/icon.py`（Pillow・fontTools）。絵本の表紙と同じ色と波。16・32 の大きさでは、字だけにして大きくする。
