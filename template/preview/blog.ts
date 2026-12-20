import { examples, renderExample } from "./examples.ts";

interface Post {
  title: string;
  date: string;
  categories: string[];
  summary: string;
  body: string;
  tags?: string[];
  image?: boolean;
  bookmarks?: number;
}

const posts: Post[] = [
  {
    title: "朝の一杯をおいしくするために、お湯の温度と待ち時間を変えてみた",
    date: "2026-05-12",
    categories: ["お茶", "日記"],
    tags: ["新茶", "煎茶", "お茶の淹れ方"],
    image: true,
    summary: "新茶の季節になりました。同じ茶葉でも、淹れ方で香りがどれくらい変わるのか。いつもの急須で二通り試してみました。",
    body: `<ul class="table-of-contents"><li><a href="#tea">まずは少しぬるめで</a></li></ul>
      <p><img src="./sample.svg" width="800" height="420" alt="茶畑のイラスト"></p>
      <h3 id="tea">まずは少しぬるめで</h3>
      <p>湯のみを両手で包めるくらいまで冷ましてから、急須に注ぎます。ふたを開けると、<strong>若い葉の甘い香り</strong>が立ちのぼりました。</p>
      <ul><li>茶葉は一人分で3g</li><li>お湯は100mlずつ</li></ul>
      <h4>二つの淹れ方の比較</h4>
      <table>
        <thead><tr><th>温度</th><th>時間</th><th>味わい</th></tr></thead>
        <tbody><tr><td>70℃</td><td>90秒</td><td>まろやか</td></tr>
        <tr><td>85℃</td><td>45秒</td><td>すっきり</td></tr></tbody>
      </table>
      <blockquote><p>最後の一滴まで、ゆっくり注ぐ。</p></blockquote>
      <p>次は<a href="?page=entry&id=2">散歩の途中で買ったほうじ茶</a>でも試してみます。</p>`,
  },
  {
    title: "ブログにお茶のタイマーを作る",
    date: "2026-05-04",
    bookmarks: 3,
    categories: ["ウェブ制作", "暮らしの小さな不便を解決する個人開発の記録"],
    summary: "待ち時間を分と秒に分けて表示する、小さな関数を書きました。",
    body: `<pre class="code"><span class="synComment">// 秒を分に変換</span>
<span class="synStatement">const</span> minutes = seconds / <span class="synConstant">60</span>;</pre>
      <p>まずは <code>seconds</code> に90を渡して、表示を確かめます。</p>`,
  },
  {
    title: "雨上がりの散歩",
    date: "2026-04-28",
    categories: [],
    image: true,
    summary: "川沿いを歩いていると、路地の奥から香ばしい匂いがしました。",
    body: "<p>小さな茶舗でほうじ茶をひと袋。帰り道はもう晴れていました。</p>",
  },
  {
    title: "急須の手入れと乾かし方",
    date: "2026-04-22",
    categories: ["お茶"],
    summary: "お茶を飲んだあと、台所で片付けるまでの小さな習慣。",
    body: "<p>茶がらを取り出して、最後にふたを外して乾かします。</p>",
  },
  {
    title: "友人と歩いた春の商店街で見つけた、手のひらに収まる小さな茶器のこと",
    date: "2026-04-15",
    categories: ["日記", "お茶"],
    image: true,
    summary: "古い道具屋の窓辺に、青みを帯びた白い器が並んでいました。",
    body: "<p>手に取ると見た目より軽く、薄い縁がきれいでした。</p>",
  },
  {
    title: "四月のノート",
    date: "2026-04-01",
    categories: ["日記"],
    summary: "新しいノートに、今年やってみたいことを書き出しました。",
    body: "<p>一つ目は、毎週違う道を歩いてみること。</p>",
  },
];

const params = new URLSearchParams(location.search);
const page = params.get("page") || "top";
const query = params.get("q") ?? (page === "search" ? "日記" : page === "none" ? "該当なし" : "");
const main = document.querySelector("#main-inner")!;
const full = params.get("layout") === "full" || page === "sidebar";
const example = Object.hasOwn(examples, page);
const isEntry = page === "entry";
const isFeed = page === "feed" || page === "more";
const home = isFeed ? page : params.get("home") === "more" ? "more" : params.get("home") === "feed" ? "feed" : "top";
const authors = ["こよみ", "なつ", "みどり"];
const authorOf = (item: Post) => authors[posts.indexOf(item) % authors.length];
const categoryNames = [...new Set(posts.flatMap(item => item.categories))];
const period = (length: number) => [...new Set(posts.map(item => item.date.slice(0, length)))];
// 見出しにはダミーデータ内の値だけを使う。
function filterBy(values: string[], label: string, matches: (item: Post, value: string) => boolean) {
  const value = values.find(v => v === params.get("value")) ?? values[0];
  return { value, label, results: posts.filter(item => matches(item, value)) };
}
const filters = new Map([
  ["year", filterBy(period(4), "年別", (item, year) => item.date.startsWith(year))],
  ["month", filterBy(period(7), "月別", (item, month) => item.date.startsWith(month))],
  ["day", filterBy(period(10), "日別", (item, date) => item.date === date)],
  ["category", filterBy(categoryNames, "カテゴリー", (item, name) => item.categories.includes(name))],
  ["author", filterBy(authors, "執筆者", (item, name) => authorOf(item) === name)],
]);
const filter = filters.get(page);
const id = Number(params.get("id"));
const post = posts[id] ?? posts[0];

if (isEntry || example) document.body.classList.add("page-entry");
else if (page === "about") document.body.classList.add("page-about");
else if (page === "fixed") document.body.classList.add("page-static_page");
else if (!isFeed) document.body.classList.add("page-archive");
document.body.classList.add("globalheader-ng-enabled");
if (page === "top" || isFeed) {
  document.body.classList.add("page-index");
  document.querySelector("#content")!.classList.add("hfeed");
}
if (full) document.querySelector("#blog-description")!.remove();

function entryUrl(item: Post) {
  return `?page=entry&id=${posts.indexOf(item)}`;
}

function dateLink(item: Post, type: "entry" | "archive") {
  const [year, month, day] = item.date.split("-");
  return `<div class="date ${type}-date${type === "entry" ? " first" : ""}"><a href="?page=day&value=${item.date}">
    <time datetime="${item.date}"><span class="date-year">${year}</span><span class="hyphen">-</span><span class="date-month">${month}</span><span class="hyphen">-</span><span class="date-day">${day}</span></time>
  </a></div>`;
}

function title(item: Post) {
  return `<h1 class="entry-title"><a class="entry-title-link${isEntry || isFeed || example ? " bookmark" : ""}" href="${entryUrl(item)}">${item.title}</a></h1>`;
}

function categories(item: Post, type: "entry" | "archive" | "urllist") {
  if (!item.categories.length) return "";
  const classes = { urllist: "urllist-categories", entry: "entry-categories categories", archive: "categories" };
  return `<div class="${classes[type]}">${item.categories.map(name =>
    `<a class="${type}-category-link category-${name}" href="?page=category&value=${name}">${name}</a>`
  ).join(" ")}</div>`;
}

function tags(item: Post, prefix: string) {
  const links = (item.tags ?? []).map(tag => `<span class="${prefix}-tag">
    <a class="${prefix}-tag-link" href="?page=archive&q=${tag}">
      <span class="${prefix}-tag-icon">#</span><span class="${prefix}-tag-label">${tag}</span>
    </a></span>`).join(" ");
  return `<div class="${prefix}-tags-wrapper"><div class="${prefix}-tags">${links}</div></div>`;
}

function card(item: Post) {
  return `<section class="archive-entry autopagerize_page_element">
    <div class="archive-entry-header">${dateLink(item, "archive")}${title(item)}</div>
    ${categories(item, "archive")}
    ${item.image ? `<a class="entry-thumb-link" href="${entryUrl(item)}" aria-label="${item.title}"><div class="entry-thumb"></div></a>` : ""}
    <div class="archive-entry-body">
      <p class="entry-description">${item.summary}</p>
      ${tags(item, "archive-entry")}
      <span class="social-buttons">
        <a class="bookmark-widget-counter" aria-disabled="true">${item.bookmarks ? `${item.bookmarks} users` : ""}</a>
        <span class="star-container" data-hatena-star-container><span data-hatena-star role="img" aria-label="はてなスター">★</span></span>
      </span>
    </div>
  </section>`;
}

function article(item: Post, index = 0) {
  const rest = page === "more" ? "" : (isEntry ? '<span id="more"></span>' : "") + item.body;
  return `<article id="entry-${posts.indexOf(item)}" class="entry hentry date-first autopagerize_page_element mode-markdown entry-${index % 2 ? "even" : "odd"}"><div class="entry-inner">
    <header class="entry-header">
      ${dateLink(item, "entry")}${title(item)}${categories(item, "entry")}
    </header>
    <div class="entry-content hatenablog-entry"><p>${item.summary}</p>${rest}</div>
    ${page === "more" ? `<a class="entry-see-more" href="${entryUrl(item)}#more">続きを読む</a>` : ""}
    <footer class="entry-footer">
      ${tags(item, "entry")}
      <p class="entry-footer-section">
        <span class="author vcard"><a class="fn" href="?page=author&value=${authorOf(item)}">${authorOf(item)}</a></span>
        <span class="entry-footer-time"><a href="${entryUrl(item)}"><time datetime="${item.date}">${item.date}</time></a></span>
        <span class="entry-footer-subscribe"><a aria-disabled="true">読者になる</a></span>
      </p>
      <div class="hatena-star-container"></div>
      <div class="social-buttons"><div class="social-button-item">共有</div></div>
      <div class="comment-box"><ul class="comment">
        ${item === posts[0] ? '<li class="entry-comment"><b>なつ</b><p>週末に試してみます！</p></li>' : ""}
      </ul><a class="leave-comment-title" aria-disabled="true">コメントを書く</a></div>
    </footer>
  </div></article>`;
}

if (example) {
  main.innerHTML = article(posts[0]);
} else if (page === "fixed") {
  main.innerHTML = `<article class="entry"><div class="entry-inner">
    <header class="entry-header"><h1 class="entry-title">お茶会のご案内</h1></header>
    <div class="entry-content"><p>毎月最初の日曜日、小さな読書会を開いています。</p>
    <h2>初めて参加される方へ</h2><ul><li>好きな本を一冊お持ちください。</li><li>参加費は無料です。</li></ul>
    <p><a href="?page=about">主催者について</a></p></div></div></article>`;
} else if (page === "about") {
  main.innerHTML = `<article class="entry"><div class="entry-inner">
    <header class="entry-header"><h1 class="entry-title">このブログについて</h1></header>
    <div class="entry-content"><p>一杯のお茶をきっかけに、散歩やものづくりの記録を書いています。</p>
    <dl><dt>書いている人</dt><dd>こよみ (id:koyomi)</dd><dt>開設日</dt><dd>2026年4月1日</dd>
    <dt>記事数</dt><dd><a href="?page=archive">${posts.length}件</a></dd></dl></div>
  </div></article>`;
} else if (isEntry) {
  document.body.dataset.total = String(posts.length);
  document.body.dataset.current = String(posts.indexOf(post) + 1);
  const prev = posts[id - 1];
  const next = posts[id + 1];
  main.innerHTML = article(post) + `<div class="pager pager-permalink permalink">
    ${prev ? `<span class="pager-prev"><a href="${entryUrl(prev)}" rel="prev"><span class="pager-arrow">« </span>${prev.title}</a></span>` : ""}
    ${next ? `<span class="pager-next"><a href="${entryUrl(next)}" rel="next">${next.title}<span class="pager-arrow"> »</span></a></span>` : ""}
  </div>`;
} else {
  const results = filter?.results ?? posts.filter(item =>
    [item.title, ...item.categories, item.summary, ...(item.tags ?? []), item.date].some(text => text.includes(query))
  );
  const pageSize = 2;
  const last = Math.max(1, Math.ceil(results.length / pageSize));
  const current = Math.min(last, Math.max(1, parseInt(params.get("p") ?? "", 10) || 1));
  document.body.dataset.total = String(last);
  document.body.dataset.current = String(current);
  const visible = results.slice((current - 1) * pageSize, current * pageSize);
  main.innerHTML = isFeed
    ? visible.map(article).join("")
    : `<div class="archive-entries">${visible.map(card).join("") || "<p>該当する記事はありません。</p>"}</div>`;
  const pager = document.createElement("div");
  pager.className = "pager autopagerize_insert_before";
  function addPageLink(rel: string, number: number, label: string) {
    const span = document.createElement("span");
    span.className = "pager-" + rel;
    const link = document.createElement("a");
    link.rel = rel;
    link.textContent = label;
    const target = new URLSearchParams(params);
    target.set("p", String(number));
    link.href = "?" + target;
    span.append(link);
    pager.append(span);
  }
  // はてなのトップは次方向のみ、アーカイブは前後のリンクを表示する。
  if (filter) {
    main.insertAdjacentHTML("afterbegin", `<nav class="breadcrumb" aria-label="パンくず">
      <a href="?page=top">トップ</a> <span class="breadcrumb-gt">›</span>
      <a href="?page=archive">記事一覧</a> <span class="breadcrumb-gt">›</span> ${filter.value}
    </nav><h2 class="archive-heading">${filter.label}：${filter.value}（${results.length}件）</h2>`);
  } else if (query && !isFeed) {
    document.body.classList.add("page-search");
    const heading = document.createElement("h2");
    heading.className = "archive-heading";
    heading.textContent = `「${query}」の検索結果（${results.length}件）`;
    main.prepend(heading);
  }
  if (!isFeed && page !== "top" && current > 1) addPageLink("prev", current - 1, "前のページ");
  if (current < last) addPageLink("next", current + 1, "次のページ");
  if (pager.childElementCount) main.append(pager);
}

function moduleBox(type: string, heading: string, content: string) {
  return `<div class="hatena-module hatena-module-${type}">
    <div class="hatena-module-title">${heading}</div>
    <div class="hatena-module-body">${content}</div>
  </div>`;
}

const follow = full || page === "profile" ? `
  <div class="profile-activities"><time class="updated">最終更新 2026年5月12日</time><br>継続期間 2か月</div>
  <div class="hatena-follow-button-box btn-subscribe">
    <a class="hatena-follow-button" aria-disabled="true">読者になる</a>
    <div class="subscription-count-box"><span class="subscription-count">36</span></div>
  </div>
  <div class="hatena-follow-button-box"><a class="btn-twitter" aria-disabled="true">X でこよみをフォロー</a></div>`
  : '<div class="hatena-follow-button-box"><a class="hatena-follow-button" aria-disabled="true">読者になる</a></div>';
const profile = moduleBox("profile", "プロフィール", `
  <a class="profile-icon-link" href="?page=about"><img class="profile-icon" width="64" height="64" src="./sample.svg" alt="こよみ"></a>
  <span class="id"><a class="hatena-id-link" href="?page=top">こよみ (id:koyomi)</a></span>
  ${follow}
  <div class="profile-about">毎朝、一杯のお茶を淹れています。季節の変化と制作の記録をここに残します。</div>`);
const search = moduleBox("search-box", "記事を検索", `
  <form class="search-form">
    <input type="hidden" name="page" value="search">
    <input type="hidden" name="layout" value="${full ? "full" : "simple"}">
    <input type="hidden" name="home" value="${home}">
    <input class="search-module-input" name="q" aria-label="検索語" placeholder="キーワード">
    <input class="search-module-button" type="submit" value="検索">
  </form>`);
const links = moduleBox("links", "リンク", `<ul class="hatena-urllist">
  <li><a href="?page=top">トップ</a></li><li><a href="?page=archive">記事一覧</a></li>
  <li><a href="?page=fixed">お茶会のご案内</a></li>
  ${full ? '<li><a href="?page=archive">TeaJournalAndWalkingNotesArchive2026</a></li>' : ""}</ul>`);
const recent = moduleBox("recent-entries", "最近の記事", `
  <ul class="recent-entries hatena-urllist">${posts.slice(0, 3).map(item => `
    <li class="urllist-item recent-entries-item">
      <div class="urllist-date-link"><a href="${entryUrl(item)}">${item.date}</a></div>
      <a class="urllist-title-link recent-entries-title-link" href="${entryUrl(item)}">${item.title}</a>
      ${full ? categories(item, "urllist") : ""}
    </li>`).join("")}</ul>`);
function richList(items: Post[]) {
  return `<ul class="hatena-urllist urllist-with-thumbnails">${items.map(item => `
    <li class="urllist-item">
      <a href="${entryUrl(item)}"><img class="urllist-image" src="./sample.svg" width="100" height="100" alt=""></a>
      <div class="urllist-date-link"><a href="${entryUrl(item)}">${item.date}</a></div>
      <a class="urllist-title-link" href="${entryUrl(item)}">${item.title}</a>
      <span class="bookmark-widget-counter">${posts.indexOf(item) + 3} users</span>
      ${categories(item, "urllist")}
      <div class="urllist-entry-body">${item.summary} <a href="${entryUrl(item)}" class="urllist-see-more-link">続きを読む</a></div>
    </li>`).join("")}</ul>`;
}
const ranking = moduleBox("entries-access-ranking", "注目記事", richList([posts[4], posts[1]]));
const topics = moduleBox("category", "カテゴリー", `<ul class="hatena-urllist">
  ${categoryNames.map(name => `<li><a href="?page=category&value=${name}">${name} (${posts.filter(item => item.categories.includes(name)).length})</a></li>`).join("")}</ul>`);
const archive = moduleBox("archive", "月別アーカイブ", `
  <details class="archive-module-year" open><summary><a href="?page=year">2026年 (${posts.length})</a></summary>
    <ul class="hatena-urllist archive-module-months">${period(7).map(month =>
      `<li class="archive-module-month"><a href="?page=month&value=${month}">${month} (${posts.filter(item => item.date.startsWith(month)).length})</a></li>`).join("")}</ul>
  </details>${full ? calendar("2026-05") : ""}`);

function calendar(month: string) {
  const start = new Date(month + "-01T00:00:00Z").getUTCDay();
  const [year, number] = month.split("-").map(Number);
  const days = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const weeks = Math.ceil((start + days) / 7);
  const cells = Array.from({length: weeks * 7}, (_, i) => {
    const day = i - start + 1;
    if (day < 1 || day > days) return "<td></td>";
    const date = month + "-" + String(day).padStart(2, "0");
    return posts.some(item => item.date === date)
      ? `<td><a href="?page=day&value=${date}">${day}</a></td>` : `<td>${day}</td>`;
  });
  return `<div class="archive-module-calendar"><table><caption>${month}</caption>
    <thead><tr>${[..."日月火水木金土"].map(d => `<th>${d}</th>`).join("")}</tr></thead>
    <tbody>${Array.from({length: weeks}, (_, i) => `<tr class="archive-module-calendar-week">${cells.slice(i*7, i*7+7).join("")}</tr>`).join("")}</tbody></table></div>`;
}

const icon = '<img src="./sample.svg" width="28" height="28" alt="">';
const comments = moduleBox("recent-comments", "最近のコメント", `<ul class="recent-comments hatena-urllist">
  ${posts.slice(0, 5).map(item => `<li><span class="user-id">${icon}<span>${authorOf(item)}</span></span>
    <a href="${entryUrl(item)}#comments">${item.title}</a>
    <span class="recent-comment-time"><time>${item.date}</time></span></li>`).join("")}</ul>`);
const groups = moduleBox("circles", "参加グループ", `<ul class="hatena-urllist circle-urllist">
  ${["お茶の時間", "週末の散歩と写真"].map(name => `<li><a aria-disabled="true"><img class="circle-image" src="./sample.svg" width="40" height="40" alt=""></a> <a aria-disabled="true">${name}</a></li>`).join("")}</ul>`);
const writers = moduleBox("authors", "執筆者リスト", `<ul class="hatena-urllist">
  ${authors.map(name => `<li><a href="?page=author&value=${name}">${icon} ${name}</a></li>`).join("")}</ul>`);
const custom = moduleBox("html", "お知らせ", `<a href="?page=fixed"><img width="250" style="max-width:100%" src="./sample.svg" alt="春の茶畑"><br>月に一度のお茶会を開きます</a>`);
const related = isEntry || example
  ? moduleBox("related-entries", "関連記事", richList(posts.filter(item => item !== post).slice(0, 2))) : "";

document.querySelector("#box2-inner")!.innerHTML = (full
  ? [profile, links, search, ranking, moduleBox("recent-entries", "最新記事", richList(posts.slice(0, 2))),
     related, topics, archive, comments, groups, writers, custom]
  : [profile, search, links, recent, archive]).join("");
if (page === "archive" || filter || page === "search" || page === "none") {
  main.insertAdjacentHTML("afterbegin", search.replace("module-search-box", "module-search-top-box"));
}
for (const input of document.querySelectorAll<HTMLInputElement>(".search-module-input")) input.value = query;
if (isEntry) main.querySelector(".comment-box")!.id = "comments";
if (example) renderExample(page as keyof typeof examples, params.get("solo") === "1", main);
for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href^="?"]')) {
  const target = new URLSearchParams(link.search);
  if (full) target.set("layout", "full");
  if (target.get("page") === "top") target.set("page", home);
  if (home !== "top" && target.get("page") !== home) target.set("home", home);
  link.search = target.toString();
}
