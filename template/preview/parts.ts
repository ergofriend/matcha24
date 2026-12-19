// 外部スクリプトを使わず、公開記事で確認した外枠とダミーの内容を組み合わせる。
function frame(name: string, width: number | "100%", height: number, body: string, cls = "") {
  return `<iframe sandbox class="${cls}" title="${name}の見本" width="${width}" height="${height}"
    srcdoc="<style>
      body { margin:0; box-sizing:border-box; height:100vh; display:grid; place-content:center;
             text-align:center; background:#263b3b; color:white; font:16px/1.6 system-ui }
      img { max-width:100%; max-height:65vh; margin:auto } b { font-size:24px }
    </style><small>${name}</small>${body}"></iframe>`;
}

export const video = frame("YouTube", 560, 315, "<b>▶</b>茶畑の朝");

function itunes(song: boolean) {
  return `<div class="itunes-embed freezed itunes-kind-${song ? "song" : "software"}">
    <a aria-disabled="true"><img class="itunes-embed-image" src="./sample.svg" width="100" height="100" alt=""></a>
    <div class="itunes-embed-info"><p class="itunes-embed-title"><a aria-disabled="true">${song ? "木漏れ日の午後" : "お茶の時間を知らせるタイマー"}</a></p>
      <ul><li class="itunes-embed-artist">こよみ</li><li class="itunes-embed-genre">${song ? "音楽" : "ユーティリティ"}</li>
      <li class="itunes-embed-price">${song ? "250円" : "無料"}</li><li class="itunes-embed-badge">iTunes</li></ul>
      ${song ? '<ul><li class="itunes-embed-preview"><audio controls aria-label="試聴の見本"></audio></li><li><small class="provided-courtesy-of-itunes">iTunes</small></li></ul>' : ""}
    </div></div>`;
}

export const parts = {
  shopping: `<h3>楽天市場</h3>
    <div class="hatena-asin-detail hatena-rakuten-detail">
      <a aria-disabled="true"><img class="hatena-asin-detail-image" src="./sample.svg" alt="茶器のセット"></a>
      <div class="hatena-asin-detail-info">
        <p class="hatena-asin-detail-title"><a aria-disabled="true">手仕事の小さな急須と湯のみ二客のセット</a></p>
        <ul><li><span class="hatena-asin-detail-label">価格：</span>3,200円</li><li>山の茶舗</li></ul>
        <a aria-disabled="true">楽天市場</a></div><div class="hatena-asin-detail-foot"></div></div>
    <h3>アプリと音楽</h3>${itunes(false)}${itunes(true)}
    <h3>書籍の紹介リンク</h3><p><a aria-disabled="true">季節の一杯と茶器の図鑑</a></p>
    <p><a aria-disabled="true"><img src="./sample.svg" width="150" alt="図鑑の表紙"></a></p>
    <div class="hatena-asin-detail"><div class="hatena-asin-detail-info"><p class="hatena-asin-detail-title">画像のない商品</p><a class="asin-detail-buy" aria-disabled="true">Amazon</a></div></div>`,
  players: `<h3>動画</h3>${video}${frame("Vimeo", 600, 338, "<b>▶</b>川沿いの散歩")}
    ${frame("ニコニコ動画（仮の寸法）", 480, 270, "<b>▶</b>茶葉の記録")}
    <h3>音楽</h3>${frame("Spotify", "100%", 152, "▶　朝の一杯　 ━━━ 3:20")}
    ${frame("Spotify", "100%", 352, "<b>休日のプレイリスト</b>1. 新緑<br>2. 夕暮れ<br>3. 雨の音")}
    ${frame("SoundCloud", "100%", 450, "▏▎▌▍▉▌▎▌▊▋▎▌▏▍▉▌▎▌<br>森の音")}
    <h3>スライド</h3>${frame("SlideShare", 427, 356, "<b>日本茶の産地</b>1 / 12")}
    ${frame("Speaker Deck", 710, 463, "<b>器の選び方</b>1 / 24")}`,
  social: `<h3>写真と作品</h3>
    ${frame("Instagram", 400, 500, "<img src='./sample.svg' width='320' alt='茶畑'>春の山道", "instagram-iframe")}
    <cite class="hatena-citation">Instagram</cite>
    ${frame("pixiv", 400, 350, "<img src='./sample.svg' width='360' alt='イラスト'>茶畑の風景")}
    <p><a data-flickr-embed="true" aria-disabled="true"><img src="./sample.svg" width="500" height="333" alt="茶畑"></a></p>
    <cite>茶畑の朝 / Flickr</cite>
    <h3>画像リンクと横並び</h3>
    <p><a href="./sample.svg" target="_blank" rel="noopener"><img src="./sample.svg" width="48%" alt="朝の山"></a>
    <img class="hatena-fotolife" width="48%" src="./sample.svg" alt="夕方の山"></p>
    <h3>Googleフォト・ミイル（仮）</h3>
    <p><a aria-disabled="true"><img width="300" src="./sample.svg" alt="旅の記録"></a></p>
    <figure><img width="300" src="./sample.svg" alt="お茶の時間"><figcaption>午後のお茶 · ミイル</figcaption></figure>
    <h3>投稿の代替表示</h3><blockquote class="twitter-tweet"><p>朝の一杯は新茶にしました。</p>こよみ · 5月</blockquote>
    ${frame("X（仮の寸法）", 500, 215, "こよみ<br>朝の一杯は新茶にしました。")}`,
  notes: `<h3>Gist の表示例</h3><div class="gist"><div class="gist-file"><div class="gist-data">
    <table><tbody><tr><td class="blob-num">1</td><td class="blob-code"><code>const cups = 2;</code></td></tr>
    <tr><td class="blob-num">2</td><td class="blob-code"><code>console.log(cups * 100);</code></td></tr></tbody></table>
    </div><div class="gist-meta">tea.js · GitHub Gist</div></div></div>
    <h3>数式</h3><p>行内の式 <math><msup><mi>x</mi><mn>2</mn></msup><mo>+</mo><mn>1</mn></math> の前後を確認します。</p>
    <math display="block"><mi>m</mi><mo>=</mo><mfrac><mrow><mi>a</mi><mo>+</mo><mi>b</mi></mrow><mn>2</mn></mfrac></math>
    <h3>ノートの引用</h3><blockquote><p>週末の買い物リスト</p><ul><li>玄米茶</li><li>茶さじ</li></ul><cite>Evernote（仮）</cite></blockquote>`,
  community: `<h3>引用とブックマーク</h3>
    <blockquote><p>お茶の時間は、季節を知る時間でもある。</p><cite><a href="?page=entry">朝の一杯をおいしくするために</a></cite></blockquote>
    <blockquote class="hatena-bookmark-comment"><a class="comment-info" aria-disabled="true">なつ</a>
      <ul class="comment-tag"><li><a href="?page=category">お茶</a></li></ul><p>温度を変えて試したい。</p>
      <a class="datetime" aria-disabled="true"><span class="datetime-body">2026年5月12日</span></a></blockquote>
    <div class="embed-group"><a class="embed-group-link" aria-disabled="true">
      <div class="embed-group-icon"><img src="./sample.svg" width="40" height="40" alt=""></div>
      <div class="embed-group-content"><span class="embed-group-title-label">参加グループ</span><div class="embed-group-title">お茶の時間</div></div></a></div>
    <h3>プロフィールカード（仮）</h3><aside class="sample-panel">こよみ<br>お茶と散歩について書いています。</aside>
    <h3>有料部分の境界</h3><div class="hatena-codoc-paywall"><div class="codoc-entries sample-panel">ここから先は有料です<br><button disabled>続きを読む（300円）</button></div></div>`,
  cards: `<h3>画像なし・長いタイトル</h3>
    ${frame("記事カード", 500, 190, "気温と湿度が変わる季節に、茶葉の保存場所と道具の手入れを見直してみました", "embed-card embed-blogcard")}
    <h3>限定公開</h3>${frame("限定公開のブログ", 500, 190, "閲覧できる方のみ記事を開けます。", "embed-card embed-blogcard")}`,
};
