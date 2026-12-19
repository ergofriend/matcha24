# テーマの開発手順

## セットアップとビルド

Node.js 22.12 以上と pnpm 11.21.0 を用意し、リポジトリのルートから次を実行します。

```sh
cd template
pnpm install --frozen-lockfile
pnpm start
```

## ローカルでプレビューする

Vite が表示する URL（通常は http://localhost:5173/ ）を開きます。次回からは `template/` で `pnpm start` だけで起動できます。終了は `Ctrl+C` です。

- 上部でトップ・記事・記事一覧と配色を選びます。幅は空欄で自動、数値で指定幅になります。500・1000・1200px の前後で余白やサイドバーの配置を確認できます。
- [src/](src/) の SCSS を保存するとその場で反映されます。操作パネルのない表示は [サンプル単体](http://localhost:5173/preview/blog.html) で確認できます。
- 「トップ（一覧）」は記事の抜粋、「トップ（全文）」は本文を2件ずつ縦に表示します。記事タイトルから詳細を開き、ブログタイトルから元の表示形式に戻れます。
- 「シンプル構成」は説明文あり・サイドバー5項目、「モジュール多め」は説明文なし・11項目に、記事詳細では関連記事も加わります。[見本の対応状況](preview-coverage.md) に実例と簡易表示の違いをまとめています。
- ダミー記事は6件、一覧は1ページ2件です。上部で「記事一覧」→「2 / 3 ページ」→「ページ送りを見る」と選ぶと前後のリンクを確認できます。トップは次方向のみ、記事詳細は前後の記事タイトルを表示します。
- [preview/](preview/) の記事・画像・プロフィールはダミーです。記事タイトルから本文に移動でき、サイドバーでダミー記事を検索できます。ブログの取得やログインは不要です。
- はてな共通 CSS の一部と白いヘッダーは簡易再現です。読者登録・共有・コメント投稿などの外部機能は動作しません。

### 見本帳と比較

ページ選択の「見本帳」から項目を選びます。「単体表示」をオンにすると、周囲のブログタイトルやサイドバーを外して確認できます。

- [本文の総合見本](http://localhost:5173/?page=article) では見出し、リスト、表、画像、コード、埋め込みが続きます。外部の動画や投稿、商品紹介は枠の大きさを確認するためのダミーです。
- [ライト / ダーク比較](http://localhost:5173/?page=text&compare=colors&solo=1) は同じ幅でスクロールを同期します。幅を指定すると左右に同じ値が適用されます。
- [PC / スマホ比較](http://localhost:5173/?page=article&compare=devices) は 1280px と 390px で描画し、表示領域に収まる倍率に縮小します。スクロールは左右で独立しています。
- 長い文字列や幅広の表、空の記事、検索結果がない場合も確認できます。厳密な寸法の確認には「通常表示」を使います。

## README の画像を更新する

Google Chrome と日本語フォントが使える環境で、`template/` から実行します。

```sh
pnpm screenshots
```

一時的な Vite サーバーを起動し、ローカルのダミー記事を 1360 × 1100 px で撮影して終了します。`pnpm start` は不要です。操作パネルとはてなの共通ヘッダーは写りません。

リポジトリ直下の [screenshot/](../screenshot/) にある `dark.png` と `light.png` を確認し、テーマの変更と一緒にコミットしてください。OS やフォントの違いでも画像に差分が出ることがあります。

## 検証と依存関係の更新

- `pnpm typecheck` でプレビューと Vite 設定を型チェックし、`pnpm audit` で既知の脆弱性を調べます。
- `pnpm outdated` で更新候補を確認し、Vite の peerDependencies に合うバージョンを選びます。Sass は 1 系を使用します。
- [pnpm-workspace.yaml](pnpm-workspace.yaml) で新規解決時に公開後24時間の待機期間を設け、インストールスクリプトを無効化しています。依存関係の更新時は `pnpm-lock.yaml` の差分も確認してください。

## 配布用 CSS を作る

`template/` で `pnpm build` を実行します。Vite が [src/style.scss](src/style.scss) を Sass と Autoprefixer で処理し、テーマ情報付きの圧縮 CSS を `build/style.css` に出力します。プレビューの HTML と JavaScript は含みません。

## 確認用ブログでプレビューする

実際の HTML で確認するときだけ、確認用ブログのオリジンを指定して起動します。通常起動では別オリジンからの読み取りを許可しません。PowerShell での例です。

```powershell
$env:BLOG_ORIGIN = "https://example.hatenablog.com"
pnpm start
# 停止後
Remove-Item Env:BLOG_ORIGIN
```

以下は Vite が `http://localhost:5173` で起動した場合の例です。ポート番号が異なる場合は、起動時に表示された番号に合わせてください。

1. 確認専用のブログで、変更前の「デザインCSS」と「詳細設定」の内容を控えます。
2. 「デザイン設定」→「カスタマイズ」→「デザインCSS」に次のコメントを直接記入します。

   ```css
   /* Responsive: yes */
   ```

3. 「設定」→「詳細設定」→「`<head>` 要素にメタデータを追加」に次の2行を追加します。

   ```html
   <script type="module" crossorigin="anonymous" src="http://localhost:5173/@vite/client"></script>
   <link rel="stylesheet" crossorigin="anonymous" href="http://localhost:5173/src/style.scss" />
   ```

4. 設定を保存し、Vite を起動した端末で確認用ブログを開きます。SCSS を保存すると表示が更新されます。
5. 確認後は元の設定に戻し、`Ctrl+C` で Vite を停止します。

## 関連資料

- [SCSS の構成と変更時の確認事項](../AGENTS.md)
- [はてなブログのデザインテーマ制作の手引き](https://help.hatenablog.com/entry/theme/custom-theme)
- [ベースにした Hatena Blog Theme Boilerplate](https://github.com/hatena/Hatena-Blog-Theme-Boilerplate)（[MIT ライセンス](../LICENSE.md)）
