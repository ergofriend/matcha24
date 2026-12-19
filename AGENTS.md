# MATCHA24 の開発ガイド

MATCHA24 は、はてなブログ向けの CSS テーマ。スタイルは `template/src/` の SCSS で変更する。
`template/build/` はビルド出力、`releases/YYYYMMDD/style.css` は各リリースの記録なので、通常の修正では直接編集しない。

## 作業の流れ

- pnpm コマンドは `template/` で実行する。セットアップと `pnpm start` でのプレビューは [開発手順](template/README.md) を参照。
- SCSS を変更したら `pnpm build` を実行し、`build/style.css` の冒頭に `Theme: MATCHA24` と `Responsive: yes` が残っていることを確認する。プレビューや Vite 設定を変更したら `pnpm typecheck` を実行する。
- 見た目を変更したら、対象ページをライト・ダークの両方で確認する。レイアウト変更時は該当するブレークポイントの前後で、横方向のはみ出しやサイドバーの位置も確認する。
- テーマの見た目を変更したら、`template/` で `pnpm screenshots` を実行する。README 用の `screenshot/dark.png` と `screenshot/light.png` を確認し、差分があればテーマと一緒にコミットする。

## 編集箇所

以下のパスは `template/src/` からの相対パス。

| 変更内容 | ファイル |
| --- | --- |
| エントリーポイント、ブログタイトル、一覧、「読者になる」ボタン、カテゴリ・タグ | `style.scss` |
| テーマ情報を保持する `/*! ... */` コメント | `_info.scss` |
| 色、影、文字サイズ、余白、角丸 | `_theme.scss` |
| 画面幅の条件 | `_mixin.scss` |
| 記事とサイドバーの配置 | `_content/_index.scss` |
| 記事ヘッダーと編集メニュー | `_content/_header.scss` |
| 記事本文、コメント、ページャー、関連記事 | `_content/_entry.scss` |
| サイドバー、検索フォーム | `_content/_sidebar.scss` |
| コードの構文強調 | `_content/_code.scss` |

## テーマ固有の注意点

- `theme.$primary-color` や `theme.$space-4` など既存の変数を優先する。色や影を追加するときは `prefers-color-scheme` の light / dark 両方に CSS カスタムプロパティを定義し、SCSS 変数から参照する。
- `#globalheader-container` と `#footer` は両モードでダーク配色に固定している。
- `#content-inner` が Grid の親、`#wrapper` が記事、`#box2` がサイドバー。`mixin.max-large`（1200px 以下）で幅を調整し、`mixin.max-medium`（1000px 以下）で縦並び、`mixin.max-small`（500px 以下）で余白やページャーを調整する。

はてな独自のセレクタやストア投稿前の確認事項は [はてなブログのリファレンス](.claude/skills/hatena-blog-theming/SKILL.md) を参照。
