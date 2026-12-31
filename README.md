# Clock App

Next.js で作った時計アプリです。時計のほかにタイマー、ストップウォッチ、世界時計、UTC 変換があります。

iPhone / iPad 版は [App Store](https://apps.apple.com/jp/app/id6852049976) で無料で配布しています。
Windows 版は [Microsoft Store](https://apps.microsoft.com/detail/9PM6MF8GVG9L) で無料で配布しています。

時刻はブラウザのタイムゾーンで表示します（表示言語とは関係なし）。

## 機能

- 現在時刻と日付（12/24 時間、秒の表示を選べる。タップすると時刻だけになる）
- タイマー（名前を付けて 8 個まで同時に動かせる。集中と休憩の繰り返し、完了音あり）
- ストップウォッチ（ラップ、最速と最遅の表示）
- 世界時計（都市の検索・追加・並べ替え、時刻を動かして比較）、都市ごとの時刻ページ
- UTC から各都市の時刻への変換
- ライト／ダーク（端末の設定に合わせるか、固定）
- 7 言語対応（日本語・英語・ドイツ語・スペイン語・フランス語・ヒンディー語・ポルトガル語）

### 画面の構成

```mermaid
flowchart LR
  home["/ja<br/>時計"] --> timer["/ja/timer<br/>タイマー"]
  home --> sw["/ja/stopwatch<br/>ストップウォッチ"]
  home --> wc["/ja/world-clock<br/>世界時計"]
  wc --> utc["/ja/utc-converter<br/>UTC 変換"]
  wc --> city["/ja/time-in/tokyo など<br/>都市ごとの時刻"]
```

URL の先頭は言語（`ja` / `en` / `de` / `es` / `fr` / `hi` / `pt`）です。下（広い画面では上）のタブで各画面に移れます。

### タイマーの動き

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> running: 開始
  running --> paused: 一時停止
  running --> running: ＋1分
  paused --> running: 再開
  running --> completed: 0 になった
  completed --> running: 開始（最初から）
  running --> idle: リセット
  paused --> idle: リセット
  completed --> idle: リセット
```

- 残り時間は「終了予定時刻 − 今」で毎回計算しています。タブが裏に回ってタイマー処理が間引かれても、ずれません。
- 状態は localStorage に保存しているので、別のページに移ってもリロードしても続きます。
- ブラウザが音の再生を止めた場合でも、画面には終了したことが出ます。

同じタイマーを複数のタブで開いていても、完了音は 1 つのタブだけで鳴ります。

```mermaid
sequenceDiagram
  participant A as タブ A
  participant L as Web Locks / localStorage
  participant B as タブ B
  Note over A,B: 同じタイマーが 0 になる
  A->>L: 鳴らす権利をもらう
  L-->>A: OK
  A->>A: 完了音を鳴らす
  B->>L: 鳴らす権利をもらう
  L-->>B: すでに A が鳴らした
  Note over B: 鳴らさない
```

### ストップウォッチの動き

- `performance.now()` で測っているので、パソコンの時計を変えても影響を受けません。
- ページ移動では止まりませんが、リロードすると 0 に戻ります（保存していません）。iOS アプリでは保存していて、アプリを閉じても計測が続きます。

## 使っているもの

Next.js 16 / React 18 / TypeScript / Tailwind CSS 3 / next-intl / Vitest / Playwright

## 動かし方

Node.js 24 と npm 10.9.9 を使います。

```bash
nvm use
npm install --global npm@10.9.9
cp .env.example .env.local
npm ci
npm run dev
```

http://localhost:3000 で開きます。

### 環境変数

| 名前                                   | 内容                                                                    |
| -------------------------------------- | ----------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                 | 本番の URL。canonical / sitemap / robots に使う。本番ビルドでは必須     |
| `WEB_VITALS_INGESTION_ENABLED`         | `true` で本番の Web Vitals 受信を有効にする。CDN 側でレート制限してから |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Search Console の確認コード（任意）                                     |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION`   | Bing Webmaster の確認コード（任意）                                     |

## コマンド

| コマンド             | 内容                                         |
| -------------------- | -------------------------------------------- |
| `npm run dev`        | 開発サーバー                                 |
| `npm run build`      | ビルド                                       |
| `npm run test:run`   | テスト                                       |
| `npm run test:e2e`   | Playwright のテスト（本番ビルドで動かす）    |
| `npm run lint`       | ESLint                                       |
| `npm run type-check` | 型チェック                                   |
| `npm run format`     | Prettier                                     |
| `npm run verify`     | 型・Lint・フォーマット・テスト・ビルドを全部 |
| `npm run verify:ci`  | `verify` と e2e                              |

PR を出す前に `npm run verify` を通してください。

## ディレクトリ

```text
src/
├── app/[locale]/   ルーティング
├── features/       機能ごと（clock, timer, stopwatch, world-clock, utc-converter）
├── components/     共通 UI
├── lib/            i18n、時刻、SEO などの共通処理
├── test/           テスト用
└── types/          型定義
```

import は次の向きだけ許しています（逆向きは ESLint でエラーになります）。

```mermaid
flowchart LR
  app["app<br/>ページ"] --> features["features<br/>機能ごと"]
  features --> components["components<br/>共通 UI"]
  components --> lib["lib<br/>共通処理"]
  app --> components
  app --> lib
  features --> lib
```

feature の作り方などは [docs/architecture.md](./docs/architecture.md) に書いています。

## アプリとして配布する

iPhone / iPad は App Store、Windows は Microsoft Store で配布します。手順は [docs/store-release.md](./docs/store-release.md) に書いています。

- `npm run build:ios`：iOS アプリに入れる画面を作り、`ios/` に反映します。
- `public/sw.js`：Web 版をオフラインでも開けるようにする Service Worker。ページは通信優先で、つながらないときは前に開いたものを出します。
- `src/app/manifest.ts`：インストールできる Web アプリ（PWA）としての名前・アイコンなど。
- アイコンは `node scripts/generate-icons.mjs` で作り直せます（iOS の分も含みます）。
- プライバシーポリシーは `/ja/privacy`（ストアの登録に使う）。

## 依存パッケージの更新

Dependabot が毎週月曜に開発用パッケージの minor／patch をまとめて PR にします。major は手動で上げます。
`--force` や `--legacy-peer-deps` は使わないでください。
