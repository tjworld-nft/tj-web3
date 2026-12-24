# www.tj-web3.com — TJ（吉田哲司）のポートフォリオ

**「とびだす、TJ。」** ページ全体が、1冊の飛び出すしかけ絵本。
スクロールすると、ページがめくれて、紙が立ち上がる。Next.js 16（App Router・静的出力）＋ Vercel。

```bash
npm run dev      # http://localhost:3000
npm run build
```

手元のビルド出力は `.next.nosync/`（iCloud 同期で `.next` が複製され、古いCSSが出続ける事故があったため）。Vercel では従来どおり `.next`。

## 中身を直すとき

- **文章・実績・リンク・著書は、すべて `app/content.ts`**。数字は確認できたものだけ（ファイル冒頭に出典）。
- AI向けの案内は `public/llms.txt`（料金は載せない）。作品や数字を変えたらここも。
- 見出しの書体「TJ Kirigami」は「使う字だけ」の woff2。**見出しに新しい字を足したら** `tools/cut-chars.txt` に足して作り直す
  （手順は `tools/README.md`）。足し忘れても、端末のゴシックで出るだけで崩れない。
- **絵を変えたら、`app/components/book/spec.ts` の `V` を上げる**（絵は1年おぼえてもらう設定。`next.config.ts`）。
- 見開きの中身（紙の置き場所・大きさ）は `spec.ts`。変えたら、静止画も撮り直す（`tools/README.md`）。

## 仕組み

| 場所 | 役割 |
|---|---|
| `app/components/book/BookSite.tsx` | 画面。文字・ボタン・スクロール→めくり・指とマウス・本の置き場所の計算 |
| `app/components/book/spec.ts` | 絵本の設計図。見開き8つ＋表紙に、どの紙を、どこに、どう立てるか |
| `app/components/book/engine/` | 絵本の WebGL2 エンジン（3Dライブラリなし）。`fold.ts`＝折り紙の幾何、`gl.ts`＝紙の質感と影、`book.ts`＝めくりとカメラ |
| `app/components/book/Index.tsx` | 「さくいん」。文字だけの一覧（検索・読み上げ用にも） |
| `app/components/book/sound.ts` | 紙をめくる音（ファイルなし・その場で作る・初期オフ） |
| `app/components/book/Doc.tsx` | 規約・プライバシー・特商法の紙 |

- めくり方は3つ：スクロール／紙をつまんで横に引く（指・マウス。`grab` `pull` `leave`）／キーボードの ← →。
- iPhone の Safari は、下の帯の色を「画面にはりついた部品」ごとに1回だけ取る。だから `.edge` を見開きごとに新しく作る（消すと、帯だけ前の色が残る）。
- 動いている間は影を1回、止まると少しずつ角度を変えて72回重ね、やわらかい影にする。止まったら描かない。
- 本が動きだすまで・動きを減らす設定・JSなし・WebGLなしでは、静止画（`public/book/still-*`）を見せる。
  置き場所は css の `.still` と、BookSite の `layout` で同じ計算（入れかわりが見えないように）。
- iPhone は、長く裏に回すと絵の部品を取り上げる。その間は静止画に戻し、返ってきたら本を作り直す（`lost` / `back`）。
- 🔴 クラスのメンバー名に `static` を使わない（縮めた後、Safari だけ読めなくなる）。影は `sampler2DShadow` を使わない（iOS シミュレータで、いつも影になる）。

確認用：`?book=off` で、いつも静止画。コンソールで `__book`（状態）を見られる。

`/studio`（Sanity Studio）と `/imameshi/privacy.html`（アプリの審査で使う）は、消さない。
