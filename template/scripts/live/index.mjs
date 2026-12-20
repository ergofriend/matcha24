import { chromium } from "playwright-core";
import { build } from "vite";
import { attachPreview, checkLayout, parseTargets } from "./preview.mjs";

const usage = '使い方: pnpm preview:live [--check] "https://..." ["https://..." ...]';

async function buildTheme() {
  const result = await build({ build: { write: false }, logLevel: "error" });
  const { output } = Array.isArray(result) ? result[0] : result;
  const css = output.find(file => file.type === "asset" && file.fileName === "style.css")?.source;
  if (typeof css !== "string" || !css.includes("Theme: MATCHA24") || !css.includes("Responsive: yes")) {
    throw new Error("テーマ情報付きの style.css を生成できませんでした。");
  }
  return css;
}

async function run(args) {
  if (args[0] === "--") args.shift();
  if (args[0] === "--help") return console.log(usage);
  const check = args[0] === "--check";
  if (check) args.shift();
  const targets = parseTargets(args);
  const theme = await buildTheme();
  const browser = await chromium.launch({
    channel: "chrome", headless: check, chromiumSandbox: true,
    args: check ? [] : ["--start-maximized"],
  }).catch(() => {
    throw new Error("Google Chrome を起動できませんでした。インストールを確認してください。");
  });
  try {
    const page = await browser.newPage({
      viewport: check ? { width: 1360, height: 940 } : null,
      locale: "ja-JP", colorScheme: null, serviceWorkers: "block", acceptDownloads: false,
    });
    page.setDefaultNavigationTimeout(30000);
    await attachPreview(page, targets, theme);
    if (check) {
      for (const [index, url] of targets.entries()) {
        const warnings = await checkLayout(page, url).catch(() => ["読み込みまたは確認に失敗しました。"]);
        console.log(`指定URL ${index + 1}: ${warnings.join(" / ") || "OK"}`);
        if (warnings.length) process.exitCode = 1;
      }
      return;
    }
    // Playwright のナビゲーションエラーには引数の URL が含まれるため、そのまま出力しない。
    await page.goto(targets[0], { waitUntil: "domcontentloaded" }).catch(() => {
      if (!page.isClosed()) throw new Error("最初のページを開けませんでした。URL と接続を確認してください。");
    });
    if (!page.isClosed()) {
      console.log("右下の操作欄で公開版と開発版を比較できます。Chrome を閉じると終了します。");
      await new Promise(resolve => page.once("close", resolve));
    }
  } finally {
    await browser.close();
  }
}

run(process.argv.slice(2)).catch(error => {
  console.error(error.message);
  console.error(usage);
  process.exitCode = 1;
});
