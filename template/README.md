# テーマの開発手順

## セットアップとビルド

Node.js 22.12 以上と pnpm 11.21.0 を用意し、リポジトリのルートから次を実行します。

```sh
cd template
pnpm install --frozen-lockfile
pnpm build
```

## 検証と依存関係の更新

- `pnpm typecheck` でVite 設定を型チェックし、`pnpm audit` で既知の脆弱性を調べます。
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
