カーリングの「1投ごとの停止位置」と「各エンドのスコア」を記録・確認するWebアプリです。

## Getting Started

開発サーバーを起動:

```bash
npm run dev
```

ブラウザで http://localhost:3000 を開きます。

## 画面

- 試合一覧: `/matches`
	- 「チーム名」「試合結果（合計スコア）」「会場」「シート」を表示
	- 試合の作成/削除
- 投球記録/確認: `/match/[id]`
	- 1投ごとに「エンド」「ストーン番号」「チーム」「停止位置（クリック）」「メモ」を記録
	- 各エンドのスコア入力（合計スコアはヘッダに反映）
	- JSON出力（試合+投球のエクスポート）

## データ保存

- 端末の `localStorage` に保存します（サーバー不要）。
- ブラウザのストレージを消すとデータも消えます。

主要な実装は以下です:

- ルーティング: `src/app/matches/page.tsx`, `src/app/match/[id]/page.tsx`
- データ/保存: `src/lib/types.ts`, `src/lib/storage.ts`

## Scripts

```bash
npm run lint
npm run build
```
