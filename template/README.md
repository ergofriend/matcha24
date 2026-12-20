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

### カスタムCSSの互換性

1. 比較欄で [カスタムCSS互換性](http://localhost:5173/?compare=compat) を選びます。同じダミー記事に、左は [2026-03-05 の配布版](../releases/20260305/style.css)、右は編集中のテーマを適用します。狭い画面では上下に並びます。
2. 「追加CSS」で [背景・リンク・影](http://localhost:5173/?compare=compat&preset=colors)、[一覧](http://localhost:5173/?compare=compat&preset=archive)、[本文](http://localhost:5173/?compare=compat&preset=article)、[記事幅](http://localhost:5173/?compare=compat&preset=width) を試せます。「自分のCSS」には、テーマ本体を除いた追加分だけを貼り付けます。入力はページ内だけで使い、再読み込みで消えます。
3. 「両方に適用」を切り替え、同じ指定が両方に効くか確認します。配色と幅は共通で、スクロールは独立しています。ページや検索欄の横はみ出し、記事とサイドバーの重なり、フォローボタン同士の重なりを検出すると、該当する画面の上に警告が出ます。

- [サイドバー幅・フォロー・タグ](http://localhost:5173/?compare=compat&preset=profile&scheme=dark&width=1360) では、`#box2-inner` に `max-width: min-content` を指定します。プロフィール画像の縦横比、読者数と X ボタンの位置、検索欄の幅、記事末尾のタグの背景を確認できます。
- [表の罫線・横スクロール](http://localhost:5173/?compare=compat&preset=tables&width=390) では、行の罫線を消す CSS を適用し、6列の比較表、16列の測定表、2列の小さな表を表示します。開発版では、幅に収まらない表だけを左右に動かせます。続きがある側に影が残ります。
- [見出しリンク・コードの折り返し](http://localhost:5173/?compare=compat&preset=code&width=330) では、見出しにマウスを重ねるか、Tab キーでリンクに移動してアイコンの位置を確認します。長いコードはブロック内だけで横にスクロールします。

外部の画像やフォントは読み込みません。はてな共通 CSS やブログ独自の HTML との差は実際のブログでも確認してください。

#### 上書き時の注意点

- `:root` の `--background-color` でページ背景、`--content-color` で記事背景を指定できます。`--page-background-color` も指定した場合はそちらが優先されます。引用やコードなどの背景は `--inset-background-color` で独立して調整できます。
- `--shadow-sm` と `--shadow-md` は引き続き `box-shadow: var(--shadow-md)` のように参照できます。標準のテーマでは記事に影を付けません。
- 記事を広げるときは PC 幅で `#wrapper` を指定します。画面が狭い場合はサイドバーと余白を確保できる幅まで縮みます。

Google Chrome が使える環境では、`pnpm test:compat` で上書き例の適用結果、画面幅、プロフィール、タグ、表の横スクロール、比較の切り替えを自動確認できます。入力した独自の CSS はテストに含みません。

## 公開中のブログで新旧テーマを比較する

Google Chrome が使える環境で、`template/` から公開ブログや記事の HTTPS URL を引数で渡します。次の例では架空の URL を使っています。確認したい URL に置き換えてください。

```sh
pnpm preview:live "https://blog.example.invalid/"
pnpm preview:live "https://blog.example.invalid/entry/sample" "https://other.example.invalid/"
```

起動時に手元の SCSS をメモリ上でビルドし、ログインしていない専用の Chrome で最初の URL を開きます。ブログの設定変更や `pnpm start` は不要です。公開中の CSS から MATCHA24 の部分だけを差し替え、背景設定や追加 CSS はそのまま残します。テーマを特定できない場合は警告を表示し、公開版を維持します。

- 右下の「公開版」「開発版」で同じページを比較できます。配色と横幅（390px / 元の幅）も切り替えられます。390px はデスクトップ版 Chrome での幅の確認です。
- 「移動」からトップ・記事一覧・About と、引数の順に並ぶ「指定URL 1」「指定URL 2」などを開けます。記事リンクをたどっても表示設定を維持します。
- Chrome を閉じると終了します。SCSS を変更したら、コマンドをもう一度実行してください。

URL や記事、スクリーンショットはリポジトリに保存しません。実際のブログや埋め込み先にはアクセスします。シェル履歴に URL を直接残したくない場合は、PowerShell で次のように入力できます。

```powershell
$blog = Read-Host "確認するブログまたは記事のURL"
pnpm --silent preview:live "$blog"
```

### 公開前の一括チェック

```sh
pnpm preview:live --check "https://blog.example.invalid/" "https://blog.example.invalid/archive"
```

画面を開かず、指定した各ページの開発版を 1360px と 390px、それぞれライト・ダークで確認します。ページや検索欄の横はみ出し、サイドバーやフォローボタンの重なり、テーマ適用の失敗があると、対象の番号と理由を表示して終了コード 1 を返します。見た目や埋め込みの読み込み後の変化は、通常の `pnpm preview:live` でも確認してください。

`pnpm test:live` はダミーの HTML と CSS でこの機能をテストします。実際のブログへのアクセスはありません。

## README とテーマストアの画像を更新する

Google Chrome と日本語フォントが使える環境で、`template/` から実行します。

```sh
pnpm screenshots
```

同じダミー記事から次の3枚の画像を生成します。撮影用の Vite サーバーは自動で起動・終了するため、`pnpm start` は不要です。操作パネルとはてなの共通ヘッダーは写りません。

| 用途 | 画像 | サイズ |
| --- | --- | --- |
| README | [ライト](../screenshot/light.png)・[ダーク](../screenshot/dark.png) | 各 1360 × 1100 px |
| テーマストア | [左半分がライト、右半分がダーク](../screenshot/store.png) | 620 × 460 px |

生成した画像を確認し、テーマの変更と一緒にコミットしてください。OS やフォントの違いでも画像に差分が出ることがあります。テーマストアの紹介画像は、テーマの編集画面で `screenshot/store.png` に差し替えます。

## 検証と依存関係の更新

- `pnpm typecheck` でプレビューと Vite 設定を型チェックし、`pnpm audit` で既知の脆弱性を調べます。
- `pnpm outdated` で更新候補を確認し、Vite の peerDependencies に合うバージョンを選びます。Sass は 1 系を使用します。
- [pnpm-workspace.yaml](pnpm-workspace.yaml) で新規解決時に公開後24時間の待機期間を設け、インストールスクリプトを無効化しています。依存関係の更新時は `pnpm-lock.yaml` の差分も確認してください。

## 配布用 CSS を作る

`template/` で `pnpm build` を実行します。Vite が [src/style.scss](src/style.scss) を Sass と Autoprefixer で処理し、テーマ情報付きの圧縮 CSS を `build/style.css` に出力します。プレビューの HTML と JavaScript は含みません。

## 確認用ブログに Vite を接続する

確認専用ブログで SCSS の保存を即座に反映させたい場合は、次の手順で Vite を接続できます。通常起動では別オリジンからの読み取りを許可しません。PowerShell での例です。

```powershell
$env:BLOG_ORIGIN = Read-Host "確認用ブログのオリジン（https:// から）"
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
