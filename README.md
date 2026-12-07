# Clock App

Next.js で作った時計アプリです。時計のほかにタイマー、ストップウォッチ、世界時計、UTC 変換があります。

時刻はブラウザのタイムゾーンで表示します（表示言語とは関係なし）。

## 機能

- 現在時刻と日付
- タイマー（完了音あり）
- ストップウォッチ
- 世界時計、都市ごとの時刻ページ
- UTC から各都市の時刻への変換
- 7 言語対応（日本語・英語・ドイツ語・スペイン語・フランス語・ヒンディー語・ポルトガル語）

### 動きについて

- タイマーは別のページに移動しても、リロードしても続きます。ブラウザが音の再生を止めた場合でも、画面には終了したことが出ます。
- 同じタイマーを複数のタブで開いていても、完了音は 1 回だけ鳴ります。
- ストップウォッチはページ移動では止まりませんが、リロードすると 0 に戻ります。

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

依存の向きや feature の作り方は [docs/architecture.md](./docs/architecture.md) に書いています。

## 依存パッケージの更新

Dependabot が毎週月曜に開発用パッケージの minor／patch をまとめて PR にします。major は手動で上げます。
`--force` や `--legacy-peer-deps` は使わないでください。
