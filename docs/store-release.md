# ストアへのリリース

## iPhone / iPad（App Store）

Web 版の全ページを静的に書き出し、Capacitor のアプリに同梱している。通信はしない。

|            |                                                                     |
| ---------- | ------------------------------------------------------------------- |
| Bundle ID  | `dev.brightbroom.clock`（ウィジェットは `.widget`）                 |
| Apple ID   | 6852049976                                                          |
| 対応 OS    | iOS 17 以降                                                         |
| Xcode      | 26 以降（2027 年 4 月からは iOS 27 SDK が必須）                     |
| バージョン | Xcode プロジェクトの `MARKETING_VERSION`／`CURRENT_PROJECT_VERSION` |

### Web 版と違うところ

`NEXT_PUBLIC_APP_TARGET=ios` のときだけ有効になる（`src/lib/native/`）。

- タイマーの終了を iOS の通知に任せる。ロック中もアプリ終了後も鳴る
- ストップウォッチの状態を保存する。時刻は `Date.now()` を使う（`performance.now()` は端末のスリープ中に止まることがある）
- 時計の表示中と、タイマー・ストップウォッチの動作中は画面を消さない
- ステータスバーの文字色を、アプリの外観の設定に合わせる
- Web Vitals と Service Worker は入れない

`next.config.js` は iOS 向けのとき `pageExtensions` を `tsx` だけにして、サーバーが要るもの（proxy、API、sitemap など）を外している。アプリに入れる画面は `.tsx` で書く。

ウィジェットの都市は `ios/App/WorldClockWidget/City.swift` にある。`src/lib/time/timeZones.ts` を変えたら合わせる。

ストアに載せる名前と説明文（7 言語）は [store-listing](./store-listing/README.md) にある。

### 消してはいけない設定

App ターゲットの `OTHER_LDFLAGS`（`-weak_framework SwiftUICore`）。iOS 17 には SwiftUICore がなく、外すと iOS 17 で起動した直後に落ちる。iOS 18 以降では落ちないので気づきにくい。ウィジェットのターゲットに足すと、リンクに失敗する。

### ビルドとアップロード

```bash
npm ci
npm run build:ios
npx cap open ios
```

1. ビルド番号（`CURRENT_PROJECT_VERSION`）をアプリとウィジェットの両方で 1 増やす
2. Product → Archive
3. Organizer の Distribute App → App Store Connect

端末を登録していないチームでは Archive の署名に失敗する。端末を 1 台つなぐか、`CODE_SIGNING_ALLOWED=NO` で Archive してから `codesign -s - --entitlements App/App.entitlements` で仮署名し、`xcodebuild -exportArchive -allowProvisioningUpdates` で書き出す。

## Windows（Microsoft Store）

ストアのパッケージは公開中の Web 版を Edge で開く。コードを変えても、パッケージの作り直しは要らない。

|            |                                                                                                                |
| ---------- | -------------------------------------------------------------------------------------------------------------- |
| Store ID   | 9PM6MF8GVG9L                                                                                                   |
| Package ID | `ToshikiSakuta.-`                                                                                              |
| 表示名     | 1.0.0 は「シンプル時計 - タイマー・ストップウォッチ・世界時計」。1.1.0 から「ひとめ時計 - タイマー・世界時計」 |

作り直すのは、アプリ名・アイコン・URL を変えたとき。[PWABuilder](https://www.pwabuilder.com/) に本番 URL を入れ、上の値と Partner Center の「製品 ID」にある発行元 ID を使う。
