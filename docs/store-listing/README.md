# ストアの掲載文（1.1.0）

まだストアには反映していない。1.0.0 の審査が終わってから、新しいバージョンと一緒に出す。

- [日本語](./ja.md)
- [English](./en.md)
- [Español](./es.md)
- [Português](./pt.md)
- [Français](./fr.md)
- [Deutsch](./de.md)
- [हिन्दी](./hi.md)

アプリ名は未定なので、文中には入れていない。決まったら次を直す。

- `src/lib/appName.ts`（Web 版）
- `ios/App/App/InfoPlist.xcstrings`（iPhone のホーム画面）
- App Store Connect と Partner Center の名前。Windows はパッケージの作り直しも必要（[手順](../store-release.md)）

Microsoft Store の文には、iOS 版だけの機能（ロック中の通知、ウィジェット、通信しないこと）を書かない。
