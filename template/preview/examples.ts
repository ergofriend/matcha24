import { parts, video } from "./parts.ts";

export const examples = {
  article: "本文の総合見本",
  heading: "記事ヘッダー・編集",
  text: "見出し・本文・脚注",
  lists: "リスト・引用・表",
  tables: "比較表と横スクロール",
  photos: "画像・キャプション",
  code: "コード・構文強調",
  embeds: "埋め込み・商品紹介",
  shopping: "楽天・iTunes・書籍",
  players: "動画・音楽・スライド",
  social: "SNS・画像サービス",
  notes: "Gist・数式・ノート",
  cards: "画像なし・限定公開カード",
  community: "引用・グループ・有料記事",
  ads: "記事下広告あり",
  end: "記事下部・コメント・関連記事",
  sidebar: "サイドバー全種",
  profile: "プロフィールと記事末尾のタグ",
  overflow: "長い文字列・幅広の表",
  empty: "空の記事",
};

const text = `
  <ul class="table-of-contents">
    <li><a href="#spring">春の便り</a></li><li><a href="#notes">試飲メモ</a></li>
  </ul>
  <h1 id="spring">春の便り</h1>
  <p>駅前の桜が散り始めたころ、山の斜面にやわらかな緑が戻ってきた。<a href="?page=entry">前回の記録</a>を開くと、去年より少し早い。</p>
  <h2 id="notes">試飲メモ</h2>
  <p><strong>一煎目</strong>は甘く、<em>二煎目</em>には香りが立つ。<a class="keyword" href="?page=archive&q=お茶">お茶</a>の種類は同じでも、温度で印象が変わる<sup><a href="#note" id="ref">*1</a></sup>。</p>
  <h3>茶葉を選ぶ</h3><p>今日は浅蒸しの茶葉にした。</p>
  <h4>道具の準備</h4><p>湯のみを二つ、小さな盆に並べる。</p>
  <h5>湯量の目安</h5><p>一人分は約100 mL。</p>
  <h6>追記</h6><p><del>午後三時</del> 午後四時にもう一度試した。</p>
  <hr><div class="footnote"><p id="note"><a href="#ref">*1</a> 同じ日に同じ茶葉で比較した。</p></div>`;

const lists = `
  <h3>持ち物</h3>
  <ul><li>急須と湯のみ</li><li>茶葉<ul><li>煎茶</li><li>ほうじ茶</li></ul></li></ul>
  <ol><li>湯を沸かす</li><li>茶葉を量る</li><li>ゆっくり注ぐ</li></ol>
  <dl><dt>湯冷まし</dt><dd>お湯を適温にするための器。</dd></dl>
  <blockquote><p>同じ景色の中にも、日ごとの小さな違いがある。</p><cite>散歩のノートより</cite></blockquote>
  <table><thead><tr><th>茶葉</th><th>温度</th><th>時間</th></tr></thead>
  <tbody><tr><td>玉露</td><td>60℃</td><td>120秒</td></tr><tr><td>煎茶</td><td>75℃</td><td>60秒</td></tr></tbody></table>`;

const photos = [["横長", 800, 420], ["縦長", 320, 460], ["小さな画像", 120, 90]].map(([name, w, h]) =>
  `<figure><img class="hatena-fotolife" src="./sample.svg" alt="山の風景" width="${w}" height="${h}"
    style="aspect-ratio:${w}/${h};object-fit:cover"><figcaption>${name}の風景画（${w} × ${h}）</figcaption></figure>`
).join("");

const code = `<h2 id="water">茶葉とお湯の量を計算する関数<a class="heading-anchor-link" href="#water" aria-label="この見出しへのリンク"><svg viewBox="0 0 24 24" aria-hidden="true"><text x="3" y="20" font-size="22">#</text></svg></a></h2>
<p>設定値は <code>brewTime</code> に秒単位で指定します。</p>
<pre class="code lang-ts"><span class="synComment">// カップ数に応じて湯量を計算</span>
<span class="synPreProc">export</span> <span class="synStatement">function</span> <span class="synIdentifier">water</span>(cups: <span class="synType">number</span>) {
  <span class="synStatement">return</span> cups * <span class="synConstant">100</span>;
}
<span class="synSpecial">console</span>.log(water(2));</pre>
<pre class="code">const teaNames = ["浅蒸し煎茶", "深蒸し煎茶", "ほうじ茶", "玄米茶", "和紅茶", "かぶせ茶", "抹茶"];</pre>`;

// 外部サービスを読み込まず、埋め込み枠の大きさと前後の余白を再現する。
function embedCard(blog: boolean) {
  const title = blog ? "雨上がりの散歩" : "茶器の手入れガイド";
  const site = blog ? "blog.example.invalid" : "example.invalid";
  return `<p><iframe class="embed-card ${blog ? "embed-blogcard" : "embed-webcard"}"
    title="${title}" height="${blog ? 190 : 155}" scrolling="no" sandbox
    srcdoc="<style>
      body { margin:0; padding:16px; border:1px solid #ccd3dc; background:white; color:#343942;
             height:100vh; box-sizing:border-box; font:14px/1.5 system-ui; overflow:hidden }
      img { float:right; margin-left:12px; object-fit:cover } strong { font-size:16px }
    </style>
    <img src='./sample.svg' width='80' height='80' alt=''>
    ${blog ? '<small>茶のある日々 · 4月28日</small><br>' : ''}<strong>${title}</strong>
    <p>${blog ? "川沿いを歩いて、路地の奥の小さな茶舗へ。" : "器を長く使うための洗い方と乾かし方。"}</p>"></iframe>
    <cite class="hatena-citation"><a aria-disabled="true">${site}</a></cite></p>`;
}

const embeds = `
  <p>詳しい道順はこちら。</p>
  ${embedCard(true)}
  <div class="hatena-asin-detail">
    <a class="hatena-asin-detail-image-link" aria-disabled="true">
      <img src="./sample.svg" class="hatena-asin-detail-image" alt="小さなお茶の図鑑">
    </a>
    <div class="hatena-asin-detail-info">
      <p class="hatena-asin-detail-title"><a aria-disabled="true">小さなお茶の図鑑　産地をめぐって見つけた、季節の一杯と道具の選び方</a></p>
      <ul class="hatena-asin-detail-meta">
        <li><span class="hatena-asin-detail-label">作者:</span> <a class="keyword" aria-disabled="true">こよみ</a></li>
        <li><a class="keyword" aria-disabled="true">茶の木出版</a></li>
      </ul>
      <a class="asin-detail-buy" aria-disabled="true">Amazon</a>
    </div>
  </div>
  ${embedCard(false)}
  <p>茶畑を歩く様子を動画にまとめました。</p>
  ${video}
  <blockquote class="twitter-tweet"><p>新芽が出ました。週末が楽しみです。</p>こよみ · 5月1日</blockquote>`;

const wideTable = `<table id="wide">
  <thead><tr>${Array.from({length: 16}, (_, i) => `<th>測定${i+1}</th>`).join("")}</tr></thead>
  <tbody>${[1, 2, 3].map(row => `<tr>${Array.from({length: 16}, (_, i) => `<td>${row * 100 + i}.45</td>`).join("")}</tr>`).join("")}</tbody>
</table>`;
const overflow = `<p><a href="#wide">https://example.invalid/${"very-long-path".repeat(14)}</a></p>
  <pre class="code">${"0123456789".repeat(20)}</pre>${wideTable}`;

const tables = `<h3>茶葉の定期便を比べる</h3>
  <table><thead><tr><th>サービス</th><th>料金の目安（月払い）</th><th>スマホアプリ</th><th>産地の指定</th><th>海外発送</th><th>特徴</th></tr></thead>
  <tbody>
    <tr><td>Tea Garden</td><td>月額 1,200円</td><td>○</td><td>○</td><td>×</td><td>好みに合わせて茶葉を選べる</td></tr>
    <tr><td>Leaf Post</td><td>月額 980円</td><td>×</td><td>△</td><td>○</td><td>季節ごとのお茶が届く</td></tr>
  </tbody></table>
  <h3>一日の測定記録</h3>${wideTable}
  <h3>淹れ方の目安</h3>
  <table><tbody><tr><th>温度</th><td>70℃</td></tr><tr><th>時間</th><td>90秒</td></tr></tbody></table>`;

const bodies = {
  ...parts,
  article: [text, lists, photos, code, embeds].join("\n"),
  profile: "<p>朝の散歩で新茶を見つけました。週末は久しぶりに急須でお茶を淹れます。</p>",
  text, lists, tables, photos, code, embeds, overflow, empty: "",
};

export function renderExample(key: keyof typeof examples, solo: boolean, main: Element) {
  const article = main.querySelector("article")!;
  const body = article.querySelector(".entry-content")!;
  const header = article.querySelector(".entry-header")!;
  const footer = article.querySelector(".entry-footer")!;
  const sidebar = document.querySelector("#box2")!;
  const content = document.querySelector("#content-inner")!;
  if (key === "sidebar" && solo) {
    content.replaceChildren(sidebar);
  } else if (key === "heading") {
    header.insertAdjacentHTML("beforeend", '<div class="entry-header-menu"><a aria-disabled="true">編集</a></div>');
    header.querySelector(".entry-title-link")!.textContent = "春の山を歩きながら見つけた、小さな茶畑と古い道具の話。週末の散歩と旅の記録を写真と一緒に振り返る";
    if (solo) article.querySelector(".entry-inner")!.replaceChildren(header);
  } else if (key === "ads") {
    const ad = document.createElement("aside");
    ad.className = "sample-ad sample-panel";
    ad.textContent = "広告枠 300 × 250";
    footer.prepend(ad);
    if (solo) article.querySelector(".entry-inner")!.replaceChildren(ad);
  } else if (key === "end") {
    footer.querySelector(".hatena-star-container")!.textContent = "★ ★ ★";
    footer.querySelector(".social-buttons")!.innerHTML = '<div class="social-button-item">ブックマーク</div><div class="social-button-item">シェア</div>';
    footer.querySelector(".comment")!.insertAdjacentHTML("beforeend", "<li class='entry-comment'><b>こよみ</b><p>ぜひ。温度を少しずつ変えると違いが分かりやすいですよ。</p></li>");
    footer.insertAdjacentHTML("beforeend", `<div class="hatena-module hatena-module-related-entries">
      <div class="hatena-module-title">関連記事</div><ul class="related-entries">
      <li><a href="?page=entry&id=1">ブログにお茶のタイマーを作る</a></li>
      <li><a href="?page=entry&id=2">雨上がりの散歩</a></li></ul></div>`);
    if (solo) article.querySelector(".entry-inner")!.replaceChildren(footer);
  } else if (key !== "sidebar") {
    body.innerHTML = bodies[key];
    header.querySelector(".entry-title-link")!.textContent = examples[key];
    if (solo && key !== "empty") article.querySelector(".entry-inner")!.replaceChildren(key === "profile" ? footer : body);
  }
  if (solo) {
    document.body.classList.add("isolated");
    document.body.replaceChildren(content);
    if (key !== "sidebar" && key !== "profile") sidebar.remove();
  }
}
