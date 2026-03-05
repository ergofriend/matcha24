---
name: hatena-blog-theming
description: Use when creating, modifying, or reviewing CSS themes for Hatena Blog (hatenablog). Triggers on hatena blog theme development, SCSS design for hatenablog, prefers-color-scheme theming for blog platforms, or styling hatena-specific DOM selectors.
---

# Hatena Blog Theming

## Overview

はてなブログのカスタム CSS テーマを作成するためのリファレンス。はてなブログ固有の DOM 構造、テーマメタデータ、ビルドシステム、制約事項を網羅する。

## When to Use

- はてなブログ向けの新規 CSS テーマを設計・実装するとき
- 既存のはてなブログテーマを修正・拡張するとき
- はてなブログのテーマストアに投稿するテーマを準備するとき

## Theme Metadata

テーマストアが認識する `/*!` コメントを CSS 先頭に配置する。minify 後も保持される。

```scss
/*!
  Theme: ThemeName
  Author: hatena-id
  Author URI: https://example.hatenablog.com/
  Description: テーマの説明文
  Responsive: yes
*/
```

**必須:** `Responsive: yes` はデザイン CSS 欄に直接記述すること（`@import` 先では認識されない）。宣言すると `<meta name="viewport" ...>` が自動挿入される。

## DOM Selectors Reference

### Page Structure

```
#globalheader-container    ← はてな共通ヘッダー（prefers-color-scheme 非対応）
#container
  #container-inner
    #content
      #content-inner       ← メインのグリッド/フレックス親要素
        #wrapper           ← 記事カラム（※ #main ではない）
          #main-inner
        #box2              ← サイドバーカラム
          #box2-inner
    #footer                ← フッター（prefers-color-scheme 非対応）
```

**よくある間違い:** `#main` や `#content` をレイアウト親に使う → 正しくは `#content-inner` が Grid/Flex 親、`#wrapper` が記事カラム。

### Entry (記事)

| Selector | Purpose |
|---|---|
| `article.entry` | 記事コンテナ |
| `.entry-header` | 日付・カテゴリ・タイトル・編集メニュー |
| `.entry-title` | 記事タイトル |
| `.date a` | 投稿日リンク |
| `.categories a` | カテゴリリンク |
| `.entry-header-menu` | 「編集」ボタン（`position: absolute` で右上配置） |
| `.entry-content` | 記事本文 |
| `.entry-footer` | 記事フッター |
| `.entry-footer-section` | フッター内セクション |
| `a.keyword` | はてなキーワード自動リンク（必ずスタイルすること） |

### Sidebar (サイドバー)

| Selector | Purpose |
|---|---|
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

### Comments (コメント)

| Selector | Purpose |
|---|---|
| `.comment-box` | コメント欄全体 |
| `ul.comment` | コメントリスト |
| `li.entry-comment` | コメント1件 |
| `.comment-user-name` | 投稿者名 |
| `.comment-content` | コメント本文 |
| `.comment-metadata` | コメント日時 |
| `.hatena-id-icon` | 投稿者アイコン |
| `.read-more-comments` | もっと読むリンク |
| `.leave-comment-title` | コメント投稿タイトル |

### Navigation & Pages

| Selector | Purpose |
|---|---|
| `.pager` | ページネーション |
| `.pager-prev` / `.pager-next` | 前後ページリンク |
| `.breadcrumb` | パンくずリスト |
| `.page-archive .archive-entry` | アーカイブページの記事 |
| `.page-archive .entry-thumb` | アーカイブのサムネイル |
| `.page-archive .entry-description` | アーカイブの記事概要 |
| `.page-about .entry-content dt/dd` | About ページの定義リスト |
| `.hatena-module-related-entries` | 関連記事モジュール |

### Custom HTML Areas

```
#top-editarea           ← タイトル下
div.entry-header-html   ← 記事ヘッダー下
div.entry-footer-html   ← 記事フッター下
#bottom-editarea        ← ページ最下部
```

### Header Image Mode

`.header-image-enable` クラスが `body` に付くとき、ヘッダー画像が有効。`#blog-title-inner` にインラインで `background-image` が設定される。

### Other

| Selector | Purpose |
|---|---|
| `.social-buttons` | SNS シェアボタン |
| `.hatena-star-container` | はてなスター |
| `.hatena-follow-button-box` | 読者になるボタン |
| `.hatena-asin-detail` | Amazon 商品リンク（アフィリエイト） |
| `.table-of-contents` | 目次 |

## Syntax Highlighting Classes

はてなブログ独自のクラス名（**highlight.js の `.hljs-*` ではない**）:

| Class | Token |
|---|---|
| `.synComment` | コメント |
| `.synConstant` | 定数・文字列 |
| `.synSpecial` | 特殊文字 |
| `.synPreProc` | プリプロセッサ |
| `.synIdentifier` | 識別子 |
| `.synType` | 型名 |
| `.synStatement` | キーワード・文 |

ライト/ダーク両方で可読性の高い色を定義すること。

## Color System Pattern

CSS カスタムプロパティ + `prefers-color-scheme` で切り替え、SCSS 変数で参照する:

```scss
// _theme.scss
@media (prefers-color-scheme: light) {
  :root {
    --primary-color: #7289da;
    --text-color: #2c2f33;
    --content-color: #ffffff;
    --background-color: #edf2f7;
  }
}
@media (prefers-color-scheme: dark) {
  :root {
    --primary-color: #7289da;
    --text-color: #e8e9ec;
    --content-color: #1e2026;
    --background-color: #2c2f33;
  }
}

// SCSS変数でラップ
$primary-color: var(--primary-color);
$text-color: var(--text-color);
```

## Global Header/Footer Workaround

`#globalheader-container` と `#footer` は `prefers-color-scheme` に追従しない。ダークテーマに固定するか、明示的に両テーマの色を指定する:

```scss
#globalheader-container,
#footer {
  background-color: #2c2f33;
  color: #e8e9ec;
  a { color: #7289da; }
}
```

## Responsive Design

### Recommended Breakpoints

| Name | Width | Layout |
|---|---|---|
| large | 1200px | 2カラム（コンテンツ + サイドバー） |
| medium | 1000px | 1カラムに切替、サイドバーは下へ |
| small | 500px | モバイル最適化（余白縮小） |

### Layout Pattern (CSS Grid)

```scss
#content-inner {
  display: grid;
  grid-template-areas: 'contents sidebar';
  gap: 1rem;
  @include max-medium {
    grid-template-areas: 'contents' 'sidebar';
  }
}
#wrapper { grid-area: contents; }
#box2 { grid-area: sidebar; }
```

## Build System

Vite + Sass + Autoprefixer。単一 CSS ファイルを出力:

```js
// vite.config.js
export default {
  build: {
    rollupOptions: {
      input: ["src/style.scss"],
      output: { assetFileNames: ({ name }) => name },
    },
    outDir: "build",
    cssMinify: true,
  },
  css: {
    postcss: { plugins: [autoprefixer()] },
  },
};
```

## SCSS Module Structure

```
src/
  style.scss      ← エントリポイント（@use のみ）
  _info.scss      ← テーマメタデータ
  _theme.scss     ← カラートークン（CSS custom properties）
  _mixin.scss     ← レスポンシブ mixin
  _content/
    _index.scss   ← Grid レイアウト
    _header.scss  ← ブログヘッダー
    _entry.scss   ← 記事本文
    _sidebar.scss ← サイドバー
    _code.scss    ← シンタックスハイライト
```

## Theme Store Submission Checklist

- [ ] `/*!` メタデータが CSS 先頭に保持されている
- [ ] `Responsive: yes` がデザイン CSS 欄に記述されている
- [ ] 最新ブラウザ (Windows/Mac) で正常表示
- [ ] Android/iOS でレスポンシブ表示
- [ ] ヘッダー・フッター・ヘッダーメニューを隠していない
- [ ] 広告を覆い隠していない
- [ ] カテゴリに `#` やタグモチーフを使っていない
- [ ] 画像ホスティングにはてなフォトライフを使用
- [ ] `!important` をシステムセクションに使っていない
- [ ] スクリーンショットを用意（ライト/ダーク推奨）

## Common Mistakes

| Mistake | Fix |
|---|---|
| `#main` をレイアウト親に使う | `#content-inner` が Grid 親、`#wrapper` が記事カラム |
| `.hljs-*` でシンタックスハイライト | はてな独自の `.synComment` 等を使う |
| `a.keyword` のスタイル忘れ | 自動キーワードリンクに `border-bottom` や `text-decoration` を設定 |
| `Responsive: yes` を SCSS 内に書く | デザイン CSS 欄に直接記述が必要 |
| globalheader/footer のダークモード未対応 | 明示的に色を固定する |
| `<!-- <system> -->` セクションをスタイリング | システムセクションは触らない |

## References

- [Hatena Blog Theme Boilerplate](https://github.com/hatena/Hatena-Blog-Theme-Boilerplate)
- [はてなブログ テーマ作成ヘルプ](https://help.hatenablog.com/entry/theme/custom-theme)
