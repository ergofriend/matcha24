import assert from "node:assert/strict";
import test from "node:test";
import { chromium } from "playwright-core";
import { attachPreview, checkLayout, parseTargets, replaceTheme } from "./preview.mjs";

const first = "https://one.example.invalid/entry/first?mode=full#section";
const second = "https://two.example.invalid/";
const start = '/* <system section="theme" selected="123"> */';
const end = "/* </system> */";
const release = "/*! Theme: MATCHA24 */ :root { --version: old; }";
const local = "/*! Theme: MATCHA24 */ :root { --version: new; }";
const extra = '/* <system section="background"> */ body { margin: 4px; } ' + end + " h1 { color: teal; }";
const original = [start, release, end, extra].join("\n");

test("公開ブログのHTTPS URLだけを引数の順に受け取る", () => {
  assert.deepEqual(parseTargets([first, second, first]), [first, second]);
  for (const arg of ["", "invalid", "http://one.example.invalid", "file:///test", "https://user:pass@one.example.invalid"]) {
    assert.throws(() => parseTargets([first, arg]), /HTTPS/);
  }
  assert.throws(() => parseTargets([]), /URL/);
});

test("テーマ部分だけを置換し、判別できないCSSは変更しない", () => {
  assert.equal(replaceTheme(original, local), [start, local, end, extra].join("\n"));
  for (const css of [
    extra, original + original, original.replace("MATCHA24", "MATCHA240"), start + release + extra,
    original.replace(release, "/*! Theme: OTHER */ " + release),
  ]) {
    assert.equal(replaceTheme(css, local), null);
  }
});

async function mockBlog(t, viewport = null) {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport, serviceWorkers: "block" });
  page.setDefaultTimeout(5000);
  // すべてのレスポンスをメモリ上で返す。異なるブログと共通CSSの組み合わせも再現する。
  await page.context().route("**/*", route => {
    const request = route.request();
    if (request.resourceType() === "stylesheet") {
      const body = request.url().endsWith("/other") ? original.replace("MATCHA24", "OTHER") : original;
      return route.fulfill({ contentType: "text/css", body });
    }
    if (request.resourceType() !== "document") return route.abort();
    const path = new URL(request.url()).pathname;
    const key = path === "/about" ? "other" : "theme";
    const overflow = path === "/wide" ? "@media(max-width:500px) and (prefers-color-scheme: dark) { h1 { width: 600px } }" : "";
    return route.fulfill({ status: path === "/missing" ? 404 : 200, contentType: "text/html", body: `<!doctype html>
      <link rel="stylesheet" href="https://usercss.blog.st-hatena.com/blog_style/${key}">
      <style>body { margin-left: 9px; } ${overflow}</style>
      <h1 id="section">Sample</h1><a href="/entry/second">Next</a>` });
  });
  await attachPreview(page, [first, second], local);
  return page;
}

test("テーマを切り替えても追加CSSと読み込み順を保ち、ページ間で操作欄の設定を維持する", async t => {
  const page = await mockBlog(t);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const panel = page.locator("#matcha-live-controls");
  const toggle = version => panel.getByRole("button", { name: version, exact: true });
  async function check(version) {
    await toggle(version === "new" ? "開発版" : "公開版").and(panel.locator('[aria-pressed="true"]')).waitFor();
    const values = await page.evaluate(() => [
      getComputedStyle(document.documentElement).getPropertyValue("--version").trim(),
      getComputedStyle(document.body).marginLeft,
      getComputedStyle(document.querySelector("h1")).color,
    ]);
    assert.deepEqual(values, [version, "9px", "rgb(0, 128, 128)"]);
  }
  await page.goto(first);
  await check("new");
  assert.equal(await panel.evaluate((host, name) => host.shadowRoot.innerHTML.includes(name), new URL(second).host), false);
  await toggle("公開版").click();
  await check("old");
  await panel.getByLabel("配色").selectOption("dark");
  await page.waitForFunction(() => matchMedia("(prefers-color-scheme: dark)").matches);
  await toggle("390px").click();
  await page.waitForFunction(() => innerWidth === 390);
  await page.getByText("Next").click();
  await check("old");
  assert.equal(await page.evaluate(() => innerWidth), 390);
  assert.equal(await panel.getByLabel("配色").inputValue(), "dark");
  await toggle("開発版").click();
  await check("new");
  const menu = panel.getByLabel("ページ移動");
  await menu.selectOption("1");
  await page.waitForURL(second);
  await check("new");
  await toggle("元の幅").click();
  await page.waitForFunction(() => innerWidth !== 390);
  await menu.selectOption("about");
  await panel.getByText(/MATCHA24を確認できません/).waitFor();
  assert.equal(await toggle("開発版").count(), 0);
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--version").trim()), "old");
  await menu.selectOption("0");
  await page.waitForURL(first);
  await check("new");
  assert.deepEqual(errors, []);
});

test("一括チェックで幅と配色に依存する崩れと、対象外のテーマを検出する", async t => {
  const page = await mockBlog(t, { width: 1360, height: 940 });
  assert.deepEqual(await checkLayout(page, first), []);
  const warnings = await checkLayout(page, second + "wide");
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /^390px dark: 横はみ出し/);
  assert.match((await checkLayout(page, second + "about"))[0], /適用できません/);
  assert.deepEqual(await checkLayout(page, second + "missing"), ["HTTP 404"]);
});
