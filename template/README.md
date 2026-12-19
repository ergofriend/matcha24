# MATCHA24 の開発手順

## セットアップとビルド

Node.js と npm を用意し、リポジトリのルートから次を実行します。

```sh
cd template
npm install
npm run build
```

Vite が [src/style.scss](src/style.scss) を Sass と Autoprefixer で処理し、圧縮した CSS を `template/build/style.css` に出力します。再ビルドは `template/` で `npm run build` を実行します。

現行の [package-lock.json](package-lock.json) には一部の OS 向けの esbuild パッケージが含まれず、`npm ci` が失敗する場合があります。`npm install` でロックファイルが更新された場合は、テーマの修正に意図しない差分が混ざっていないか確認してください。

## 確認用ブログでプレビューする

`template/` で `npm start` を実行します。Vite は CSS を配信し、ページの HTML ははてなブログが提供します。

以下は Vite が `http://localhost:5173` で起動した場合の例です。ポート番号が異なる場合は、起動時に表示された番号に合わせてください。

1. 確認専用のブログで、変更前の「デザインCSS」と「詳細設定」の内容を控えます。
2. 「デザイン設定」→「カスタマイズ」→「デザインCSS」に次のコメントを直接記入します。

   ```css
   /* Responsive: yes */
   ```

3. 「設定」→「詳細設定」→「`<head>` 要素にメタデータを追加」に次の2行を追加します。

   ```html
   <script type="module" src="http://localhost:5173/@vite/client"></script>
   <link rel="stylesheet" href="http://localhost:5173/src/style.scss" />
   ```

4. 設定を保存し、Vite を起動した端末で確認用ブログを開きます。SCSS を保存すると表示が更新されます。
5. 確認後は元の設定に戻し、`Ctrl+C` で Vite を停止します。

## 関連資料

- [SCSS の構成と変更時の確認事項](../AGENTS.md)
- [はてなブログのデザインテーマ制作の手引き](https://help.hatenablog.com/entry/theme/custom-theme)
- [ベースにした Hatena Blog Theme Boilerplate](https://github.com/hatena/Hatena-Blog-Theme-Boilerplate)（[MIT ライセンス](../LICENSE.md)）
