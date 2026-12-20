import { writeFile } from "node:fs/promises";
import { withPreview } from "./preview.mjs";

async function prepareArticle(frame) {
  await frame.locator("article.entry .entry-title").waitFor({ timeout: 10000 });
  return frame.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(image => image.decode()));
    const background = getComputedStyle(document.documentElement).getPropertyValue("--content-color").trim();
    if (!background) throw new Error("テーマの CSS が読み込まれていません");
    // はてなの共通ヘッダーはテーマの対象外。
    document.querySelector("#globalheader-container")?.remove();
    return background;
  });
}

await withPreview(async page => {
  const images = new Map();
  const backgrounds = new Map();
  for (const colorScheme of ["dark", "light"]) {
    await page.emulateMedia({ colorScheme });
    await page.goto("/preview/blog.html?page=entry&id=0");
    backgrounds.set(colorScheme, await prepareArticle(page.mainFrame()));
    images.set(colorScheme, await page.screenshot({ animations: "disabled" }));
  }

  // ストア用に比較プレビューを重ね、右半分だけダークで表示する。
  await page.goto("/?page=entry&compare=colors&width=1240");
  await page.addStyleTag({ content: `
    main.compare section > div { position: fixed; inset: 0; }
    main.compare section + section > div { clip-path: inset(0 0 0 50%); }
  ` });
  await page.setViewportSize({ width: 620, height: 460 });
  await page.waitForFunction(() => [...document.querySelectorAll("iframe")].every(frame =>
    frame.clientWidth === 1240 && frame.clientHeight === 920
  ), null, { timeout: 10000 });
  const [light, dark] = await Promise.all(page.mainFrame().childFrames().map(prepareArticle));
  if (light !== backgrounds.get("light") || dark !== backgrounds.get("dark")) {
    throw new Error("ストア用プレビューの配色を確認できませんでした");
  }
  images.set("store", await page.screenshot({ animations: "disabled" }));

  // すべての撮影が成功してから既存の画像を更新する。
  for (const [name, png] of images) {
    await writeFile(new URL(`../../screenshot/${name}.png`, import.meta.url), png);
    console.log(`screenshot/${name}.png`);
  }
});
