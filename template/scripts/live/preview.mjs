import { layoutWarning } from "../../preview/layout-warning.js";
import { installControls } from "./controls.mjs";

const stylesheetPrefix = "https://usercss.blog.st-hatena.com/blog_style/";

export function parseTargets(args) {
  if (!args.length) throw new Error("プレビューするブログまたは記事のURLを指定してください。");
  return [...new Set(args.map(arg => {
    const url = URL.parse(arg);
    if (!url || url.protocol !== "https:" || url.username || url.password) {
      throw new Error("認証情報を含まないHTTPSのURLを指定してください。");
    }
    return url.href;
  }))];
}

// はてなの背景設定や追加CSSを残す。閉じ忘れた区間は次の区間にまたがって置換しない。
export function replaceTheme(source, css) {
  const markers = [...source.matchAll(/\/\*\s*<(\/?)system\b([^>]*)>\s*\*\//g)];
  const starts = markers.filter(m => !m[1] && /\ssection\s*=\s*["']theme["']/.test(m[2]));
  if (starts.length !== 1) return null;
  const start = starts[0];
  const end = markers[markers.indexOf(start) + 1];
  if (!end?.[1]) return null;
  const offset = start.index + start[0].length;
  const info = source.slice(offset, end.index).match(/\/\*!\s*Theme:\s*([^\s*]+)/);
  if (info?.[1] !== "MATCHA24") return null;
  return source.slice(0, offset) + "\n" + css + "\n" + source.slice(end.index);
}

export async function attachPreview(page, targets, theme) {
  const origins = new Set(targets.map(url => new URL(url).origin));
  const allowed = url => origins.has(URL.parse(url)?.origin);
  const context = page.context();
  context.on("page", popup => popup.close().catch(() => {}));
  await context.route("**/*", route => {
    const request = route.request();
    if (!["GET", "HEAD", "OPTIONS"].includes(request.method())) return route.abort();
    if (request.isNavigationRequest() && !request.frame().parentFrame() && !allowed(request.url())) {
      return route.abort();
    }
    return route.fallback();
  });

  // Chrome上で元のスタイルシートを直接切り替え、相対URLや読み込み順を維持する。
  const cdp = await context.newCDPSession(page);
  const state = { dev: true, narrow: false, scheme: "auto", folded: false };
  let current;
  cdp.on("Page.frameNavigated", ({ frame }) => {
    if (!frame.parentId) current = { frameId: frame.id, sheets: new Set() };
  });
  cdp.on("CSS.styleSheetAdded", ({ header }) => {
    if (current && header.frameId === current.frameId && header.sourceURL.startsWith(stylesheetPrefix)) {
      current.sheets.add(header.styleSheetId);
    }
  });
  cdp.on("CSS.styleSheetRemoved", ({ styleSheetId }) => current?.sheets.delete(styleSheetId));
  await cdp.send("Page.enable");
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");

  async function setTheme(view, dev) {
    await cdp.send("CSS.setStyleSheetText", {
      styleSheetId: view.id, text: dev ? view.preview : view.published,
    });
  }

  // 操作欄へ渡すのは指定URLの件数のみ。他のブログのURLはページに埋め込まない。
  await page.exposeBinding("__matchaPreview", async ({ frame }, action, value) => {
    if (frame !== page.mainFrame() || !allowed(frame.url())) return;
    if (action === "dev" && typeof value === "boolean" && current?.preview) {
      await setTheme(current, value);
      state.dev = value;
    } else if (action === "scheme" && ["auto", "light", "dark"].includes(value)) {
      await page.emulateMedia({ colorScheme: value === "auto" ? null : value });
      state.scheme = value;
    } else if (action === "narrow" && typeof value === "boolean") {
      if (value) {
        const height = await page.evaluate(() => Math.min(innerHeight, 844));
        await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height, mobile: false, deviceScaleFactor: 1 });
      } else {
        await cdp.send("Emulation.clearDeviceMetricsOverride");
      }
      state.narrow = value;
    } else if (action === "folded" && typeof value === "boolean") {
      state.folded = value;
    } else if (action === "go" && Number.isInteger(value) && targets[value]) {
      page.goto(targets[value], { waitUntil: "domcontentloaded" }).catch(() => {
        if (!page.isClosed()) console.error("指定したページを開けませんでした。");
      });
    }
    return state;
  });

  async function install(view) {
    if (!view || !allowed(page.url())) return;
    // 読み込みの遅いCSSも待つ。取得できない場合は公開中の表示を維持する。
    await page.waitForFunction(prefix => [...document.querySelectorAll('link[rel~="stylesheet"]')]
      .every(link => !link.href.startsWith(prefix) || link.sheet), stylesheetPrefix, { timeout: 8000 }).catch(() => {});
    if (view !== current) return;
    if (view.sheets.size === 1) {
      view.id = [...view.sheets][0];
      const { text } = await cdp.send("CSS.getStyleSheetText", { styleSheetId: view.id });
      view.published = text;
      view.preview = replaceTheme(text, theme);
      if (view.preview && state.dev) await setTheme(view, true);
    }
    if (view === current) {
      await page.evaluate(installControls, { state, available: !!view.preview, count: targets.length });
    }
  }
  page.on("domcontentloaded", () => {
    const view = current;
    install(view).catch(() => {
      if (current === view && !page.isClosed()) console.error("プレビューを適用できませんでした。再読み込みしてください。");
    });
  });
}

export async function checkLayout(page, url) {
  const response = await page.goto(url, { waitUntil: "load" });
  if (response && !response.ok()) return [`HTTP ${response.status()}`];
  const panel = page.locator("#matcha-live-controls");
  await panel.waitFor({ state: "attached", timeout: 12000 });
  if (!await panel.locator('#dev[aria-pressed="true"]').isVisible()) {
    return ["開発版の MATCHA24 を適用できません。"];
  }
  const warnings = [];
  for (const [width, height] of [[1360, 940], [390, 844]]) {
    await page.setViewportSize({ width, height });
    for (const colorScheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme });
      await page.waitForFunction(() => document.fonts.status === "loaded", null, { timeout: 10000 });
      const warning = await page.evaluate(layoutWarning);
      if (warning) warnings.push(`${width}px ${colorScheme}: ${warning}`);
    }
  }
  return warnings;
}
