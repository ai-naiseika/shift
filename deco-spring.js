/* 春：桜の乱舞する水彩。画面ぜんたいを、水彩紙とにじみで作り替える。
   ステージ＝遠い山と雲・菜の花の丘・手前の野を層に分け、スクロールで少しずつずらす。満開の桜の下に野点の傘、題字は桃色のにじみの上。
   表の部品＝白い水彩紙の板。入ると、縁に置いた桜の小枝が咲く。帯とシフトは空色・菜の花・若草のにじみ、足りないマスは紅。
   にじみ（縁の濃い溜まり）は絵に焼き、舞いは transform と opacity だけで動かす（成果物の基本 2. 動き） */
(() => {
const enc = s => 'data:image/svg+xml,' + encodeURIComponent(s);
const svg = (w, h, defs, body, par) => enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${par ? ` preserveAspectRatio="${par}"` : ''}><defs>${defs}</defs>${body}</svg>`);
// 水彩：縁を紙の繊維でゆらし、少しぼかし、縁に絵の具の溜まり（少し濃い輪）を足す
const WC = (id, seed, scale) => `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="3" seed="${seed}" result="t"/>` +
  `<feDisplacementMap in="SourceGraphic" in2="t" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".9" result="b"/>` +
  `<feMorphology in="b" operator="erode" radius="1.4" result="e"/><feComposite in="b" in2="e" operator="out" result="edge"/>` +
  `<feColorMatrix in="edge" values="1 0 0 0 -.18 0 1 0 0 -.2 0 0 1 0 -.16 0 0 0 .75 0" result="ed"/><feMerge><feMergeNode in="b"/><feMergeNode in="ed"/></feMerge></filter>`;
const PINKS = ['#f9c5d3', '#f6b3c6', '#fbd6e0', '#f3a3ba', '#fde3ea'];
const INK = '#4a3540', SUB = '#6e5864', ROSE = '#b8476a', SEPIA = '#7a5a4a';
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function blossom(cx, cy, r, c, rot) {   // 5弁の花：花びらの先に切れ込み、まん中は濃く
  let d = '';
  for (let i = 0; i < 5; i++) {
    const a = (rot + i * 72 - 90) * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, f = v => v.toFixed(1);
    const tx = cx + ux * r, ty = cy + uy * r, w = r * 0.42;
    d += `M${f(cx)} ${f(cy)}Q${f(cx + ux * r * 0.5 + nx * w)} ${f(cy + uy * r * 0.5 + ny * w)} ${f(tx + nx * r * 0.22)} ${f(ty + ny * r * 0.22)}L${f(cx + ux * r * 0.86)} ${f(cy + uy * r * 0.86)}L${f(tx - nx * r * 0.22)} ${f(ty - ny * r * 0.22)}Q${f(cx + ux * r * 0.5 - nx * w)} ${f(cy + uy * r * 0.5 - ny * w)} ${f(cx)} ${f(cy)}Z`;
  }
  return `<path d="${d}" fill="${c}" fill-opacity=".85"/><circle cx="${cx}" cy="${cy}" r="${(r * 0.28).toFixed(1)}" fill="#e46f92" fill-opacity=".8"/>`;
}
// 満開の桜（右下に幹、左上へ枝と花の雲）
const TREE = (() => {
  const R = rng(7);
  let clouds = '', flowers = '';
  const blobs = [[250, 40, 58], [190, 30, 46], [140, 52, 40], [96, 40, 34], [300, 78, 42], [214, 76, 44], [60, 62, 26], [270, 12, 40]];
  for (const [x, y, r] of blobs) clouds += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r * 0.78).toFixed(0)}" fill="${PINKS[Math.floor(R() * 5)]}" fill-opacity=".72"/>`;
  for (let i = 0; i < 46; i++) {
    const [bx, by, br] = blobs[i % blobs.length], a = R() * Math.PI * 2, q = Math.sqrt(R()) * br;
    flowers += blossom(+(bx + Math.cos(a) * q).toFixed(0), +(by + Math.sin(a) * q * 0.8).toFixed(0), 5 + R() * 4, PINKS[Math.floor(R() * 5)], R() * 72);
  }
  // 花の雲が枠の外へ出て切れないよう、上と右に余白（全体を右へ10・下へ30ずらす）
  return svg(360, 210, WC('w', 3, 8) + WC('v', 5, 4),
    `<g transform="translate(10 30)"><g filter="url(#w)"><path d="M300 180Q296 130 270 104Q240 76 180 64Q140 56 100 52Q140 62 176 74Q226 88 256 112Q284 140 284 180Z" fill="#7a5a4a" fill-opacity=".9"/>` +
    `<path d="M262 98Q250 60 270 30M230 84Q200 44 150 34M200 74Q150 80 90 74" stroke="#7a5a4a" stroke-opacity=".85" stroke-width="5" fill="none" stroke-linecap="round"/>${clouds}</g>` +
    `<g filter="url(#v)">${flowers}</g></g>`);
})();
const farTree = (x, y, s) => `<path d="M${x} ${y}V${y - 16 * s}" stroke="#8a6a5a" stroke-width="${2 * s}" stroke-opacity=".7"/>` +
  `<ellipse cx="${x}" cy="${y - 22 * s}" rx="${15 * s}" ry="${11 * s}" fill="#f6b3c6" fill-opacity=".75"/><ellipse cx="${x - 8 * s}" cy="${y - 17 * s}" rx="${9 * s}" ry="${7 * s}" fill="#fbd6e0" fill-opacity=".8"/>`;

// ---- ステージの層 ----
const cloud = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 22Q0 8 16 9Q22 -2 38 3Q52 -3 58 10Q74 9 74 21Q74 28 64 28H10Q0 28 0 22Z" fill="#fff" fill-opacity=".9"/>`;
const FAR = svg(1200, 220, WC('w', 8, 14),
  `<g filter="url(#w)">${cloud(250, 18, 1.2)}${cloud(600, 30, 0.9)}${cloud(960, 14, 1.3)}` +
  `<path d="M-20 140L40 120Q70 102 100 112Q150 78 210 104Q260 90 300 108Q370 70 440 100Q500 88 560 110Q640 64 720 102Q790 86 850 108Q930 72 1010 102Q1080 88 1220 112V220H-20Z" fill="#c4cce8" fill-opacity=".75"/>` +
  `<path d="M350 86Q370 70 392 84M615 76Q640 64 668 78M905 84Q930 72 958 86" stroke="#fff" stroke-width="5" stroke-opacity=".7" fill="none" stroke-linecap="round"/>` +
  farTree(330, 118, 0.6) + farTree(700, 114, 0.7) + farTree(520, 112, 0.5) + `</g>`, 'xMinYMax slice');
const MID = svg(1200, 220, WC('w', 9, 12),
  `<g filter="url(#w)"><path d="M-20 154Q110 124 240 146Q360 120 480 148Q600 128 720 150Q840 128 960 148Q1080 132 1220 146V220H-20Z" fill="#b9dcb0" fill-opacity=".82"/>` +
  farTree(392, 146, 1) + farTree(560, 150, 0.8) + farTree(690, 148, 1.1) + farTree(250, 150, 0.7) +
  (() => { const R = rng(29); let d = ''; for (const cx of [90, 300, 470, 640, 800, 1010]) for (let i = 0; i < 9; i++) d += `<circle cx="${(cx + (R() - 0.5) * 80).toFixed(0)}" cy="${(160 + R() * 12).toFixed(0)}" r="${(2.4 + R() * 2).toFixed(1)}" fill="#f6d84a" fill-opacity=".9"/>`; return d; })() + `</g>`, 'xMinYMax slice');   // 菜の花はまとまって咲く
const NEAR = svg(1200, 220, WC('w', 10, 10), (() => {
  const R = rng(19);
  let fl = '';
  for (let i = 0; i < 34; i++) {
    const x = (i * 36.4 + R() * 18) % 1200, y = 200 + R() * 16, k = i % 3;
    fl += k === 0 ? `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="3.2" fill="#f7d54a"/>` : k === 1 ? `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="2.6" fill="#fff"/>` : `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="2.8" fill="#b9a0dc"/>`;
  }
  return `<g filter="url(#w)"><path d="M-20 192Q140 176 300 188Q460 172 620 190Q780 176 940 190Q1080 180 1220 188V230H-20Z" fill="#9ccc8f" fill-opacity=".85"/>${fl}</g>`;
})(), 'xMinYMax slice');
const NODATE = svg(130, 116, WC('w', 21, 5),   // 野点の傘と、赤い毛氈の長いす
  `<g filter="url(#w)"><path d="M64 22V108" stroke="#7a5a4a" stroke-width="3"/>` +
  `<path d="M6 44Q64 2 122 44Q108 38 93 44Q79 38 64 44Q49 38 35 44Q20 38 6 44Z" fill="#e0605a" fill-opacity=".92"/>` +
  `<path d="M64 12L35 44M64 12L93 44M64 12L6 44M64 12L122 44" stroke="#f6c0b8" stroke-width="1.2" stroke-opacity=".7"/>` +
  `<rect x="18" y="86" width="96" height="8" rx="2" fill="#d9534f"/><path d="M18 94Q22 104 30 100V94ZM114 94Q110 104 102 100V94Z" fill="#c94440"/>` +
  `<path d="M26 94V112M106 94V112" stroke="#8a6a5a" stroke-width="3"/></g><circle cx="64" cy="10" r="3" fill="#7a5a4a"/>`);
const BIRD = svg(60, 44, WC('w', 13, 3),   // めじろ（うぐいす色に白い目のふち）
  `<g filter="url(#w)"><path d="M8 26Q14 12 30 12Q44 12 48 22Q52 30 44 34Q32 40 18 36Q10 34 8 26Z" fill="#9bb84a"/>` +
  `<path d="M20 30Q30 40 44 32Q34 36 22 34Z" fill="#e9efc4"/><path d="M8 24L0 20L6 28Z" fill="#6d8a2e"/>` +
  `<path d="M30 22Q38 18 44 24Q36 26 30 22Z" fill="#7f9c37"/><path d="M48 21L56 22L48 25Z" fill="#5a4a3a"/></g>` +
  `<circle cx="42" cy="19" r="3.6" fill="#fff"/><circle cx="42.4" cy="19" r="1.8" fill="#2a2420"/>`);
const BUTTERFLY = svg(40, 30, WC('w', 17, 3),
  `<g filter="url(#w)"><path d="M20 15Q8 0 3 8Q0 16 18 17Z" fill="#f8de6a"/><path d="M20 15Q32 0 37 8Q40 16 22 17Z" fill="#f8de6a"/>` +
  `<path d="M19 17Q8 28 6 22Q6 17 19 17Z" fill="#f5cf4a"/><path d="M21 17Q32 28 34 22Q34 17 21 17Z" fill="#f5cf4a"/></g>` +
  `<path d="M20 9V23" stroke="#5a4a3a" stroke-width="1.8" stroke-linecap="round"/>`);
const PETALS = ['#fbd6e0', '#f9c5d3', '#f6b3c6', '#fde3ea'].map(c => svg(20, 20,
  `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff5f8"/><stop offset="1" stop-color="${c}"/></linearGradient>`,
  `<path d="M10 19Q2.6 12 4.6 6Q6.6 1 10 4.4Q13.4 1 15.4 6Q17.4 12 10 19Z" fill="url(#g)" stroke="#f0a2b8" stroke-opacity=".5" stroke-width=".6"/><path d="M10 6V15" stroke="#f2a7bc" stroke-opacity=".5" stroke-width=".6"/>`));
const FLOWERS = PINKS.map(c => svg(24, 24, '', blossom(12, 12, 10.5, c, 0)));
// 題字の下の桃色のにじみ・板の縁に置く桜の小枝・帯の水彩のむら
const BLOB = svg(320, 80, WC('w', 23, 10), `<g filter="url(#w)"><path d="M14 42Q10 16 52 14Q150 6 270 12Q310 16 308 40Q306 66 262 68Q150 74 50 68Q14 66 14 42Z" fill="#f9c5d3" fill-opacity=".8"/>` +
  `<ellipse cx="90" cy="34" rx="60" ry="16" fill="#fde3ea" fill-opacity=".7"/><ellipse cx="250" cy="50" rx="44" ry="12" fill="#f6b3c6" fill-opacity=".45"/></g>`, 'none');
const SPRIG = svg(84, 40, WC('w', 25, 3), `<g filter="url(#w)"><path d="M4 34Q30 26 50 22Q66 18 80 8" stroke="#7a5a4a" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
  `<path d="M40 24Q44 14 52 12" stroke="#7a5a4a" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M60 18Q58 10 64 6Q66 12 60 18Z" fill="#9bc47a"/></g>` +
  blossom(30, 24, 9, '#f9c5d3', 10) + blossom(52, 12, 8, '#f6b3c6', 40) + blossom(74, 14, 6.5, '#fbd6e0', 20) + `<ellipse cx="14" cy="30" rx="3" ry="4" fill="#f3a3ba" transform="rotate(-30 14 30)"/>`);
const WASHB = svg(200, 40, '<filter id="f" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>',
  `<g filter="url(#f)"><ellipse cx="44" cy="13" rx="30" ry="7" fill="#fff" opacity=".3"/><ellipse cx="128" cy="27" rx="36" ry="8" fill="#fff" opacity=".24"/><ellipse cx="182" cy="12" rx="14" ry="5" fill="#fff" opacity=".28"/>` +
  `<rect x="2" y="2" width="196" height="36" rx="12" fill="none" stroke="#5a2a3a" stroke-opacity=".14" stroke-width="2.4"/></g>`, 'none');
const PAPER = svg(200, 200, '<filter id="p"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="12" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .6 0 0 0 0 .45 0 0 0 0 .5 .18 0 0 0 -.06"/></filter>', '<rect width="200" height="200" filter="url(#p)"/>');

// ---- マスコット（桜色の時計の子）：体・目・口を別の絵に ----
const MASCOT = {
  body: svg(100, 104, WC('w', 11, 5),
    `<g filter="url(#w)"><rect x="39" y="80" width="8" height="16" rx="4" fill="#ef9db4"/><rect x="53" y="80" width="8" height="16" rx="4" fill="#ef9db4"/>` +
    `<circle cx="24" cy="34" r="8.5" fill="#f7c75d" fill-opacity=".9"/><circle cx="76" cy="34" r="8.5" fill="#f7c75d" fill-opacity=".9"/>` +
    `<circle cx="50" cy="58" r="30" fill="#f6a7bd" fill-opacity=".92"/><circle cx="50" cy="60" r="21" fill="#fff7f2"/></g>` +
    `<ellipse cx="37.5" cy="65" rx="3.6" ry="2.2" fill="#f48aa7" fill-opacity=".7"/><ellipse cx="62.5" cy="65" rx="3.6" ry="2.2" fill="#f48aa7" fill-opacity=".7"/>` +
    `<g filter="url(#w)">${blossom(60, 26, 11, '#fbd6e0', 10)}</g>`),
  eyes: svg(100, 104, '', `<ellipse cx="43" cy="56" rx="2.8" ry="3.6" fill="#5a3b46"/><ellipse cx="57" cy="56" rx="2.8" ry="3.6" fill="#5a3b46"/><circle cx="44" cy="54.6" r="1" fill="#fff"/><circle cx="58" cy="54.6" r="1" fill="#fff"/>`),
  happy: svg(100, 104, '', `<path d="M44 65Q50 71 56 65" stroke="#5a3b46" stroke-width="2.2" fill="none" stroke-linecap="round"/>`),
  worried: svg(100, 104, '', `<path d="M45 68.5Q50 64 55 68.5" stroke="#5a3b46" stroke-width="2.1" fill="none" stroke-linecap="round"/>` +
    `<path d="M37.5 49.5L44.5 47M62.5 49.5L55.5 47" stroke="#5a3b46" stroke-width="1.6" stroke-linecap="round"/><path d="M72 41Q76.5 47 72 50.5Q67.5 47 72 41Z" fill="#bfe3f7" stroke="#8cc4e6" stroke-width=".8"/>`)
};

// ---- 見出しの絵（にじみの色と、細いセピアの線）----
const wci = (blobs, lines) => svg(28, 28, WC('w', 31, 2), `<g filter="url(#w)">${blobs}</g><g fill="none" stroke="${SEPIA}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${lines}</g>`);
const ICON = {
  cal: wci('<rect x="4" y="7" width="20" height="17" rx="3" fill="#f6b3c6" fill-opacity=".75"/>', '<path d="M5 8.5H23V23H5ZM5 12.5H23M10 5V10M18 5V10"/>'),
  time: wci('<circle cx="14" cy="14.5" r="10" fill="#f7d56b" fill-opacity=".8"/>', '<circle cx="14" cy="14.5" r="9"/><path d="M14 9V14.5L17.5 16.5"/>'),
  grid: wci('<rect x="4" y="5" width="20" height="18" rx="3" fill="#b9dd9e" fill-opacity=".8"/>', '<path d="M5 6H23V22H5ZM5 11.3H23M5 16.6H23M11 6V22M17 6V22"/>'),
  bell: wci('<path d="M7 20Q8 17 8 12Q8 6 14 6Q20 6 20 12Q20 17 21 20Z" fill="#f7d56b" fill-opacity=".85"/>', '<path d="M7 20Q8 17 8 12Q8 6 14 6Q20 6 20 12Q20 17 21 20ZM12 22.5Q14 24.5 16 22.5"/>'),
  chart: wci('<rect x="5" y="14" width="5" height="10" rx="2" fill="#a9d3f0"/><rect x="11.5" y="7" width="5" height="17" rx="2" fill="#f6b3c6"/><rect x="18" y="11" width="5" height="13" rx="2" fill="#b9dd9e"/>', '<path d="M3 24.5H25"/>'),
  people: wci('<circle cx="10" cy="9" r="4" fill="#f6b3c6"/><circle cx="18.5" cy="10" r="3.4" fill="#a9d3f0"/><path d="M3.5 23Q3.5 15 10 15Q16.5 15 16.5 23Z" fill="#f6b3c6" fill-opacity=".7"/>', '<path d="M3.5 23Q3.5 15 10 15Q16.5 15 16.5 23M16 16Q23.5 15 23.5 23"/>'),
  link: wci('<ellipse cx="14" cy="14" rx="10" ry="8" fill="#b9a0dc" fill-opacity=".45"/>', '<path d="M12 16L16 12M10.5 13.5L7.5 16.5Q5 19 7.5 21.5Q10 24 12.5 21.5L15.5 18.5M17.5 14.5L20.5 11.5Q23 9 20.5 6.5Q18 4 15.5 6.5L12.5 9.5"/>')
};
const icoCss = Object.entries(ICON).map(([k, v]) => `.th-spring h2[data-ico=${k}]::before{background-image:url("${v}")}`).join('\n');

DECO.add('spring', {
  mascot: MASCOT,
  css: `
body.th-spring{background:#fffaf6;color:${INK};--ink:${INK};--sub:${SUB};--line:#f3dfe5;--accent:${ROSE};--short:#c23a55;--ok:#3f7a3a;--warn:#a8452a;--over:#cde6f6}
.th-spring .deco-sky{background:url("${PAPER}") 0 0/200px 200px,radial-gradient(ellipse 50% 40% at 4% 6%,rgba(249,197,211,.45),transparent 70%),radial-gradient(ellipse 45% 40% at 98% 96%,rgba(185,220,176,.45),transparent 70%),radial-gradient(ellipse 40% 35% at 96% 12%,rgba(207,232,246,.5),transparent 70%)}
.th-spring [data-ri="0"]{--rc:#a9d3f0}.th-spring [data-ri="1"]{--rc:#f7d56b}.th-spring [data-ri="2"]{--rc:#b9dd9e}.th-spring [data-ri="-1"]{--rc:#d9d0d4}
/* ステージ */
body.th-spring .stage{height:224px;background:url("${PAPER}") 0 0/200px 200px,linear-gradient(180deg,#d4eaf7 0%,#eef1f8 45%,#fbeef2 75%);border-radius:22px;box-shadow:0 0 0 1px #f3d3dc,0 10px 26px rgba(220,150,170,.2)}
.th-spring .p-layer{left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:left bottom;will-change:transform}
.th-spring .stage h1{color:#8a3b55;padding:6px 22px 8px 16px;margin:2px 0 0;background:url("${BLOB}") center/100% 100% no-repeat;letter-spacing:.06em;display:flex;align-items:center;animation:p-bloom 1s cubic-bezier(.2,.8,.3,1.2) both}
.th-spring .stage h1 small{color:#a8476a}
.th-spring .stage h1::after{content:"";flex:none;width:22px;height:22px;margin-left:8px;background:url("${FLOWERS[1]}") center/contain no-repeat}
@media (min-width:641px){.th-spring .stage h1{font-size:25px}}
@keyframes p-bloom{0%{opacity:0;transform:scale(.85)}100%{opacity:1;transform:none}}
.th-spring .p-nodate{left:35%;bottom:8px;width:118px}
.th-spring .p-tree{right:0;bottom:0;width:330px}
.th-spring .p-bird{position:absolute;left:35.2%;top:33.8%;width:15.8%}
.th-spring .p-bird.fly{animation:p-fly 2.6s ease-in-out}
@keyframes p-fly{0%{transform:none}35%{transform:translate(-90px,-34px) rotate(-8deg)}65%{transform:translate(-40px,-50px) rotate(6deg)}100%{transform:none}}
.th-spring .p-fly{left:0;top:0;width:30px;animation:p-loop 16s ease-in-out infinite}
.th-spring .p-fly.b{width:24px;animation-duration:21s;animation-delay:-8s}
.th-spring .p-fly img{animation:p-flap .22s ease-in-out infinite alternate}
@keyframes p-flap{to{transform:scaleX(.35)}}
@keyframes p-loop{0%{transform:translate(30vw,90px)}20%{transform:translate(42vw,40px)}40%{transform:translate(52vw,84px)}60%{transform:translate(38vw,64px)}80%{transform:translate(28vw,30px)}100%{transform:translate(30vw,90px)}}
.th-spring .p-dance{left:0;top:0;width:13px;animation:p-dance var(--d) linear var(--dl) infinite}
.th-spring .p-dance img{animation:p-tw var(--t) ease-in-out infinite alternate}
@keyframes p-dance{0%{transform:translate(105vw,var(--y0))}50%{transform:translate(50vw,var(--y1))}100%{transform:translate(-40px,var(--y2))}}
@keyframes p-tw{from{transform:rotate(0) scaleX(1)}to{transform:rotate(240deg) scaleX(.3)}}
.th-spring .w-mascot{right:60px;bottom:2px;width:100px}
.th-spring .deco-mascot .m-happy,.th-spring .deco-mascot .m-worried{transition:opacity .4s}
.th-spring .deco-side.l{left:0;width:220px;bottom:auto;top:0;transform:scaleX(-1)}
.th-spring .deco-side.r{right:0;width:260px}
.th-spring .deco-sw{background:rgba(255,255,255,.86);padding:4px 6px;border-radius:999px;box-shadow:0 0 0 1px #f3d3dc,0 4px 12px rgba(220,150,170,.18)}
.th-spring .deco-sw .lab{color:#8a3b55;margin-left:4px}
.th-spring .deco-sw button{background:#fff;border:1.5px solid #f3c6d3;color:${INK}}
.th-spring .deco-sw button[aria-pressed=true]{background:${ROSE};border-color:${ROSE};color:#fff;box-shadow:0 0 0 3px rgba(246,179,198,.55)}
.th-spring .deco-say{background:#fff;color:${INK};border:1.5px solid #f3c6d3;box-shadow:0 0 0 4px rgba(253,227,234,.7),0 6px 14px rgba(220,150,170,.2);border-radius:16px;right:150px;top:14px}
.th-spring .deco-say::after{border-left-color:#f3c6d3}
/* 画面の切りかえ */
.th-spring .viewsw{background:rgba(253,227,234,.6);padding:4px;border-radius:999px;max-width:460px}
.th-spring .viewsw button{border:0;background:transparent;color:#7a3a52;border-radius:999px}
.th-spring .viewsw button[aria-pressed=true]{background:${ROSE};color:#fff;box-shadow:0 4px 12px rgba(184,71,106,.35)}
/* 板（カード）：白い水彩紙。左上にうすいにじみ、入ると縁の桜の小枝が咲く */
.th-spring main>section.card{background:radial-gradient(ellipse 340px 90px at 0% 0%,var(--nw),transparent 70%),#fffefc;border:0;border-radius:20px;box-shadow:0 0 0 1px #f6dde4,0 8px 22px rgba(220,150,170,.14);position:relative;margin-top:22px;--nw:rgba(249,197,211,.32)}
.th-spring main>section.card::after{content:"";position:absolute;right:34px;top:-24px;width:84px;height:40px;background:url("${SPRIG}") center/contain no-repeat;pointer-events:none;opacity:0;transform:scale(.3) rotate(-18deg);transform-origin:12% 85%}
.th-spring main>section.card.lit::after{animation:p-sprig 1.1s cubic-bezier(.2,.8,.3,1.25) forwards}
@keyframes p-sprig{to{opacity:1;transform:none}}
.th-spring main>section.card:has(h2[data-ico=cal]){--nw:rgba(169,211,240,.35)}
.th-spring main>section.card:has(h2[data-ico=time]){--nw:rgba(249,197,211,.38)}
.th-spring main>section.card:has(h2[data-ico=grid]){--nw:rgba(185,221,158,.4)}
.th-spring main>section.card:has(h2[data-ico=bell]){--nw:rgba(247,213,107,.35)}
.th-spring main>section.card:has(h2[data-ico=chart]){--nw:rgba(185,160,220,.3)}
.th-spring main>section.card:has(h2[data-ico=people]){--nw:rgba(169,211,240,.35)}
.th-spring main>section.card:has(h2[data-ico=link]){--nw:rgba(247,213,107,.35)}
.th-spring h2{color:#8a3b55;letter-spacing:.03em}
.th-spring h2[data-ico]{display:flex;align-items:center;gap:8px}
.th-spring h2[data-ico]::before{content:"";flex:none;width:28px;height:28px;background:center/contain no-repeat}
${icoCss}
.th-spring main>p.band{background:#fff6e0;border:1px solid #f3dca0;border-radius:16px;color:#5a4a30}
.th-spring main>p.band b{color:${ROSE}}
.th-spring .legend,.th-spring .bar label,.th-spring .mytotal{color:${SUB}}
.th-spring footer{color:${SUB}}
.th-spring footer a{color:#2f6a9a}
/* ボタン・入力 */
.th-spring :where(button:not(.deco-mascot):not(.dh)){background:#fff;border:1.5px solid #f3c6d3;color:${INK};border-radius:14px;box-shadow:0 2px 6px rgba(220,150,170,.16);transition:background-color .15s,border-color .15s,transform .1s}
.th-spring :where(button:not(.deco-mascot):not(.dh)):hover{background:#fff1f5;border-color:#e9a3b8}
.th-spring :where(button:not(.deco-mascot):not(.dh)):active{transform:translateY(1px);background:#fbd6e0}
.th-spring .daytabs button[aria-pressed=true]{background:${ROSE};border-color:${ROSE};color:#fff;box-shadow:0 0 0 3px rgba(246,179,198,.5)}
.th-spring input,.th-spring select,.th-spring #budget{background:#fff;border:1.5px solid #f3c6d3;color:${INK};border-radius:12px}
.th-spring input:focus,.th-spring select:focus{outline:none;border-color:#e46f92;box-shadow:0 0 0 3px rgba(228,111,146,.2)}
.th-spring .week{color:${INK}}
.th-spring .sums .big{color:#8a3b55;font-variant-numeric:tabular-nums}
.th-spring #budgetDiff.in{color:#3f7a3a}
.th-spring #budgetDiff.over{color:#a8452a}
/* 月のカレンダー */
.th-spring .cal .wd{color:${SUB}}.th-spring .cal .wd.sat{color:#2f6a9a}.th-spring .cal .wd.sun{color:#c23a55}
.th-spring .cal-day{background:#fff;border:1px solid #f3d3dc;border-radius:14px;color:${INK}}
.th-spring .cal-day:hover{border-color:#e46f92;box-shadow:0 4px 12px rgba(228,111,146,.2)}
.th-spring .cal-day .cn{color:${SUB}}
.th-spring .cal-day .cn b{color:#c23a55}
.th-spring .cal-day .strip{height:7px;border-radius:999px}
.th-spring .cal-day .strip i{background:#a8d89a}
.th-spring .cal-day .strip i.short{background:#c23a55}
.th-spring .cal-day .strip i.none{background:#f1e7eb}
.th-spring .cal-day.today{border:2px solid #e46f92;box-shadow:0 0 0 3px rgba(246,179,198,.4)}
.th-spring .cal-day.today .dn::after{color:${ROSE}}
.th-spring .cal-day.sel{outline:2px solid ${ROSE};outline-offset:1px}
.th-spring .cal-day.blank .cn{color:${SUB}}
/* 時間帯の表 */
.th-spring .tl-name{background:#fffefc;color:${INK}}
.th-spring .tl-name small{color:${SUB}}
.th-spring .tl-row{border-bottom-color:#f6e3e8}
.th-spring .tl-row:not(.tl-head):not(.tl-count) .tl-track{background:repeating-linear-gradient(90deg,transparent 0,transparent calc(var(--col) - 1px),rgba(220,150,170,.18) calc(var(--col) - 1px),rgba(220,150,170,.18) var(--col))}
.th-spring .tl-track.offwish{background-color:rgba(220,150,170,.06)}
.th-spring .tl-hour{color:${SUB};border-left-color:#f6e3e8}
.th-spring .tl-bar,.th-spring .shift{background:url("${WASHB}") 0 0/100% 100% no-repeat,var(--rc) !important;color:#3b2a33;border:0;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--rc) 70%,#6a3a4a),0 2px 6px color-mix(in srgb,var(--rc) 55%,transparent)}
.th-spring .tl-bar{border-radius:14px 18px 12px 16px;padding:1px 14px 1px 11px;line-height:1.22}
.th-spring .shift{border-radius:12px 16px 10px 14px}
.th-spring .tl-bar .grip{background:rgba(255,255,255,.4);border-radius:0 16px 14px 0}
.th-spring .tl-bar.warn,.th-spring .shift.warn{box-shadow:0 0 0 2.5px #f0a24a,0 2px 6px rgba(240,162,74,.4)}
.th-spring .hc{background:#dff0d3;color:#2a4422;border-left:2px solid #fffefc;position:relative}
.th-spring .hc small{color:#3d5a34}
.th-spring .hc.short{background:#c23a55;color:#fff}
.th-spring .hc.short small{color:#ffe1e8}
.th-spring .hc.short::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;box-shadow:0 0 12px 2px rgba(228,111,146,.85),inset 0 0 0 2px rgba(255,255,255,.55);opacity:0;animation:p-pulse 2.4s ease-in-out infinite;pointer-events:none}
@keyframes p-pulse{50%{opacity:1}}
.th-spring .hc.over{background:#d6ebf8;color:#1f4060}
.th-spring .hc.over small{color:#33587a}
.th-spring .hc.none{background:#f4eff1;color:#9a8f95}
.th-spring .hc.none small{color:#9a8f95}
.th-spring .tl-total .hc{background:#fbf1f4;color:${INK}}
.th-spring .card.flash{animation:p-flash 1.4s ease-out}
@keyframes p-flash{0%{box-shadow:0 0 0 4px rgba(228,111,146,.6),0 0 24px rgba(246,179,198,.8)}100%{box-shadow:0 0 0 1px #f6dde4,0 8px 22px rgba(220,150,170,.14)}}
/* 週の表・型 */
.th-spring .pattern{background:#fff5f8;border:1.5px solid #e9a3b8;border-radius:14px;color:${INK};box-shadow:0 3px 8px rgba(220,150,170,.18)}
.th-spring .grid thead th{background:#fdeef2;color:#7a3a52}
.th-spring .grid thead th button.dh{color:#7a3a52}
.th-spring .grid th.who{background:#fffefc;color:${INK}}
.th-spring .grid th.who small{color:${SUB}}
.th-spring .grid th,.th-spring .grid td{border-color:#f6e3e8}
.th-spring .cell{background:#fffefc}
.th-spring .cell.offwish{background:repeating-linear-gradient(45deg,#fdf6f8,#fdf6f8 6px,#f9ecf0 6px,#f9ecf0 12px)}
.th-spring .cell.offwish::before{color:${SUB}}
.th-spring .cell.closed{background:#f3eef0}
.th-spring .cell.over{outline-color:#e46f92;box-shadow:inset 0 0 18px rgba(246,179,198,.45)}
.th-spring .grid tfoot td{color:${SUB}}
.th-spring .ghost{box-shadow:0 10px 24px rgba(220,150,170,.45)}
.th-spring .cov th{color:${SUB}}
.th-spring .cov td{border-color:#fffefc}
.th-spring .cov td.ok{background:#d4ecc8}
.th-spring .cov td.short{background:#c23a55}
.th-spring .cov td.over{background:#cde6f6}
.th-spring .cov td.closed{background:#f1ecee}
.th-spring #alerts li{color:#a8452a}
.th-spring .none{color:#3f7a3a}
.th-spring .person{background:#fff;border:1px solid #f3d3dc;border-radius:14px}
.th-spring #compare th,.th-spring #compare td{border-bottom-color:#f6e3e8}
.th-spring #editor{background:#fffefc;border-top:3px solid #f6b3c6;border-radius:20px 20px 0 0;box-shadow:0 -8px 24px rgba(220,150,170,.28)}
/* スタッフの画面 */
.th-spring .myday{background:radial-gradient(ellipse 260px 70px at 0% 0%,rgba(249,197,211,.28),transparent 70%),#fff;border:1px solid #f3d3dc;border-radius:16px}
.th-spring .myday .mytime{color:#8a3b55;font-variant-numeric:tabular-nums}
.th-spring .myday .role{background:var(--rc) !important;color:#3b2a33;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--rc) 70%,#6a3a4a)}
.th-spring .myday .todo li{border-top-color:#f6e3e8}
.th-spring .myday .todo li b{color:${ROSE}}
.th-spring .myday.off{background:#fbf3f5;color:${SUB}}
.th-spring .myday .with{color:${SUB}}
@media (prefers-reduced-motion:reduce){.th-spring main>section.card::after{opacity:1;transform:none;animation:none}.th-spring .hc.short::after{animation:none;opacity:1}.th-spring .stage h1{animation:none}}
@media (max-width:900px){.th-spring .p-tree{width:270px}.th-spring .p-nodate{left:auto;right:300px;width:100px}}
@media (min-width:641px) and (max-height:520px){body.th-spring .stage{height:170px}.th-spring .p-tree{width:250px}.th-spring .w-mascot{width:84px}.th-spring .p-nodate{width:90px}}
@media (max-width:640px){
  body.th-spring .stage{height:184px}
  .th-spring .p-tree{width:214px}
  .th-spring .p-nodate,.th-spring .p-fly.b{display:none}
  .th-spring .w-mascot{right:8px;width:80px}
  .th-spring .deco-say{right:96px;top:10px}
  .th-spring main>section.card::after{right:18px;width:70px;height:34px;top:-21px}
}
`,
  build(K) {
    const img = src => { const e = document.createElement('img'); e.src = src; e.alt = ''; return e; };
    const s = K.scene;
    K.mk('div', 'deco-sky', K.back);
    const far = K.pic(FAR, 'p-layer', s);
    const mid = K.pic(MID, 'p-layer', s);
    K.pic(NEAR, 'p-layer', s);
    const nodate = K.mk('div', 'p-nodate tap enter', s);
    K.pic(NODATE, '', nodate);
    const tree = K.mk('div', 'p-tree tap', s);
    K.pic(TREE, '', tree);
    const bird = K.mk('div', 'p-bird tap', tree);   // 木の中に置いて、枝の上に止まらせる（木の大きさが変わっても枝からずれない）
    K.pic(BIRD, '', bird);
    for (const c of ['', 'b']) { const f = K.mk('div', 'p-fly ' + c, s); K.pic(BUTTERFLY, '', f); }
    // ステージの中を、右から左へ風に舞う花びら
    if (!K.calm()) for (let i = 0; i < (K.phone() ? 7 : 14); i++) {
      const p = K.mk('div', 'p-dance', s);
      const d = K.rnd(7, 13);
      p.style.cssText = `--d:${d.toFixed(1)}s;--dl:${(-K.rnd(0, d)).toFixed(1)}s;--t:${K.rnd(0.8, 1.6).toFixed(2)}s;--y0:${K.rnd(0, 60).toFixed(0)}px;--y1:${K.rnd(20, 110).toFixed(0)}px;--y2:${K.rnd(50, 150).toFixed(0)}px;width:${K.rnd(10, 15).toFixed(0)}px`;
      p.appendChild(img(PETALS[i % 4]));
    }
    K.pic(TREE, 'deco-side l', K.back);
    K.pic(TREE, 'deco-side r', K.back);
    K.fallers({n: 34, make: i => img(PETALS[i % 4]), dur: [14, 24], dx: [-200, -40], amp: [14, 34], r: [60, 200], sw: [1.6, 3.2], size: [10, 17]});
    K.depth([[far, 0.3], [mid, 0.15]]);
    K.lightCards();   // 板が初めて画面に入った時に、縁の桜の小枝が咲く

    const at = (el, fx, fy) => { const r = el.getBoundingClientRect(); return [r.left + r.width * (fx ?? 0.5), r.top + r.height * (fy ?? 0.3)]; };
    const pet = i => img(PETALS[i % 4]), flw = i => img(FLOWERS[i % FLOWERS.length]);
    const burst = (kind, x, y) => {
      if (kind === 'big') {
        K.spray(x, y, {n: 14, make: pet, dist: 100, size: 16, dur: 1300, gravity: 30, spin: 540});
        K.spray(x, y, {n: 5, make: flw, dist: 50, size: 18, dur: 1000, spin: 180});
      } else if (kind === 'puff') K.spray(x, y, {n: 8, make: pet, dist: 30, size: 13, dur: 1300, gravity: 70, spin: 300, end: 0.8});
      else K.spray(x, y, {n: 6, make: pet, dist: 46, size: 13, dur: 900, gravity: 16, spin: 360});
    };
    const gust = n => K.spray(-20, innerHeight * K.rnd(0.2, 0.6), {n, make: pet, dist: innerWidth * 0.9, size: 15, dur: 2600, gravity: 120, spin: 720, spread: 0.7, angle: 0, end: 0.8, easing: 'cubic-bezier(.3,.6,.5,1)'});
    const flyBird = () => { bird.classList.remove('fly'); void bird.offsetWidth; bird.classList.add('fly'); };
    bird.onclick = e => { e.stopPropagation(); flyBird(); burst('small', ...at(bird)); };
    tree.onclick = e => burst('big', e.clientX, e.clientY);
    nodate.onclick = () => { K.react(nodate, 'r-wiggle'); burst('small', ...at(nodate, 0.5, 0.2)); };
    return {
      burst,
      poke: () => burst('small', ...at(tree, 0.6, 0.25)),
      view: () => gust(12),
      cheer(level) {
        flyBird();
        K.spray(...at(tree, 0.55, 0.25), {n: 18, make: pet, dist: 140, size: 16, dur: 1700, gravity: 60, spin: 600});
        if (level > 1) { gust(26); setTimeout(() => gust(20), 500); }
      }
    };
  }
});
})();
