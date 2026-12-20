// @ts-check
// ローカル比較と Playwright の page.evaluate で共有するため、外部の変数に依存させない。
/** @param {Document} [doc] */
export function layoutWarning(doc = document) {
  /** @param {DOMRect} a @param {DOMRect} b */
  function overlaps(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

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
