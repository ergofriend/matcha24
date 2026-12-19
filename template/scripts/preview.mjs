import { chromium } from "playwright-core";
import { createServer } from "vite";

// 撮影と互換性テストは、起動中の開発サーバーとは別のポートで実行する。
export async function withPreview(run) {
  const server = await createServer({
    server: { host: "127.0.0.1", port: 0, hmr: false, watch: null },
  });
  try {
    await server.listen();
    const baseURL = server.resolvedUrls.local[0];
    const browser = await chromium.launch({ channel: "chrome" });
    try {
      const page = await browser.newPage({
        baseURL,
        viewport: { width: 1360, height: 1100 },
        locale: "ja-JP",
        reducedMotion: "reduce",
      });
      const { origin } = new URL(baseURL);
      await page.route("**/*", route =>
        new URL(route.request().url()).origin === origin ? route.continue() : route.abort()
      );
      await run(page);
    } finally {
      await browser.close();
    }
  } finally {
    await server.close();
  }
}
