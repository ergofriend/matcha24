// page.evaluate で実行する。テーマやブログ側のCSSと操作欄を分離する。
export function installControls({ state, available, count }) {
  const host = document.createElement("div");
  host.id = "matcha-live-controls";
  host.style.cssText = "all:initial!important;position:fixed!important;z-index:2147483647!important;inset:auto 8px 10px auto!important";
  const panel = host.attachShadow({ mode: "open" });
  panel.innerHTML = `
    <style>
      div {
        color-scheme: dark; font: 13px/1.2 system-ui, sans-serif; background: #1a232e; color: white;
        display: flex; align-items: center; gap: 5px; padding: 6px; flex-wrap: wrap;
        border: 1px solid #536070; border-radius: 9px; box-shadow: 0 4px 20px #0003;
        box-sizing: border-box; max-width: calc(100vw - 16px);
      }
      button, select {
        border: 1px solid #556276; border-radius: 4px; color: #f8fafc; background: #263344;
        cursor: pointer; font: inherit; height: 34px; padding: 0 7px;
      }
      select { padding: 0 2px; }
      #pages { max-width: 65px; }
      button[aria-pressed=true] { background: #a9e3cf; border-color: #a9e3cf; color: #112e25; font-weight: 700; }
      :focus-visible { outline: 2px solid #ffc773; outline-offset: 2px; }
      #fold { border: 0; background: none; min-width: 28px; }
      #fold::after {
        content: ""; display: inline-block; width: 6px; height: 6px; margin-bottom: 3px;
        border: solid currentColor; border-width: 0 1.5px 1.5px 0; transform: rotate(45deg);
      }
      #fold[aria-expanded=false]::after { transform: rotate(225deg); margin: 0 0 0 10px; }
      div.folded > :not(#fold) { display: none; }
      span { max-width: 250px; line-height: 1.5; padding: 2px; }
      @media (max-width: 430px) {
        div { font-size: 12px; gap: 3px; padding: 4px; }
        button { padding: 0 5px; }
        #scheme { width: 68px; }
        #pages { width: 55px; }
      }
    </style>
    <div role="group" aria-label="MATCHA24 ローカル確認">
      <button id="published">公開版</button>
      <button id="dev">開発版</button>
      <span id="message" role="status" hidden></span>
      <select id="scheme" aria-label="配色">
        <option value="auto">端末設定</option><option value="light">ライト</option><option value="dark">ダーク</option>
      </select>
      <button id="size"></button>
      <select id="pages" aria-label="ページ移動">
        <option value="">移動</option><option value="home">トップ</option>
        <option value="archive">記事一覧</option><option value="about">About</option>
      </select>
      <button id="fold" aria-label="操作欄の表示を切り替え"></button>
    </div>`;
  const get = id => panel.getElementById(id);
  const pages = get("pages");
  for (let i = 0; i < count; i++) pages.add(new Option(`指定URL ${i + 1}`, String(i)));

  function message(text) {
    get("message").hidden = false;
    get("message").textContent = text;
  }

  function render() {
    const dev = available && state.dev;
    const folded = available && state.folded;
    get("dev").setAttribute("aria-pressed", String(dev));
    get("published").setAttribute("aria-pressed", String(!dev));
    get("scheme").value = state.scheme;
    get("size").textContent = state.narrow ? "元の幅" : "390px";
    panel.querySelector("div").classList.toggle("folded", folded);
    get("fold").setAttribute("aria-expanded", String(!folded));
    get("fold").textContent = folded ? (dev ? "開発版" : "公開版") : "";
  }

  async function change(key, value) {
    try {
      state = await window.__matchaPreview(key, value);
      render();
    } catch {
      message("切り替えに失敗しました。再読み込みしてください。");
    }
  }
  if (!available) {
    get("dev").hidden = get("published").hidden = get("fold").hidden = true;
    message("MATCHA24を確認できません。公開版を表示しています。");
  }
  get("published").onclick = () => change("dev", false);
  get("dev").onclick = () => change("dev", true);
  get("scheme").onchange = event => change("scheme", event.target.value);
  get("size").onclick = () => change("narrow", !state.narrow);
  get("fold").onclick = () => change("folded", !state.folded);
  pages.onchange = () => {
    const value = pages.value;
    pages.value = "";
    if (value === "home") location.assign("/");
    else if (value === "archive" || value === "about") location.assign("/" + value);
    else if (value) change("go", Number(value));
  };
  render();
  document.documentElement.appendChild(host);
}
