import { writeFile } from "node:fs/promises";
import { withPreview } from "./preview.mjs";

await withPreview(async page => {
  const images = new Map();
  for (const colorScheme of ["dark", "light"]) {
    await page.emulateMedia({ colorScheme });
    await page.goto("/preview/blog.html?page=entry&id=0");
    await page.locator("article.entry .entry-title").waitFor({ timeout: 10000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(image => image.decode()));
      if (!getComputedStyle(document.documentElement).getPropertyValue("--content-color")) {
        throw new Error("テーマの CSS が読み込まれていません");
      }
      // はてなの共通ヘッダーはテーマの対象外。
      document.querySelector("#globalheader-container")?.remove();
    });
    images.set(colorScheme, await page.screenshot({ animations: "disabled" }));
  }

  // 片方の撮影に失敗した場合は、既存の画像をどちらも残す。
  for (const [name, png] of images) {
    await writeFile(new URL(`../../screenshot/${name}.png`, import.meta.url), png);
    console.log(`screenshot/${name}.png`);
  }
});
