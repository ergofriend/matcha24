import releaseCss from "../../releases/20260305/style.css?raw";

// 実際のブログの内容や設定を収集せず、上書き方の例だけを用意する。
export const presets = new Map([
  ["colors", {
    label: "背景・リンク・影",
    page: "",
    css: `:root {
  --background-color: #e1eee6;
  --primary-color: #24644b;
}
@media (prefers-color-scheme: dark) {
  :root {
    --background-color: #0f241d;
    --primary-color: #84d6b0;
  }
}
.entry-header, .archive-entry-header {
  box-shadow: var(--shadow-md);
}`,
  }],
  ["archive", {
    label: "一覧のタイトル・画像・カテゴリ",
    page: "top",
    css: `.archive-entry .entry-title { font-size: 33px; }
.archive-entry .entry-thumb { width: 60px; height: 60px; }
.archive-entry .categories { display: none; }`,
  }],
  ["article", {
    label: "本文・リンク・引用",
    page: "entry",
    css: `.entry-content { font-size: 18px; line-height: 2; }
.entry-content p { margin: 12px 0; }
.entry-content a { text-decoration: none; }
.entry-content blockquote {
  border-left: 4px solid var(--primary-color);
  padding: 20px;
  box-shadow: var(--shadow-sm);
}`,
  }],
  ["width", {
    label: "PC の記事幅 900px",
    page: "entry",
    css: `@media (min-width: 1201px) {
  #wrapper, article.entry { width: 900px; }
}`,
  }],
  ["profile", {
    label: "サイドバー幅・フォロー・タグ",
    page: "profile",
    css: `@media screen and (min-width: 1000px) {
  #box2-inner { max-width: min-content; }
}
img.urllist-image { display: none; }`,
  }],
  ["tables", {
    label: "表の罫線・横スクロール",
    page: "tables",
    css: "table tr { border: none; }",
  }],
  ["code", {
    label: "見出しリンク・コードの折り返し",
    page: "code",
    css: `h1.entry-title { word-break: auto-phrase; }
code:not(pre code) { display: inline-block; }
pre { white-space: pre; overflow-x: auto; }`,
  }],
  ["custom", { label: "自分のCSS", page: "", css: "" }],
]);

function setStyle(doc: Document, id: string, css: string) {
  let style = doc.querySelector<HTMLStyleElement>(`style#${id}`);
  if (!css) {
    style?.remove();
    return;
  }
  if (!style) {
    style = doc.createElement("style");
    style.id = id;
    doc.head.append(style);
  }
  if (style.textContent !== css) style.textContent = css;
  return style.sheet;
}

// 同じ DOM にテーマを一つだけ適用し、追加 CSS は必ずその後に置く。
export function previewSheets(doc: Document, release: boolean, css: string) {
  const link = doc.querySelector<HTMLLinkElement>('link[rel="stylesheet"]');
  if (!link) return [];
  link.media = release ? "not all" : "all";
  const legacy = setStyle(doc, "release-css", release ? releaseCss : "");
  return [release ? legacy : link.sheet, setStyle(doc, "override-css", css)];
}

function overlaps(a: DOMRect, b: DOMRect) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

export function layoutWarning(doc: Document) {
  const root = doc.documentElement;
  const extra = root.scrollWidth - root.clientWidth;
  if (extra > 0) return `横はみ出し ${extra}px`;
  const sidebar = doc.querySelector("#box2")?.getBoundingClientRect();
  if (!sidebar?.width) return "";
  for (const item of doc.querySelectorAll("#wrapper, article.entry, .archive-entries")) {
    if (overlaps(item.getBoundingClientRect(), sidebar)) return "サイドバーと重なり";
  }
  const buttons = doc.querySelectorAll(".hatena-module-profile .hatena-follow-button-box");
  for (const button of buttons) {
    const next = button.nextElementSibling;
    if (next?.matches(".hatena-follow-button-box") &&
        overlaps(button.getBoundingClientRect(), next.getBoundingClientRect())) {
      return "フォローボタンの重なり";
    }
  }
  const search = doc.querySelector("#box2 .search-form");
  if (search && search.scrollWidth > search.clientWidth) return "検索欄のはみ出し";
  return "";
}
