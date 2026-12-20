import { examples } from "./examples.ts";
import { presets, previewSheets } from "./compatibility.ts";
import { layoutWarning } from "./layout-warning.js";

const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const page = byId<HTMLSelectElement>("page");
const layout = byId<HTMLSelectElement>("layout");
const position = byId<HTMLSelectElement>("position");
const compare = byId<HTMLSelectElement>("compare");
const scheme = byId<HTMLSelectElement>("scheme");
const width = byId<HTMLInputElement>("width");
const pager = byId<HTMLButtonElement>("pager");
const isolate = byId("isolate").querySelector("input")!;
const compat = byId("compat");
const preset = byId<HTMLSelectElement>("preset");
const applyCss = byId<HTMLInputElement>("apply-css");
const editCss = byId<HTMLButtonElement>("edit-css");
const editor = byId<HTMLTextAreaElement>("custom-css");
const toggle = byId<HTMLButtonElement>("toggle-controls");
const frames = [...document.querySelectorAll("iframe")];
const [first, second] = frames;
const main = document.querySelector("main")!;

for (const [key, name] of Object.entries(examples)) {
  byId("examples").append(new Option(name, key));
}
for (const [key, example] of presets) preset.add(new Option(example.label, key));

const initial = new URLSearchParams(location.search);
function selectValue(control: HTMLSelectElement, value: string | null) {
  if (value && [...control.options].some(option => option.value === value)) control.value = value;
}
selectValue(page, initial.get("page"));
selectValue(compare, initial.get("compare"));
selectValue(layout, initial.get("layout"));
selectValue(scheme, initial.get("scheme"));
selectValue(preset, initial.get("preset"));
width.value = initial.get("width") ?? "";
if (compare.value === "compat" && !initial.has("page")) {
  page.value = presets.get(preset.value)!.page || "top";
}
editor.value = presets.get(preset.value)!.css;
isolate.checked = initial.get("solo") === "1";

let current = new URL("/preview/blog.html", location.href);

// テーマと追加 CSS の両方で、端末設定に戻せるように元の条件を保持する。
const originalMedia = new WeakMap<CSSRule, string>();
function applyScheme(rules: CSSRuleList, mode: string) {
  for (const rule of rules) {
    if ("cssRules" in rule) applyScheme((rule as CSSGroupingRule).cssRules, mode);
    if (rule.type !== CSSRule.MEDIA_RULE) continue;
    const { media: condition } = rule as CSSMediaRule;
    const media = originalMedia.get(rule) ?? condition.mediaText;
    if (!media.includes("prefers-color-scheme")) continue;
    originalMedia.set(rule, media);
    condition.mediaText = mode
      ? media.replace(/\(prefers-color-scheme:\s*(dark|light)\)/g,
          (_, value) => value === mode ? "(min-width: 0px)" : "(max-width: 0px)")
      : media;
  }
}

function checkLayout(frame: HTMLIFrameElement) {
  const output = frame.closest("section")!.querySelector("output")!;
  const doc = frame.contentDocument;
  const warning = compare.value === "compat" && doc?.documentElement ? layoutWarning(doc) : "";
  if (warning) output.dataset.warning = warning;
  else delete output.dataset.warning;
}

function applyStyles(frame: HTMLIFrameElement) {
  const doc = frame.contentDocument;
  if (!doc?.head) return;
  const mode = compare.value === "colors" ? (frame === first ? "light" : "dark") : scheme.value;
  const comparing = compare.value === "compat";
  const css = comparing && applyCss.checked ? editor.value : "";
  for (const sheet of previewSheets(doc, comparing && frame === first, css)) {
    if (sheet) applyScheme(sheet.cssRules, mode);
  }
  requestAnimationFrame(() => checkLayout(frame));
}

function resize() {
  const dual = compare.value !== "single";
  const devices = compare.value === "devices";
  const colors = compare.value === "colors";
  const comparing = compare.value === "compat";
  compat.hidden = !comparing;
  main.classList.toggle("compare", dual);
  main.classList.toggle("devices", devices);
  main.classList.toggle("compat", comparing);
  second.closest("section")!.hidden = !dual;
  first.closest("section")!.querySelector("output")!.hidden = !dual;
  width.disabled = devices;
  scheme.disabled = colors;
  const defaultWidth = comparing && main.clientWidth > 760 ? 1360 : first.parentElement!.clientWidth;
  width.placeholder = comparing ? String(defaultWidth) : "自動";
  for (const [i, frame] of frames.entries()) {
    if (i && !dual) continue;
    const box = frame.parentElement!;
    const custom = width.valueAsNumber > 0 ? width.valueAsNumber : null;
    const pixels = devices ? [1280, 390][i] : custom || defaultWidth;
    const scale = dual ? Math.min(1, box.clientWidth / pixels) : 1;
    frame.style.width = pixels + "px";
    frame.style.height = box.clientHeight / scale + "px";
    frame.style.transform = `scale(${scale})`;
    const label = comparing ? ["旧配布版 2026-03-05", "開発版"][i]
      : devices ? ["PC", "スマホ"][i] : ["ライト", "ダーク"][i];
    box.previousElementSibling!.textContent = `${label} · ${pixels}px · ${Math.round(scale * 100)}%`;
    requestAnimationFrame(() => checkLayout(frame));
  }
}

function navigate(url: URL) {
  current = url;
  for (const frame of frames) {
    if (frame === second && compare.value === "single") continue;
    if (frame.contentWindow!.location.href !== url.href) frame.src = url.href;
  }
}

function openPage() {
  const url = new URL("/preview/blog.html", location.href);
  const params = url.searchParams;
  params.set("page", page.value);
  params.set("layout", layout.value);
  if (Object.hasOwn(examples, page.value) && isolate.checked) params.set("solo", "1");
  const previous = current.searchParams;
  const home = previous.get("home") ?? previous.get("page");
  if (!["top", "feed", "more"].includes(page.value) && (home === "feed" || home === "more")) {
    params.set("home", home);
  }
  navigate(url);
}

function updateToolbar(doc: Document) {
  const params = current.searchParams;
  page.value = params.get("page") || "top";
  layout.value = params.get("layout") || "simple";
  byId("isolate").hidden = !Object.hasOwn(examples, page.value);
  layout.disabled = page.value === "sidebar" || doc.body.classList.contains("isolated");
  position.replaceChildren();
  const total = Number(doc.body.dataset.total || 1);
  position.hidden = total <= 1;
  for (let i = 1; i <= total; i++) {
    const unit = page.value === "entry" ? "記事" : "ページ";
    position.add(new Option(`${i} / ${total} ${unit}`, String(i)));
  }
  position.value = doc.body.dataset.current || "1";
  pager.disabled = !doc.querySelector(".pager");
  pager.hidden = Object.hasOwn(examples, page.value) || page.value === "about";
}

function syncScroll(source: HTMLIFrameElement) {
  if (compare.value !== "colors") return;
  const target = source === first ? second : first;
  const from = source.contentWindow!;
  const to = target.contentWindow!;
  // 目次や脚注に移動すると、片方だけ URL のハッシュが変わる。
  if (from.location.pathname === to.location.pathname && from.location.search === to.location.search) {
    to.scrollTo(to.scrollX, from.scrollY);
  }
}

for (const frame of frames) {
  frame.addEventListener("load", () => {
    const doc = frame.contentDocument!;
    if (doc.URL === "about:blank" || frame.closest("section")!.hidden) return;
    if (current.href !== doc.URL) navigate(new URL(doc.URL));
    updateToolbar(doc);
    applyStyles(frame);
    // Vite は保存時にスタイルシートを差し替える。
    doc.addEventListener("load", event => {
      if ((event.target as Element).matches?.('link[rel="stylesheet"]')) requestAnimationFrame(() => applyStyles(frame));
    }, true);
    doc.addEventListener("scroll", () => syncScroll(frame));
    if (frame === second) syncScroll(first);
  });
}

page.onchange = isolate.onchange = openPage;
layout.onchange = () => {
  const url = new URL(current);
  url.searchParams.set("layout", layout.value);
  navigate(url);
};
position.onchange = () => {
  const url = new URL(current);
  url.hash = "";
  if (page.value === "entry") url.searchParams.set("id", String(Number(position.value) - 1));
  else url.searchParams.set("p", position.value);
  navigate(url);
};
pager.onclick = () => {
  for (const frame of frames) frame.contentDocument!.querySelector(".pager")?.scrollIntoView({ block: "center" });
};
compare.onchange = () => {
  resize();
  navigate(current);
  frames.forEach(applyStyles);
  syncScroll(first);
};
scheme.onchange = applyCss.onchange = () => frames.forEach(applyStyles);
toggle.onclick = () => {
  const show = toggle.getAttribute("aria-expanded") !== "true";
  toggle.setAttribute("aria-expanded", String(show));
  toggle.textContent = show ? "操作欄を隠す" : "操作欄を表示";
};
function showEditor(show: boolean) {
  editor.hidden = !show;
  editCss.setAttribute("aria-expanded", String(show));
  editCss.textContent = show ? "編集欄を閉じる" : "CSSを表示・編集";
  if (show) editor.focus();
}
editCss.onclick = () => showEditor(Boolean(editor.hidden));
preset.onchange = () => {
  const example = presets.get(preset.value)!;
  editor.value = example.css;
  applyCss.checked = true;
  if (preset.value === "custom") showEditor(true);
  if (example.page) {
    page.value = example.page;
    openPage();
  }
  frames.forEach(applyStyles);
};
editor.oninput = () => {
  preset.value = "custom";
  presets.get("custom")!.css = editor.value;
  frames.forEach(applyStyles);
};
if (compare.value === "compat" && preset.value === "custom") showEditor(true);
width.oninput = resize;
new ResizeObserver(resize).observe(main);
resize();
openPage();
