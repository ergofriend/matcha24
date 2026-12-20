# プレビュー対応表

[公式のモジュール一覧](https://help.hatenablog.com/entry/sidebarmodules)・[編集サイドバー](https://help.hatenablog.com/entry/editor/sidebar)・[テーマ制作の手引き](https://help.hatenablog.com/entry/theme/custom-theme)を基準にしたローカル見本。出典となった個人ブログのURL、投稿内容、画像、外部コードは保存しない。商品購入・投稿・決済・動画再生は行わない。

## ページとサイドバー

- トップは一覧、全文、[続きを読む](http://localhost:5173/?page=more)の3種。ほかに記事詳細、固定ページ、About、通常・年・月・日・カテゴリー・執筆者別の一覧、検索結果と0件を用意。ダミー記事の属性で絞り込む。パンくずと固定ページの構造は近似。
- [記事一覧](http://localhost:5173/?page=archive)の1ページ目で、はてなスターとブックマーク数の並びを確認できる。1件目は件数なし、2件目は件数あり。どちらも表示用のダミーで、スターの送信やブックマークの登録はできない。
- [サイドバー全種](http://localhost:5173/?page=sidebar&solo=1)では12種を表示。プロフィール、検索、リンク、最新記事、注目記事、関連記事、月別アーカイブ、カテゴリー、最近のコメント、HTML、参加グループ、執筆者リスト。関連記事は記事表示時のみ。カレンダーは2026年5月の例。最近のコメントは5件、HTML欄はバナーの1例。
- 画像・日付・カテゴリー・抜粋・ブックマーク数を組み合わせた記事リスト、年と月の開閉、プロフィールの更新・継続情報も確認可能。プロフィールの追加欄、執筆者リスト、カレンダーの操作、フォロー・共有ボタンは簡易表示。

## 埋め込み

公開記事の静的な要素と属性を確認し、[見本](preview/examples.ts)と[外部パーツ](preview/parts.ts)に反映。数字は観測した例で、サービスの固定仕様ではない。第三者のスクリプトは実行せず、iframe 内部はダミーに置換する。

| 見本 | 確認できたもの | 近似・実例待ち |
| --- | --- | --- |
| [商品](http://localhost:5173/?page=shopping) | 楽天の画像・タイトル・価格リストと末尾、iTunes の画像・情報リスト・試聴欄 | 現行の購入導線、画像なしの表示 |
| [カードとAmazon](http://localhost:5173/?page=embeds) | カード幅上限500px、高さ190／155px、引用元。Amazonの画像枠は768pxで切り替え | カード内部、限定公開・画像なしの案内は[別の見本](http://localhost:5173/?page=cards) |
| [動画・音声・スライド](http://localhost:5173/?page=players) | YouTube 560×315、Vimeo 600×338、Spotify 高さ152／352、SoundCloud 高さ450、SlideShare 427×356、Speaker Deck 710×463 | ニコニコ動画はスクリプト挿入のみ確認。再生UIは対象外 |
| [SNS・画像](http://localhost:5173/?page=social) | Instagram の iframe と引用元、pixiv 400×350、Flickr のリンク画像、X の変換前の引用 | X変換後、Googleフォト、ミイル、縦横混在時の配置 |
| [コード・数式](http://localhost:5173/?page=notes) | Gist のスクリプト挿入 | 行番号とファイル欄は静的。数式はMathMLで代用。Evernoteは仮の引用枠 |
| [記事内パーツ](http://localhost:5173/?page=community) | ブックマークコメント、グループバナー、codoc の外枠 | 引用ストック固有の要素、法人プロフィールカード、購入画面 |
| [広告](http://localhost:5173/?page=ads) | 記事下の配置確認用 | 寸法を仮定した空枠。配信広告と異なる |

[URL挿入](https://help.hatenablog.com/entry/editor/advlink)には独自対応とoEmbedがある。見本があることは、現在の編集画面からそのサービスを新規に挿入できる保証ではない。
