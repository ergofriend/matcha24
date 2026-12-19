---
name: hatena-blog-theming
description: はてなブログの CSS テーマを実装・レビューするときに、記事・サイドバーなどの DOM セレクタや、テーマストアへの投稿前の確認事項を調べる。
---

# はてなブログのテーマ制作

MATCHA24 の編集箇所と配色・レイアウトの方針は [開発ガイド](../../../AGENTS.md)、ビルドとプレビューは [開発手順](../../../template/README.md) を参照する。

## DOM セレクタ

ページの種類やブログの設定で表示される要素が変わる。修正するページの DOM と照らし合わせて使う。

| セレクタ | 用途 |
| --- | --- |
| `#globalheader-container` / `#footer` | はてな共通ヘッダー / フッター |
| `#blog-title` / `#blog-description` | ブログタイトル / 説明文 |
| `#content-inner` | 記事とサイドバーを配置する Grid |
| `#wrapper` / `#main-inner` | 記事カラム / 記事の並び |
| `#box2` / `#box2-inner` | サイドバーカラム / モジュールの並び |

### 記事

| セレクタ | 用途 |
| --- | --- |
| `article.entry` | 記事コンテナ |
| `.entry-header` | 日付・カテゴリ・タイトル・編集メニュー |
| `.entry-title` | 記事タイトル |
| `.date a` | 投稿日リンク |
| `.categories a` | カテゴリリンク |
| `.entry-header-menu` | 「編集」ボタン（`position: absolute` で右上配置） |
| `.entry-content` | 記事本文 |
| `.entry-footer` | 記事フッター |
| `.entry-footer-section` | フッター内セクション |
| `a.keyword` | はてなキーワードの自動リンク。本文の通常リンクと区別できるか確認する |

### サイドバー

| セレクタ | 用途 |
| --- | --- |
| `.hatena-module` | モジュール共通コンテナ |
| `.hatena-module-title` | モジュールタイトル |
| `.hatena-module-body` | モジュール本文 |
| `.hatena-module-profile` | プロフィールモジュール |
| `.hatena-module-search-box` | 検索ボックスモジュール |
| `.hatena-urllist` | URL リスト共通（最近の記事、リンク等） |
| `.urllist-title-link` | リスト内タイトルリンク |
| `.urllist-date-link` | リスト内日付リンク |
| `.urllist-category-link` | リスト内カテゴリリンク |
| `form.search-form` | 検索フォーム |
| `input.search-module-input` | 検索入力欄 |
| `input.search-module-button` | 検索ボタン |
| `img.profile-icon` | プロフィールアイコン |

### コメント

| セレクタ | 用途 |
| --- | --- |
| `.comment-box` | コメント欄全体 |
| `ul.comment` | コメントリスト |
| `li.entry-comment` | コメント1件 |
| `.comment-user-name` | 投稿者名 |
| `.comment-content` | コメント本文 |
| `.comment-metadata` | コメント日時 |
| `.hatena-id-icon` | 投稿者アイコン |
| `.read-more-comments` | もっと読むリンク |
| `.leave-comment-title` | コメント投稿タイトル |

### ナビゲーションとページ別の要素

| セレクタ | 用途 |
| --- | --- |
| `.pager` | ページネーション |
| `.pager-prev` / `.pager-next` | 前後ページリンク |
| `.breadcrumb` | パンくずリスト |
| `.page-archive .archive-entry` | アーカイブページの記事 |
| `.page-archive .entry-thumb` | アーカイブのサムネイル |
| `.page-archive .entry-description` | アーカイブの記事概要 |
| `.page-about .entry-content dt` / `.page-about .entry-content dd` | About ページの定義リスト |
| `.hatena-module-related-entries` | 関連記事モジュール |

### カスタム HTML の挿入位置

| セレクタ | 挿入位置 |
| --- | --- |
| `#top-editarea` | ブログタイトル下 |
| `div.entry-header-html` | 記事ヘッダー下 |
| `div.entry-footer-html` | 記事フッター下 |
| `#bottom-editarea` | ページ最下部 |

### ヘッダー画像

`.header-image-enable` クラスが `body` に付くとき、ヘッダー画像が有効。`#blog-title-inner` にインラインで `background-image` が設定される。

### その他の要素

| セレクタ | 用途 |
| --- | --- |
| `.social-buttons` | SNS シェアボタン |
| `.hatena-star-container` | はてなスター |
| `.hatena-follow-button-box` | 「読者になる」ボタンのコンテナ |
| `.blog-controlls-subscribe-btn` / `.entry-footer-subscribe a` | MATCHA24 で共通のスタイルを適用する右上と記事下の「読者になる」ボタン |
| `.hatena-asin-detail` | Amazon 商品リンク（アフィリエイト） |
| `.table-of-contents` | 目次 |

### コードの構文強調

[`_code.scss`](../../../template/src/_content/_code.scss) では、`pre` 内のはてな独自のクラスを使う。

| クラス | 対象 |
| --- | --- |
| `.synComment` | コメント |
| `.synConstant` | 定数・文字列 |
| `.synSpecial` | 特殊文字 |
| `.synPreProc` | プリプロセッサ |
| `.synIdentifier` | 識別子 |
| `.synType` | 型名 |
| `.synStatement` | キーワード・文 |

## テーマストア投稿前の確認

- [ ] [`_info.scss`](../../../template/src/_info.scss) のメタデータがビルド後の CSS 冒頭に残っている。外部 CSS としてプレビューするときは、確認用ブログの「デザインCSS」欄にも `/* Responsive: yes */` を直接記入する。
- [ ] PC とスマートフォン（Android / iOS）で、トップ、記事、アーカイブ、カテゴリ、検索、About の表示を確認した。
- [ ] はてな共通ヘッダー・メニュー・フッターを移動したり隠したりせず、広告に他の要素が重なっていない。
- [ ] はてなが生成する `/* <system ...> */` 区間を編集せず、背景・ヘッダー画像の設定を `!important` で上書きしていない。
- [ ] カテゴリの装飾に `#` やタグのモチーフを使っていない。
- [ ] ライト・ダーク両方で本文やコードの文字が読め、紹介用のスクリーンショットが現在の表示と一致している。

投稿条件や画像の扱いは [はてなブログのデザインテーマ制作の手引き](https://help.hatenablog.com/entry/theme/custom-theme) で確認する。
