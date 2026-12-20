import assert from "node:assert/strict";
import { withPreview } from "./preview.mjs";

await withPreview(async page => {
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const frames = [0, 1].map(i => page.frameLocator("iframe").nth(i));
  const [release, current] = frames;
  const style = (frame, selector, property) => frame.locator(selector).first().evaluate(
    (el, prop) => getComputedStyle(el).getPropertyValue(prop), property
  );
  const both = async (selector, property, expected) => {
    for (const frame of frames) {
      const version = frame === release ? "旧配布版" : "開発版";
      assert.equal(await style(frame, selector, property), expected, `${version} ${selector} ${property}`);
    }
  };

  await page.goto("/?compare=compat&preset=colors&scheme=light");
  for (const frame of frames) await frame.locator("#override-css").waitFor({ state: "attached" });
  await both("html", "background-color", "rgb(225, 238, 230)");
  await page.selectOption("#scheme", "dark");
  await both("html", "background-color", "rgb(15, 36, 29)");
  await both("#title a", "color", "rgb(132, 214, 176)");
  assert.equal(await style(current, ".archive-entry-tag-link", "background-color"), "rgba(0, 0, 0, 0)");
  for (const frame of frames) assert.notEqual(await style(frame, ".archive-entry-header", "box-shadow"), "none");

  await page.uncheck("#apply-css");
  assert.equal(await style(release, "html", "background-color"), "rgb(39, 42, 49)");
  assert.equal(await style(current, "html", "background-color"), "rgb(20, 22, 29)");
  await page.selectOption("#preset", "archive");
  await both(".archive-entry .entry-title", "font-size", "33px");
  await both(".archive-entry .entry-thumb", "width", "60px");
  await both(".archive-entry .categories", "display", "none");

  await page.selectOption("#preset", "custom");
  await page.fill("#custom-css", `
    div.archive-entries .categories, .archive-entry-tags-wrapper { padding: 6px; }
    .star-container { order: 1; }
  `);
  await both(".archive-entry .star-container", "order", "1");
  for (const selector of [".archive-entry .categories", ".archive-entry-tags-wrapper"]) {
    await both(selector, "padding-top", "6px");
    for (const frame of frames) {
      assert.ok(await frame.locator(selector).first().isVisible(), selector);
    }
  }

  await page.selectOption("#preset", "article");
  for (const frame of frames) await frame.locator("article.entry").waitFor();
  await both(".entry-content", "line-height", "36px");
  await both(".entry-content p", "margin-top", "12px");
  await both(".entry-content a", "text-decoration-line", "none");
  await both(".entry-content blockquote", "padding-left", "20px");
  for (const frame of frames) assert.notEqual(await style(frame, "blockquote", "box-shadow"), "none");

  await page.selectOption("#preset", "width");
  await page.fill("#width", "1360");
  await both("#wrapper", "width", "900px");
  await both("article.entry", "width", "900px");
  for (const width of [320, 390, 500, 501, 1000, 1001, 1200, 1201, 1280, 1360]) {
    await page.fill("#width", String(width));
    const fits = await current.locator("article.entry").evaluate((article, width) => {
      const sidebar = document.querySelector("#box2").getBoundingClientRect();
      const rect = article.getBoundingClientRect();
      return innerWidth === width && document.documentElement.scrollWidth <= width &&
        (width > 1000 ? rect.right <= sidebar.left : rect.bottom <= sidebar.top);
    }, width);
    assert.ok(fits, `開発版の表示幅 ${width}px`);
  }

  await page.selectOption("#preset", "profile");
  for (const frame of frames) await frame.locator(".profile-activities").waitFor();
  await both("#box2-inner", "max-width", "min-content");
  for (const scheme of ["dark", "light"]) {
    await page.selectOption("#scheme", scheme);
    await current.locator(".entry-tag-link").first().hover();
    assert.equal(await style(current, ".entry-tag-link", "background-color"), "rgba(0, 0, 0, 0)");
    assert.equal(await style(current, ".entry-tag-link", "border-top-width"), "0px");
    for (const width of [320, 390, 500, 501, 999, 1000, 1001, 1200, 1201, 1360]) {
      await page.fill("#width", String(width));
      const fits = await current.locator("#box2-inner").evaluate(sidebar => {
        const rect = selector => sidebar.querySelector(selector).getBoundingClientRect();
        const [reader, social] = [...sidebar.querySelectorAll(".hatena-follow-button-box")];
        const box = sidebar.getBoundingClientRect();
        return box.width >= 250 && box.right <= innerWidth &&
          rect(".profile-icon").width === 64 &&
          rect(".search-module-input").right <= rect(".search-module-button").left &&
          reader.getBoundingClientRect().bottom <= social.getBoundingClientRect().top &&
          rect(".btn-twitter").right <= box.right && document.documentElement.scrollWidth <= innerWidth;
      });
      assert.ok(fits, `プロフィールと検索欄 ${scheme} ${width}px`);
    }
  }
  await page.selectOption("#preset", "custom");
  const currentPanel = page.locator("main section").last();
  await page.fill("#custom-css", "#box2-inner { width: 215px; }");
  await both("#box2-inner", "width", "215px");
  await page.fill("#custom-css", "#box2-inner { max-width: 220px; }");
  assert.equal(await style(current, "#box2-inner", "width"), "220px");
  await page.fill("#custom-css", ".hatena-follow-button-box { grid-area: 3 / 1 !important; }");
  await currentPanel.locator('output[data-warning*="フォローボタン"]').waitFor();
  await page.fill("#custom-css", "#box2 .search-module-input { min-width: 320px; }");
  await currentPanel.locator('output[data-warning*="検索欄"]').waitFor();
  await page.fill("#custom-css", "#wrapper { transform: translateX(100px); }");
  await currentPanel.locator('output[data-warning*="重なり"]').waitFor();
  await page.fill("#custom-css", "body { min-width: 1500px; }");
  await currentPanel.locator('output[data-warning*="横はみ出し"]').waitFor();
  await page.fill("#custom-css", ":root { --background-color: #334455; }");
  await page.locator("output[data-warning]").first().waitFor({ state: "hidden" });
  await both("html", "background-color", "rgb(51, 68, 85)");
  await page.selectOption("#page", "top");
  for (const frame of frames) await frame.locator(".archive-entries").waitFor();
  await both("html", "background-color", "rgb(51, 68, 85)");
  await page.selectOption("#compare", "colors");
  assert.equal(await style(release, "html", "background-color"), "rgb(238, 241, 247)");
  assert.equal(await style(current, "html", "background-color"), "rgb(20, 22, 29)");

  await page.goto("/?compare=compat&preset=tables&width=390&scheme=light");
  for (const frame of frames) await frame.locator("#wide").waitFor();
  assert.equal(await page.inputValue("#width"), "390");
  await both(".entry-content > table tbody tr + tr", "border-top-width", "0px");
  await both(".entry-content > table thead tr", "border-bottom-width", "0px");
  await both(".entry-content > table tbody", "border-top-width", "0px");
  await page.uncheck("#apply-css");
  assert.equal(await style(current, ".entry-content > table tbody tr + tr", "border-top-width"), "1px");
  await page.check("#apply-css");
  for (const scheme of ["light", "dark"]) {
    await page.selectOption("#scheme", scheme);
    for (const width of [390, 501, 1001, 1360]) {
      await page.fill("#width", String(width));
      const fits = await current.locator(".entry-content > table").evaluateAll(([comparison, wide, small]) => {
        const max = wide.scrollWidth - wide.clientWidth;
        wide.scrollLeft = max;
        const reachedEnd = max > 0 && wide.scrollLeft === max &&
          ["auto", "scroll"].includes(getComputedStyle(wide).overflowX);
        wide.scrollLeft = 0;
        return reachedEnd && comparison.scrollWidth === comparison.clientWidth &&
          small.scrollWidth === small.clientWidth && document.documentElement.scrollWidth <= innerWidth;
      });
      assert.ok(fits, `幅広の表だけが横スクロールする ${scheme} ${width}px`);
    }
  }
  await page.selectOption("#preset", "custom");
  await page.fill("#custom-css", "table { border: 0; } table th, table td { padding: 13px; }");
  await both(".entry-content > table", "border-top-width", "0px");
  for (const cell of ["th", "td"]) await both(`.entry-content > table ${cell}`, "padding-left", "13px");

  await page.selectOption("#preset", "code");
  const anchor = current.locator(".heading-anchor-link");
  await anchor.focus();
  for (const width of [320, 330, 390, 500, 501]) {
    await page.fill("#width", String(width));
    const fits = await anchor.locator("svg").evaluate(icon => {
      const limit = innerWidth <= 500 ? icon.closest("h2").getBoundingClientRect().right : innerWidth;
      return icon.getBoundingClientRect().right <= limit && document.documentElement.scrollWidth <= innerWidth;
    });
    assert.ok(fits, `見出しリンクとコード ${width}px`);
  }
  for (const type of ["entry", "archive"]) {
    await page.goto(`/preview/blog.html?page=${type}&layout=full`);
    for (const width of [320, 1000, 1001, 1360]) {
      await page.setViewportSize({ width, height: 900 });
      if (type === "archive") {
        const rows = await page.locator(".archive-entry").evaluateAll(entries => entries.map(entry => {
          const rect = selector => entry.querySelector(selector).getBoundingClientRect();
          const star = rect("[data-hatena-star]");
          const counter = rect(".bookmark-widget-counter");
          return {
            aligned: Math.abs(star.left - rect(".entry-description").left) < 0.5,
            countVisible: counter.width > 1,
            separate: counter.left >= star.right || counter.top >= star.bottom,
          };
        }));
        assert.ok(rows.some(row => row.countVisible) && rows.some(row => !row.countVisible));
        assert.ok(rows.every(row => row.aligned && row.separate), `一覧のスターとブックマーク ${width}px`);
      }
      for (const prefix of [type, "urllist"]) {
        const links = page.locator(`.${prefix}-category-link`);
        const icons = await links.first().evaluate(link =>
          [...link.parentElement.children].map(item => {
            const icon = getComputedStyle(item, "::before");
            return icon.maskImage !== "none" ? "folder" : icon.width === "3px" ? "dot" : "none";
          })
        );
        assert.deepEqual(icons, ["folder", "dot"], `${prefix} のカテゴリー ${width}px`);
      }
      const compact = width > 1000 && await page.evaluate(() => matchMedia("(pointer: fine)").matches);
      const sidebarLink = page.locator("#box2 .urllist-category-link").first();
      assert.equal(await sidebarLink.evaluate(el => el.offsetHeight), compact ? 32 : 44);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
  }
  const counterOnly = await page.locator(".archive-entry:has(.bookmark-widget-counter:not(:empty))").first().evaluate(entry => {
    entry.querySelector(".star-container").replaceChildren();
    const left = selector => entry.querySelector(selector).getBoundingClientRect().left;
    return left(".bookmark-widget-counter") === left(".entry-description");
  });
  assert.ok(counterOnly, "スターが未表示でもブックマーク数は本文の左端に揃う");
  await page.setViewportSize({ width: 320, height: 900 });
  const footerFits = await page.locator(".footer-address-name").evaluate(name => {
    name.textContent = "TeaJournalAndWalkingNotesArchive2026";
    document.documentElement.style.fontSize = "200%";
    const link = name.closest("a").getBoundingClientRect();
    const box = name.closest("#footer-inner").getBoundingClientRect();
    return link.left >= box.left && link.right <= box.right && document.documentElement.scrollWidth <= innerWidth;
  });
  assert.ok(footerFits, "文字を拡大しても長いブログ名がフッター内で折り返される");
  assert.deepEqual(errors, []);
  console.log("追加CSS、画面幅、プロフィール、タグ、スター、表、見出しリンク、フッター、ページ移動、比較の解除を確認しました。");
});
