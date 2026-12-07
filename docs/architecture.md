# 構成メモ

## ディレクトリと依存の向き

```text
app → features → components → lib
```

逆向きの import は ESLint で弾いています。

| ディレクトリ      | 置くもの                                       |
| ----------------- | ---------------------------------------------- |
| `src/app/`        | ルーティング、metadata、ページの組み立て       |
| `src/features/`   | 機能ごとの UI と状態（タイマー、世界時計など） |
| `src/components/` | 複数の機能で使う UI                            |
| `src/lib/`        | i18n、時刻、SEO などの共通処理                 |

- 各 feature は `index.ts` からだけ export する。外からは `@/features/timer` のように読む。
- feature の中は相対 import。別の feature の中身を直接触らない。
- `@/lib/time` はサーバーでも使える関数、`@/lib/time/client` はクライアント専用。
- 共通化は、実際に 2 か所以上で使うようになってから。

## タイマーとストップウォッチの作り

- タイマーは終了時刻（`endsAt`）を持ち、残り時間は毎回そこから計算する。バックグラウンドで
  setTimeout が間引かれてもずれない。状態は localStorage に保存し、リロード後も復元する。
- `TimerRuntime` を locale の layout に置いているので、タイマー画面を離れてもカウントと完了音は動く。
- 複数タブで同じタイマーを開いていても、完了音は 1 つのタブだけで鳴る（Web Locks ＋ localStorage）。
- ストップウォッチは `performance.now()` 基準。システム時計を変えても影響しない。
  リロードすると 0 に戻る（保存していない）。
