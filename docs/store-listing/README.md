# ストアの掲載文（1.1.0）

まだストアには反映していない。1.0.0 の審査が終わってから、新しいバージョンと一緒に出す。

- [日本語](./ja.md)
- [English](./en.md)
- [Español](./es.md)
- [Português](./pt.md)
- [Français](./fr.md)
- [Deutsch](./de.md)
- [हिन्दी](./hi.md)

アプリ名は、日本語が「ひとめ時計」、ほかの言語は Hitome Clock。App Store の日本語名には、検索されやすいように機能名を付ける。

名前は次の場所にある。

- `src/lib/appName.ts`（Web 版）
- `ios/App/App/InfoPlist.xcstrings`（iPhone のホーム画面）
- App Store Connect と Partner Center（1.1.0 を出すときに変える。Partner Center は先に名前の予約が必要）
- Windows のパッケージ（名前を変えたら作り直す。[手順](../store-release.md)）

スクリーンショットは `node scripts/generate-store-screenshots.mjs` で作る（`store-screenshots/` に出る。Git には入れない）。

Microsoft Store の文には、iOS 版だけの機能（ロック中の通知、ウィジェット、通信しないこと）を書かない。
