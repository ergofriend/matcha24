# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MATCHA24 は、はてなブログ向けの CSS テーマ。`prefers-color-scheme` によるライト/ダークテーマの自動切り替えに対応。

## Commands

すべてのコマンドは `template/` ディレクトリで実行する。

```bash
cd template

# 開発サーバー起動（HMR付き）
pnpm start

# ビルド（build/style.css を出力）
pnpm build
```

テストやリンターは未導入。

## Architecture

エントリポイントは `template/src/style.scss`。Vite + Sass + Autoprefixer で単一の CSS ファイル（`build/style.css`）にビルドされる。

### SCSS モジュール構成

- `_info.scss` — テーマメタデータ（はてなブログが認識する `/*!` コメント）
- `_theme.scss` — CSS カスタムプロパティによるカラートークン定義。`prefers-color-scheme` の light/dark で色を切り替え、SCSS 変数（`$primary-color` 等）として `var()` を公開
- `_mixin.scss` — レスポンシブ用メディアクエリ mixin（`max-large: 1200px`, `max-medium: 1000px`, `max-small: 500px`）
- `_content/` — はてなブログの各 DOM 領域に対応するスタイル
  - `_index.scss` — メインコンテンツとサイドバーの CSS Grid レイアウト
  - `_header.scss`, `_entry.scss`, `_sidebar.scss`, `_code.scss`

### テーマカラーの変更

`_theme.scss` の `:root` 内の CSS カスタムプロパティを編集する。light と dark の両方のメディアクエリブロックを更新すること。

### はてなブログ固有の注意点

- グローバルヘッダー（`#globalheader-container`）とフッター（`#footer`）は `prefers-color-scheme` に追従しないため、`_theme.scss` でダークテーマに固定している
- はてなブログのテーマメタデータは `_info.scss` の `/*!` コメントで定義（`Theme`, `Author`, `Responsive` 等）
