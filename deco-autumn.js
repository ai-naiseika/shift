/* 秋：影絵の水墨画。画面ぜんたいを、和紙と墨で作り替える。
   ステージ＝遠い山・塔のある中の山・手前の影絵の丘を層に分け、スクロールで少しずつずらす。題字は墨の一筆に白抜き、朱の落款。
   表の部品＝和紙の板を筆の枠で囲む。見出しは、板が入った時に色の一筆が引かれる。帯とシフトは藍・黄土・松葉の墨のかすれ、足りないマスは朱。
   にじみ・かすれは絵に焼き、揺れ・舞いは transform と opacity だけで動かす（成果物の基本 2. 動き） */
(() => {
const enc = s => 'data:image/svg+xml,' + encodeURIComponent(s);
const INK = '#1c1916', SHU = '#b83a26', PAPER = '#f4eee2', SHEET = '#fffdf8', SUB = '#5a5148';
const svg = (w, h, defs, body, par) => enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${par ? ` preserveAspectRatio="${par}"` : ''}><defs>${defs}</defs>${body}</svg>`);
// 影絵の縁を、紙を切ったように少しだけ揺らす
const CUT = '<filter id="cut" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="3" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="2.2" xChannelSelector="R" yChannelSelector="G"/></filter>';
// 筆の線：にじみの縁（大きめの揺れ）
const BRUSHF = (id, f, sc) => `<filter id="${id}" x="-8%" y="-30%" width="116%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="3" seed="8" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="${sc}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
// もみじ（いろはもみじ）：葉先のとがった7つの葉片を、付け根から扇に開く。下の2つは短く
function maple(cx, cy, R, rot, fill) {
  const f = v => v.toFixed(1);
  let d = '';
  for (const [a0, l] of [[0, 1], [-38, 0.92], [38, 0.92], [-76, 0.74], [76, 0.74], [-114, 0.46], [114, 0.46]]) {
    const a = (rot - 90 + a0) * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const L = R * l, w = R * 0.2, mx = cx + ux * L * 0.42, my = cy + uy * L * 0.42;
    d += `M${f(cx)} ${f(cy)}Q${f(mx + nx * w)} ${f(my + ny * w)} ${f(cx + ux * L)} ${f(cy + uy * L)}Q${f(mx - nx * w)} ${f(my - ny * w)} ${f(cx)} ${f(cy)}Z`;
  }
  const sa = (rot + 90) * Math.PI / 180;
  return `<path d="${d}" fill="${fill}"/><path d="M${cx} ${cy}L${f(cx + Math.cos(sa) * R * 0.85)} ${f(cy + Math.sin(sa) * R * 0.85)}" stroke="${fill}" stroke-width="${f(R * 0.1)}" stroke-linecap="round"/>`;
}
// すすきの穂：軸に沿って、外へ細い毛を出す
function plume(x0, y0, x1, y1, n, len) {
  let d = `M${x0} ${y0}L${x1} ${y1}`;
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1), x = x0 + dx * t, y = y0 + dy * t, l = len * Math.sin(Math.PI * t) + 1.2;
    for (const s of [-1, 1]) d += `M${x.toFixed(1)} ${y.toFixed(1)}l${((-uy * s + ux * 0.9) * l).toFixed(1)} ${((ux * s + uy * 0.9) * l).toFixed(1)}`;
  }
  return `<path d="${d}" stroke="${INK}" stroke-width="1.1" stroke-linecap="round" fill="none"/>`;
}

// ---- マスコット（影絵の時計の子）：体・目（紙の色に切り抜いた穴）・口 ----
const MASCOT = {
  body: svg(100, 104, CUT, `<g filter="url(#cut)" fill="${INK}">` +
    `<rect x="39" y="80" width="7" height="17" rx="3"/><rect x="54" y="80" width="7" height="17" rx="3"/>` +
    `<circle cx="24" cy="34" r="9"/><circle cx="76" cy="34" r="9"/><circle cx="50" cy="58" r="30"/></g>` +
    `<ellipse cx="34" cy="64" rx="3.6" ry="2.2" fill="${SHU}"/><ellipse cx="66" cy="64" rx="3.6" ry="2.2" fill="${SHU}"/>` +
    `<path d="M50 31v4M50 81v-3M23 58h3M77 58h-3" stroke="${PAPER}" stroke-width="1.6" opacity=".6"/>` +
    maple(58, 24, 12, 18, SHU)),
  eyes: svg(100, 104, '', `<ellipse cx="42" cy="55" rx="3" ry="4.4" fill="${PAPER}"/><ellipse cx="58" cy="55" rx="3" ry="4.4" fill="${PAPER}"/>`),
  happy: svg(100, 104, '', `<path d="M43 66Q50 72 57 66" stroke="${PAPER}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`),
  worried: svg(100, 104, '', `<path d="M44.5 69Q50 64.5 55.5 69" stroke="${PAPER}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
    `<path d="M36 48.5L44 45.5M64 48.5L56 45.5" stroke="${PAPER}" stroke-width="1.9" stroke-linecap="round"/><path d="M71 39Q75.5 45 71 48.5Q66.5 45 71 39Z" fill="${PAPER}"/>`)
};

// ---- ステージの層 ----
const INKF = `<filter id="ink" x="-5%" y="-30%" width="110%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".012 .06" numOctaves="3" seed="5" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="16" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.6"/></filter>`;
const grad = (id, o) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${INK}" stop-opacity="${o}"/><stop offset=".75" stop-color="${INK}" stop-opacity="${(o * 0.25).toFixed(2)}"/><stop offset="1" stop-color="${INK}" stop-opacity="0"/></linearGradient>`;
const FAR = svg(1200, 220, INKF + grad('m1', 0.2),
  `<g filter="url(#ink)"><path d="M0 120Q60 92 120 108Q180 74 250 100Q320 66 400 96Q460 82 520 104Q600 70 680 106Q760 90 840 110Q920 76 1000 104Q1080 84 1200 100V220H0Z" fill="url(#m1)"/>` +
  `<path d="M60 128Q200 118 340 126M700 120Q840 112 980 122" stroke="${INK}" stroke-opacity=".12" stroke-width="4" fill="none" stroke-linecap="round"/></g>`, 'xMinYMax slice');
const PAGODA = (() => {
  let p = '', y = 96;
  for (let i = 0; i < 5; i++) {
    const w = 25 - i * 3.2, h = 8.4 - i * 0.5;
    p += `<rect x="${(560 - w + 7).toFixed(1)}" y="${(y - h).toFixed(1)}" width="${(2 * w - 14).toFixed(1)}" height="${h.toFixed(1)}"/>`;
    y -= h;
    p += `<path d="M${(560 - w - 3).toFixed(1)} ${(y + 1.5).toFixed(1)}Q560 ${(y - 4).toFixed(1)} ${(560 + w + 3).toFixed(1)} ${(y + 1.5).toFixed(1)}L${(560 + w - 4).toFixed(1)} ${(y - 2.5).toFixed(1)}H${(560 - w + 4).toFixed(1)}Z"/>`;
    y -= 2.5;
  }
  return p + `<rect x="559" y="${(y - 18).toFixed(1)}" width="2" height="18"/>` + [4, 8, 12].map(k => `<rect x="557" y="${(y - k).toFixed(1)}" width="6" height="1.4"/>`).join('');
})();
const MID = svg(1200, 220, INKF + CUT + grad('m2', 0.4),
  `<g filter="url(#ink)"><path d="M0 140Q80 114 150 130Q230 102 300 128Q380 110 440 132Q520 92 600 118Q690 104 760 130Q840 108 930 128Q1020 110 1100 130Q1160 118 1200 124V220H0Z" fill="url(#m2)"/></g>` +
  `<g filter="url(#cut)" fill="${INK}" opacity=".52">${PAGODA}</g>`, 'xMinYMax slice');
const NEAR = svg(1200, 220, CUT, `<g filter="url(#cut)" fill="${INK}"><path d="M0 204Q90 194 190 200Q300 190 420 198Q520 192 640 200Q760 190 880 198Q1000 192 1100 198Q1160 194 1200 196V220H0Z"/>` +
  Array.from({length: 40}, (_, i) => { const x = 12 + i * 30.3 + (i % 3) * 5, y = 199 - (i % 2) * 2; return `<path d="M${x.toFixed(0)} ${y}q-3 -9 -6 -11q4 3 6 8q1 -7 5 -12q-2 7 -2 13z"/>`; }).join('') + `</g>`, 'xMinYMax slice');
const SUSUKI = svg(100, 130, CUT, `<g filter="url(#cut)">` +
  `<path d="M50 130Q22 104 4 108Q24 106 48 128ZM52 130Q80 100 98 102Q78 104 54 128ZM50 130Q34 92 24 80Q38 94 51 128Z" fill="${INK}"/>` +
  `<path d="M49 130Q46 84 32 46M51 130Q54 76 64 38M50 130Q46 96 20 70M51 130Q60 96 80 70M50 130Q50 76 49 30" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>` +
  plume(32, 46, 20, 12, 9, 5) + plume(64, 38, 74, 6, 9, 5) + plume(20, 70, 6, 44, 7, 4.5) + plume(80, 70, 94, 46, 7, 4.5) + plume(49, 30, 46, 2, 8, 5) + `</g>`);
const RABBIT = svg(130, 90, CUT, `<g filter="url(#cut)" fill="${INK}">` +
  `<path d="M0 90Q36 66 72 68Q108 70 130 90Z"/>` +
  `<ellipse cx="38" cy="62" rx="20" ry="14"/><circle cx="56" cy="47" r="10.5"/><circle cx="19" cy="62" r="5"/>` +
  `<ellipse cx="53" cy="27" rx="3.8" ry="13" transform="rotate(-12 53 27)"/><ellipse cx="61" cy="28" rx="3.6" ry="12" transform="rotate(16 61 28)"/>` +
  `<path d="M50 70Q56 74 62 72L60 76H48Z"/>` +
  `<path d="M88 76H112L106 64H94Z"/><circle cx="94" cy="58" r="5.4"/><circle cx="105" cy="58" r="5.4"/><circle cx="99.5" cy="49" r="5.4"/></g>` +
  `<circle cx="60" cy="45" r="1.5" fill="${PAPER}"/>`);
const BRANCH = svg(230, 130, CUT, `<g filter="url(#cut)">` +
  `<path d="M230 0Q170 10 130 30Q90 50 40 56Q90 46 128 36Q176 20 230 8Z" fill="${INK}"/>` +
  `<path d="M150 24Q140 50 120 70M96 44Q92 66 78 86M176 14Q178 40 168 58" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
  maple(120, 76, 15, 20, INK) + maple(76, 92, 14, -10, SHU) + maple(168, 64, 13, 35, INK) + maple(44, 60, 12, -40, INK) +
  maple(206, 30, 11, 50, SHU) + maple(140, 44, 10, 5, INK) + `</g>`);
const GEESE = svg(130, 56, '', `<g stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round">` +
  [[60, 10], [46, 20], [74, 20], [32, 30], [88, 30], [18, 40]].map(([x, y]) => `<path d="M${x - 9} ${y + 1}Q${x - 4} ${y - 4} ${x} ${y + 2}Q${x + 4} ${y - 4} ${x + 9} ${y + 1}"/>`).join('') + `</g>`);
const LANTERN = svg(60, 92, CUT, `<g filter="url(#cut)" fill="${INK}"><rect x="27" y="1" width="6" height="8" rx="2.5"/><path d="M6 24Q30 4 54 24Z"/><rect x="15" y="24" width="30" height="22"/>` +
  `<rect x="11" y="46" width="38" height="5" rx="1"/><rect x="25" y="51" width="10" height="27"/><path d="M13 78H47L52 90H8Z"/></g>` +
  `<rect x="21" y="28" width="18" height="14" fill="#f2b950"/><path d="M30 28V42" stroke="${INK}" stroke-width="1.6"/>`);
const LGLOW = svg(60, 60, '<radialGradient id="g"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset=".45" stop-color="#f2b950" stop-opacity=".28"/><stop offset="1" stop-color="#f2b950" stop-opacity="0"/></radialGradient>', '<circle cx="30" cy="30" r="30" fill="url(#g)"/>');
const MOON = svg(80, 80, '<radialGradient id="mo" cx="40%" cy="38%"><stop offset="0" stop-color="#fffbea"/><stop offset=".7" stop-color="#f7ecc9"/><stop offset="1" stop-color="#eadbb0"/></radialGradient>' + BRUSHF('mf', '.05', 3),
  `<circle cx="40" cy="40" r="34" fill="url(#mo)"/><g filter="url(#mf)" fill="#c9b98e" opacity=".35"><ellipse cx="30" cy="34" rx="8" ry="6"/><ellipse cx="50" cy="48" rx="10" ry="6"/><ellipse cx="46" cy="26" rx="4" ry="3"/></g>`);
const PAPERTILE = svg(240, 240, '<filter id="p"><feTurbulence type="fractalNoise" baseFrequency=".85 .035" numOctaves="2" seed="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .45 0 0 0 0 .4 0 0 0 0 .33 0 0 0 .08 0"/></filter>',
  `<rect width="240" height="240" fill="${PAPER}"/><rect width="240" height="240" filter="url(#p)"/>`);
// 板の右下に、うすい山水のにじみ
const MIST = svg(260, 90, INKF, `<g filter="url(#ink)"><path d="M0 70Q40 48 80 60Q120 30 170 56Q210 40 260 52V90H0Z" fill="${INK}" fill-opacity=".06"/><path d="M40 84Q90 66 140 78Q190 62 260 74V90H40Z" fill="${INK}" fill-opacity=".09"/></g>`);
// 筆で引いた枠（border-image：四隅を残し、辺は長さに合わせて伸ばす）
// 元の絵を大きめ（300）にして、辺を引き伸ばす倍率を小さく（細い線を何十倍にも伸ばすと、描く時に線が途切れて見える）
const FRAME = svg(300, 300, BRUSHF('r', '.09', 5), `<g filter="url(#r)" fill="none" stroke="${INK}" stroke-linecap="round" opacity=".88">` +
  `<path d="M3 7Q150 4 297 6.5" stroke-width="6.5"/><path d="M294 3Q296.5 150 294.5 297" stroke-width="5"/><path d="M297 294Q150 296.5 4 293.5" stroke-width="6"/><path d="M6.5 297Q4 150 6 4" stroke-width="5"/></g>`);
// 題字の墨の一筆・見出しの下に引く一筆（形だけ。色は css の mask で）
const BRUSH = svg(320, 80, BRUSHF('b', '.03 .2', 12), `<path filter="url(#b)" d="M12 40Q8 14 42 12L288 8Q314 10 312 34Q314 62 284 66L38 70Q8 68 12 40Z" fill="${INK}"/>` +
  `<path d="M150 22H300M200 31H306M120 58H292M232 50H302M40 26H90" stroke="${PAPER}" stroke-width="2.2" opacity=".3"/>`, 'none');
const SWASH = svg(200, 30, BRUSHF('s', '.04 .25', 6), `<path filter="url(#s)" d="M4 17Q16 7 60 9L182 7Q198 9 196 15Q190 23 150 22L30 25Q6 26 4 17Z" fill="#000"/>`, 'none');
const SEAL = svg(40, 40, '', `<rect x="2" y="2" width="36" height="36" rx="3" fill="${SHU}"/><rect x="5" y="5" width="30" height="30" rx="2" fill="none" stroke="${PAPER}" stroke-width="1.4"/>` +
  `<text x="20" y="28.5" text-anchor="middle" font-size="22" font-family="'Yu Mincho','Hiragino Mincho ProN','Noto Serif JP',serif" font-weight="700" fill="${PAPER}">秋</text>`);
// 帯のかすれ（右へ行くほど筆の毛が割れる・左の入りに墨がたまる）
const DRY = svg(200, 40, '<linearGradient id="pool" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".1" stop-color="#000" stop-opacity="0"/></linearGradient><linearGradient id="tail" x1="0" x2="1"><stop offset=".8" stop-color="#fffaf0" stop-opacity="0"/><stop offset="1" stop-color="#fffaf0" stop-opacity=".3"/></linearGradient>',
  `<rect width="200" height="40" fill="url(#pool)"/><rect width="200" height="40" fill="url(#tail)"/><g stroke="#fffaf0" stroke-linecap="round" opacity=".22"><path d="M120 6H198" stroke-width="1.4"/><path d="M160 12H198" stroke-width="1"/><path d="M96 29H198" stroke-width="1.2"/><path d="M140 35H198" stroke-width="1.6"/></g>`, 'none');
const DROP = svg(30, 30, '<filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".18" numOctaves="2" seed="11" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>',
  `<circle cx="15" cy="15" r="9" fill="${INK}" fill-opacity=".85" filter="url(#b)"/>`);
const LEAF_R = svg(30, 30, '', maple(15, 14, 12, 0, SHU));
const LEAF_K = svg(30, 30, '', maple(15, 14, 12, 0, INK));
const LEAF_Y = svg(30, 30, '', maple(15, 14, 12, 0, '#c9962e'));

// ---- 見出しの絵（筆の線と朱の点）----
const ico = (body, red) => svg(28, 28, BRUSHF('i', '.2', 1.4), `<g filter="url(#i)" fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round">${body}</g>${red || ''}`);
const ICON = {
  cal: ico('<path d="M5 8H23V23H5Z" stroke-width="2"/><path d="M5 12H23M10 4V9M18 4V9" stroke-width="1.8"/>', `<circle cx="17.5" cy="18" r="2.6" fill="${SHU}"/>`),
  time: ico('<path d="M19.5 5.5Q14 3 9 5.5Q3.5 9 4.2 15.5Q5.5 22.5 13 23.6Q20.5 24 23 17.5Q24.5 12.5 21.5 8.5" stroke-width="2.6"/><path d="M14 9V14.5L17.5 17" stroke-width="1.7"/>'),
  grid: ico('<path d="M4 7H24M4 14H24M4 21H24M10 4V24M18 4V24" stroke-width="1.6"/>', `<rect x="19.6" y="15.4" width="4" height="4.2" fill="${SHU}"/>`),
  bell: ico('<path d="M14 3.5V6M8 9Q8 6 14 6Q20 6 20 9V20H8Z" stroke-width="2"/><path d="M6 20.5H22M8 13H20M8 16.5H20" stroke-width="1.4"/>', `<circle cx="14" cy="24.2" r="1.8" fill="${SHU}"/>`),
  chart: ico('<path d="M7 24V14M14 24V6M21 24V10" stroke-width="3.2"/><path d="M3 24.5H25" stroke-width="1.4"/>'),
  people: ico('<path d="M10 4.5A3.5 3.5 0 1 1 10 11.5A3.5 3.5 0 1 1 10 4.5ZM3.5 23Q3.5 14 10 14Q16.5 14 16.5 23" stroke-width="1.9"/><path d="M19 7.5A3 3 0 1 1 19 13.5A3 3 0 1 1 19 7.5ZM17.5 16Q24.5 15 24.5 23" stroke-width="1.7"/>'),
  link: ico('<path d="M12 16L16 12M10.5 13.5L7.5 16.5Q5 19 7.5 21.5Q10 24 12.5 21.5L15.5 18.5M17.5 14.5L20.5 11.5Q23 9 20.5 6.5Q18 4 15.5 6.5L12.5 9.5" stroke-width="2"/>')
};
const icoCss = Object.entries(ICON).map(([k, v]) => `.th-autumn h2[data-ico=${k}]::before{background-image:url("${v}")}`).join('\n');

const MIN = `"Yu Mincho","YuMincho","Hiragino Mincho ProN","Noto Serif JP",serif`;
DECO.add('autumn', {
  mascot: MASCOT,
  css: `
body.th-autumn{background:${PAPER};color:${INK};--ink:${INK};--sub:${SUB};--line:#ddd3c0;--accent:${SHU};--short:${SHU};--ok:#3f6a3a;--warn:#8a3a1a;--over:#c9d6e6}
.th-autumn .deco-sky{background:radial-gradient(ellipse 60% 30% at 100% 100%,rgba(28,25,22,.07),transparent 70%),url("${PAPERTILE}") 0 0/240px 240px}
.th-autumn [data-ri="0"]{--rc:#2f4a6d}.th-autumn [data-ri="1"]{--rc:#8f6418}.th-autumn [data-ri="2"]{--rc:#3f5f3a}.th-autumn [data-ri="-1"]{--rc:#6b665f}
/* ステージ：一枚の墨絵。四辺は筆の枠 */
body.th-autumn .stage{height:224px;background:linear-gradient(180deg,rgba(226,212,184,.55),rgba(244,238,226,0) 70%),url("${PAPERTILE}") 0 0/240px 240px;border-radius:2px;border:1px solid transparent;border-image:url("${FRAME}") 28 / 12px / 3px stretch;box-shadow:5px 5px 0 rgba(28,25,22,.08)}
.th-autumn .a-layer{left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:left bottom;will-change:transform}
.th-autumn .a-moon{right:33%;top:12px;width:66px;height:66px}
.th-autumn .a-moon::before{content:"";position:absolute;left:-40%;top:-40%;width:180%;height:180%;border-radius:50%;background:radial-gradient(circle,rgba(255,250,232,.95) 30%,rgba(255,250,232,0) 70%)}
.th-autumn .a-moon img{position:relative}
.th-autumn .stage h1{color:${PAPER};font-family:${MIN};font-weight:700;letter-spacing:.12em;padding:6px 26px 9px 18px;margin:2px 0 0;background:url("${BRUSH}") center/100% 100% no-repeat;animation:a-draw .9s cubic-bezier(.4,.1,.3,1) both;display:flex;align-items:center}
.th-autumn .stage h1 small{color:#e9dcc4}
.th-autumn .stage h1::after{content:"";width:24px;height:24px;margin-left:10px;background:url("${SEAL}") center/contain no-repeat;flex:none}
@media (min-width:641px){.th-autumn .stage h1{font-size:25px}}
@keyframes a-draw{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.th-autumn .a-geese{left:0;top:8px;width:110px;animation:a-geese 34s linear -6s infinite}
.th-autumn .a-geese.go{animation:a-geese 34s linear 0s infinite}
@keyframes a-geese{0%{transform:translate(104vw,52px)}30%{transform:translate(-130px,30px)}30.1%,100%{transform:translate(-130px,30px)}}
.th-autumn .a-branch{right:-4px;top:-4px;width:250px;transform-origin:100% 0;animation:a-sway 6s ease-in-out infinite alternate}
@keyframes a-sway{from{transform:rotate(-1.6deg)}to{transform:rotate(1.8deg)}}
.th-autumn .a-susuki{bottom:8px;width:86px;transform-origin:50% 100%;animation:a-sway 4.2s ease-in-out infinite alternate}
.th-autumn .a-susuki.s1{left:37.5%}
.th-autumn .a-susuki.s2{left:61%;width:74px;animation-duration:5.1s;animation-delay:-2s}
.th-autumn .a-rabbit{left:44%;bottom:8px;width:150px}
.th-autumn .a-lantern{left:calc(33% + 6px);bottom:10px;width:44px}
.th-autumn .a-lantern img{position:relative}
.th-autumn .a-lantern .glow{position:absolute;left:-60%;top:-14%;width:220%;max-width:none;animation:a-flick 3.4s ease-in-out infinite alternate}
@keyframes a-flick{from{opacity:.55}to{opacity:1}}
.th-autumn .a-dance{left:0;top:0;width:14px;animation:a-dance var(--d) linear var(--dl) infinite}
.th-autumn .a-dance img{animation:a-tw var(--t) ease-in-out infinite alternate}
@keyframes a-dance{0%{transform:translate(105vw,var(--y0))}50%{transform:translate(50vw,var(--y1))}100%{transform:translate(-40px,var(--y2))}}
@keyframes a-tw{from{transform:rotate(0) scaleX(1)}to{transform:rotate(200deg) scaleX(.35)}}
.th-autumn .w-mascot{right:22px;bottom:8px;width:100px}
.th-autumn .deco-mascot .m-happy,.th-autumn .deco-mascot .m-worried{transition:opacity .4s}
.th-autumn .deco-side.l{left:0;width:130px}
.th-autumn .deco-side.r{right:0;width:120px}
.th-autumn .deco-sw{background:rgba(255,253,248,.92);padding:4px 6px;border:1px solid rgba(28,25,22,.4);border-radius:3px}
.th-autumn .deco-sw .lab{color:#3a332c;margin-left:4px;font-family:${MIN}}
.th-autumn .deco-sw button{background:${SHEET};border:1.5px solid ${INK};border-radius:3px;color:${INK};font-family:${MIN}}
.th-autumn .deco-sw button[aria-pressed=true]{background:${SHU};border-color:#7a2414;color:${PAPER}}
.th-autumn .deco-say{background:${SHEET};color:${INK};border:1.5px solid ${INK};border-radius:3px;box-shadow:3px 3px 0 rgba(28,25,22,.15);font-family:${MIN};right:150px;top:16px}
.th-autumn .deco-say::after{right:-8px;border-left-color:${INK}}
/* 画面の切りかえ */
.th-autumn .viewsw{max-width:460px}
.th-autumn .viewsw button{font-family:${MIN};letter-spacing:.08em}
.th-autumn .viewsw button[aria-pressed=true]{background:${INK};border-color:${INK};color:${PAPER}}
/* 板（カード）：和紙を筆の枠で囲む。右下に、うすい山水のにじみ */
.th-autumn main>section.card{background:url("${MIST}") right bottom/260px 90px no-repeat,url("${PAPERTILE}") 0 0/240px 240px,${SHEET};border:1px solid transparent;border-image:url("${FRAME}") 28 / 10px / 3px stretch;border-radius:2px;box-shadow:5px 5px 0 rgba(28,25,22,.06);position:relative;isolation:isolate;margin-top:16px;--nc:${SHU}}
.th-autumn main>section.card:has(h2[data-ico])::before{content:"";position:absolute;left:8px;top:9px;width:min(340px,78%);height:30px;z-index:-1;background:var(--nc);opacity:.2;-webkit-mask:url("${SWASH}") center/100% 100% no-repeat;mask:url("${SWASH}") center/100% 100% no-repeat;transform:scaleX(0);transform-origin:left center}
.th-autumn main>section.card.lit::before{animation:a-stroke .9s cubic-bezier(.3,.1,.2,1) forwards}
@keyframes a-stroke{to{transform:none}}
.th-autumn main>section.card:has(h2[data-ico=cal]){--nc:#2f4a6d}
.th-autumn main>section.card:has(h2[data-ico=time]){--nc:${SHU}}
.th-autumn main>section.card:has(h2[data-ico=grid]){--nc:#3f5f3a}
.th-autumn main>section.card:has(h2[data-ico=bell]){--nc:#b8862b}
.th-autumn main>section.card:has(h2[data-ico=chart]){--nc:#5d4a7a}
.th-autumn main>section.card:has(h2[data-ico=people]){--nc:#2f4a6d}
.th-autumn main>section.card:has(h2[data-ico=link]){--nc:#b8862b}
.th-autumn h2{color:${INK};font-family:${MIN};font-weight:700;letter-spacing:.06em}
.th-autumn h2[data-ico]{display:flex;align-items:center;gap:8px}
.th-autumn h2[data-ico]::before{content:"";flex:none;width:26px;height:26px;background:center/contain no-repeat}
${icoCss}
.th-autumn main>p.band{background:#f7efdc;border:1px solid rgba(28,25,22,.3);border-left:5px solid ${SHU};border-radius:2px;color:#3a332c}
.th-autumn main>p.band b{color:${SHU}}
.th-autumn .legend,.th-autumn .bar label,.th-autumn .mytotal{color:${SUB}}
.th-autumn footer{color:${SUB}}
.th-autumn footer a{color:#2f4a6d}
/* ボタン・入力：和紙の札。選んでいる物は朱 */
.th-autumn :where(button:not(.deco-mascot):not(.dh)){background:${SHEET};border:1.5px solid ${INK};color:${INK};border-radius:3px;box-shadow:2px 2px 0 rgba(28,25,22,.14);transition:background-color .15s,transform .08s,box-shadow .08s}
.th-autumn :where(button:not(.deco-mascot):not(.dh)):hover{background:#f1e8d6}
.th-autumn :where(button:not(.deco-mascot):not(.dh)):active{transform:translate(2px,2px);box-shadow:none}
.th-autumn .daytabs button[aria-pressed=true]{background:${SHU};border-color:#7a2414;color:${PAPER};font-weight:700}
.th-autumn input,.th-autumn select,.th-autumn #budget{background:${SHEET};border:1.5px solid rgba(28,25,22,.55);color:${INK};border-radius:3px}
.th-autumn input:focus,.th-autumn select:focus{outline:none;border-color:${SHU};box-shadow:0 0 0 3px rgba(184,58,38,.18)}
.th-autumn .week{color:${INK};font-family:${MIN}}
.th-autumn .sums .big{color:${INK};font-family:${MIN};font-variant-numeric:tabular-nums}
.th-autumn #budgetDiff.in{color:#3f6a3a}
.th-autumn #budgetDiff.over{color:#8a3a1a}
/* 月のカレンダー */
.th-autumn .calnav .month{font-family:${MIN};letter-spacing:.06em}
.th-autumn .cal .wd{color:${SUB}}.th-autumn .cal .wd.sat{color:#2f4a6d}.th-autumn .cal .wd.sun{color:${SHU}}
.th-autumn .cal-day{background:${SHEET};border:1px solid rgba(28,25,22,.28);border-radius:2px;color:${INK}}
.th-autumn .cal-day:hover{border-color:${INK};box-shadow:2px 2px 0 rgba(28,25,22,.12)}
.th-autumn .cal-day .dn{font-family:${MIN}}
.th-autumn .cal-day .cn{color:${SUB}}
.th-autumn .cal-day .cn b{color:${SHU}}
.th-autumn .cal-day .strip{height:6px;border-radius:1px}
.th-autumn .cal-day .strip i{background:#8aa070}
.th-autumn .cal-day .strip i.short{background:${SHU}}
.th-autumn .cal-day .strip i.none{background:#e4dccb}
.th-autumn .cal-day.today{border:1.5px solid ${SHU};box-shadow:inset 0 0 0 1px ${SHU}}
.th-autumn .cal-day.today .dn::after{color:${SHU}}
.th-autumn .cal-day.sel{outline:2px solid ${INK};outline-offset:1px}
.th-autumn .cal-day.blank .cn{color:#6e6558}
/* 時間帯の表 */
.th-autumn .tl-name{background:${SHEET};color:${INK}}
.th-autumn .tl-name small{color:${SUB}}
.th-autumn .tl-row{border-bottom-color:#e3d9c6}
.th-autumn .tl-row:not(.tl-head):not(.tl-count) .tl-track{background:repeating-linear-gradient(90deg,transparent 0,transparent calc(var(--col) - 1px),rgba(28,25,22,.1) calc(var(--col) - 1px),rgba(28,25,22,.1) var(--col))}
.th-autumn .tl-track.offwish{background-color:rgba(28,25,22,.04)}
.th-autumn .tl-hour{color:${SUB};border-left-color:#e3d9c6}
.th-autumn .tl-bar,.th-autumn .shift{background:url("${DRY}") 0 0/100% 100% no-repeat,var(--rc) !important;color:#fffaf0;border:0;box-shadow:2px 2px 0 rgba(28,25,22,.18)}
.th-autumn .tl-bar{border-radius:2px 10px 3px 8px;padding:1px 14px 1px 10px;line-height:1.22}
.th-autumn .shift{border-radius:2px 8px 3px 6px}
.th-autumn .tl-bar .grip{background:rgba(255,250,240,.22)}
.th-autumn .tl-bar.warn,.th-autumn .shift.warn{box-shadow:0 0 0 2px #e0a33a,2px 2px 0 rgba(28,25,22,.18)}
.th-autumn .hc{background:#e3e8d3;color:#25321b;border-left:1px solid ${SHEET};position:relative}
.th-autumn .hc small{color:#3d4a33}
.th-autumn .hc.short{background:${SHU};color:#fffaf0}
.th-autumn .hc.short small{color:#ffe6dc}
.th-autumn .hc.short::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;box-shadow:inset 0 0 0 2px ${INK},0 0 10px 1px rgba(184,58,38,.7);opacity:0;animation:a-pulse 2.6s ease-in-out infinite;pointer-events:none}
@keyframes a-pulse{50%{opacity:.85}}
.th-autumn .hc.over{background:#d5dfeb;color:#1f3350}
.th-autumn .hc.over small{color:#33476a}
.th-autumn .hc.none{background:#ede6d6;color:#8a8174}
.th-autumn .hc.none small{color:#8a8174}
.th-autumn .tl-total .hc{background:#efe7d6;color:${INK}}
.th-autumn .card.flash{animation:a-flash 1.4s ease-out}
@keyframes a-flash{0%{box-shadow:0 0 0 4px rgba(184,58,38,.55)}100%{box-shadow:5px 5px 0 rgba(28,25,22,.06)}}
/* 週の表・型 */
.th-autumn .pattern{background:${SHEET};border:1.5px solid ${INK};border-left:5px solid ${SHU};border-radius:2px;color:${INK};box-shadow:2px 2px 0 rgba(28,25,22,.15)}
.th-autumn .grid thead th{background:#ebe2cf;color:${INK};font-family:${MIN}}
.th-autumn .grid thead th button.dh{color:${INK}}
.th-autumn .grid th.who{background:${SHEET};color:${INK}}
.th-autumn .grid th.who small{color:${SUB}}
.th-autumn .grid th,.th-autumn .grid td{border-color:#e3d9c6}
.th-autumn .cell{background:${SHEET}}
.th-autumn .cell.offwish{background:repeating-linear-gradient(45deg,#f7f1e4,#f7f1e4 6px,#efe6d3 6px,#efe6d3 12px)}
.th-autumn .cell.offwish::before{color:#6e6558}
.th-autumn .cell.closed{background:#e6dfd0}
.th-autumn .cell.over{outline-color:${SHU};box-shadow:inset 0 0 0 3px rgba(184,58,38,.15)}
.th-autumn .grid tfoot td{color:${SUB}}
.th-autumn .ghost{box-shadow:4px 4px 0 rgba(28,25,22,.25)}
.th-autumn .cov th{color:${SUB}}
.th-autumn .cov td{border-color:${SHEET}}
.th-autumn .cov td.ok{background:#cfdcc0}
.th-autumn .cov td.short{background:${SHU}}
.th-autumn .cov td.over{background:#c9d6e6}
.th-autumn .cov td.closed{background:#e6dfd0}
.th-autumn #alerts li{color:#8a3a1a}
.th-autumn .none{color:#3f6a3a}
.th-autumn .person{background:${SHEET};border:1px solid rgba(28,25,22,.28);border-radius:2px}
.th-autumn #compare th,.th-autumn #compare td{border-bottom-color:#e3d9c6}
.th-autumn #editor{background:url("${PAPERTILE}") 0 0/240px 240px,${SHEET};border-top:3px solid ${INK};box-shadow:0 -6px 18px rgba(28,25,22,.18)}
/* スタッフの画面 */
.th-autumn .myday{background:${SHEET};border:1px solid rgba(28,25,22,.25);border-left:4px solid ${INK};border-radius:2px}
.th-autumn .myday .mytime{color:${INK};font-family:${MIN};font-variant-numeric:tabular-nums}
.th-autumn .myday .role{background:var(--rc) !important;color:#fffaf0;border-radius:2px}
.th-autumn .myday .todo li{border-top-color:#e3d9c6}
.th-autumn .myday .todo li b{color:#8a3a1a}
.th-autumn .myday.off{background:#efe7d6;color:${SUB};border-left-color:rgba(28,25,22,.35)}
.th-autumn .myday .with{color:${SUB}}
@media (prefers-reduced-motion:reduce){.th-autumn main>section.card::before{transform:none;animation:none}.th-autumn .hc.short::after{animation:none;opacity:.85}.th-autumn .stage h1{animation:none}}
@media (max-width:900px){.th-autumn .a-susuki.s2,.th-autumn .a-lantern{display:none}.th-autumn .a-rabbit{left:auto;right:150px}.th-autumn .a-branch{width:200px}}
@media (min-width:641px) and (max-height:520px){body.th-autumn .stage{height:170px}.th-autumn .a-branch{width:180px}.th-autumn .w-mascot{width:86px}.th-autumn .a-rabbit{width:118px}}
@media (max-width:640px){
  body.th-autumn .stage{height:184px}
  .th-autumn .a-susuki.s1{display:none}
  .th-autumn .a-moon{right:auto;left:57%;top:10px;width:40px;height:40px}
  .th-autumn .a-rabbit{right:80px;width:100px}
  .th-autumn .a-branch{width:130px}
  .th-autumn .w-mascot{right:4px;width:84px}
  .th-autumn .deco-say{right:96px;top:10px}
}
`,
  build(K) {
    const img = src => { const e = document.createElement('img'); e.src = src; e.alt = ''; return e; };
    const s = K.scene;
    K.mk('div', 'deco-sky', K.back);
    const moon = K.mk('div', 'a-moon tap', s);
    K.pic(MOON, '', moon);
    const far = K.pic(FAR, 'a-layer', s);
    const mid = K.pic(MID, 'a-layer', s);
    const geese = K.pic(GEESE, 'a-geese', s);
    K.pic(NEAR, 'a-layer', s);
    const lantern = K.mk('div', 'a-lantern tap enter', s);
    K.pic(LGLOW, 'glow', lantern);
    K.pic(LANTERN, '', lantern);
    K.pic(SUSUKI, 'a-susuki s1', s);
    K.pic(SUSUKI, 'a-susuki s2', s);
    const rabbit = K.mk('div', 'a-rabbit tap enter', s);
    K.pic(RABBIT, '', rabbit);
    const branch = K.mk('div', 'a-branch tap', s);
    K.pic(BRANCH, '', branch);
    // ステージの中を、右から左へ風に舞うもみじ
    if (!K.calm()) for (let i = 0; i < (K.phone() ? 6 : 11); i++) {
      const p = K.mk('div', 'a-dance', s);
      const d = K.rnd(9, 15);
      p.style.cssText = `--d:${d.toFixed(1)}s;--dl:${(-K.rnd(0, d)).toFixed(1)}s;--t:${K.rnd(0.9, 1.8).toFixed(2)}s;--y0:${K.rnd(0, 50).toFixed(0)}px;--y1:${K.rnd(30, 120).toFixed(0)}px;--y2:${K.rnd(60, 170).toFixed(0)}px;width:${K.rnd(11, 17).toFixed(0)}px`;
      p.appendChild(img([LEAF_R, LEAF_K, LEAF_Y][i % 3]));
    }
    K.pic(SUSUKI, 'deco-side l', K.back);
    K.pic(BRANCH, 'deco-side r', K.back).style.cssText = 'bottom:auto;top:0;width:230px;right:0;transform:scaleX(-1) rotate(4deg)';
    K.fallers({n: 26, make: i => img([LEAF_K, LEAF_R, LEAF_K, LEAF_Y][i % 4]), dur: [18, 30], dx: [-120, 120], amp: [14, 34], r: [40, 160], sw: [2.4, 4.2], size: [12, 22]});
    K.depth([[far, 0.3], [mid, 0.15]]);
    K.lightCards();   // 板が初めて画面に入った時に、見出しの下へ色の一筆が引かれる

    const at = (el, fx, fy) => { const r = el.getBoundingClientRect(); return [r.left + r.width * (fx ?? 0.5), r.top + r.height * (fy ?? 0.3)]; };
    const leaves = i => img([LEAF_R, LEAF_K, LEAF_Y][i % 3]);
    const burst = (kind, x, y) => {
      if (kind === 'big') {
        K.spray(x, y, {n: 10, make: () => img(DROP), dist: 60, size: 16, dur: 800, end: 0.9});
        K.spray(x, y, {n: 5, make: leaves, dist: 90, size: 20, dur: 1500, gravity: 60, spin: 360});
      } else if (kind === 'puff') {
        K.spray(x, y, {n: 7, make: () => img(DROP), dist: 26, size: 12, dur: 1000, gravity: 50, end: 0.8});
      } else {
        K.spray(x, y, {n: 4, make: () => img(DROP), dist: 30, size: 10, dur: 600, end: 0.8});
        K.spray(x, y, {n: 2, make: leaves, dist: 46, size: 16, dur: 1100, gravity: 30, spin: 300});
      }
    };
    const flyGeese = () => { geese.classList.remove('go'); geese.style.animation = 'none'; void geese.offsetWidth; geese.style.animation = ''; geese.classList.add('go'); };
    const shake = () => K.spray(...at(branch, 0.5, 0.6), {n: 8, make: leaves, dist: 80, size: 20, dur: 1700, gravity: 90, spin: 400});
    rabbit.onclick = () => { K.react(rabbit, 'r-hop'); burst('small', ...at(rabbit, 0.45, 0.3)); };
    branch.onclick = shake;
    moon.onclick = () => { K.react(moon, 'r-wiggle'); flyGeese(); };
    lantern.onclick = () => { K.react(lantern, 'r-wiggle'); burst('small', ...at(lantern, 0.5, 0.3)); };
    return {
      burst,
      poke: () => K.react(rabbit, 'r-hop'),
      view: flyGeese,
      cheer(level) {
        K.react(rabbit, 'r-hop');
        K.spray(...at(branch, 0.5, 0.6), {n: 14, make: leaves, dist: 120, size: 22, dur: 1900, gravity: 110, spin: 500});
        if (level > 1) {
          flyGeese();
          for (let k = 0; k < 3; k++) setTimeout(() => K.spray(innerWidth * K.rnd(0.15, 0.85), innerHeight * K.rnd(0.1, 0.3), {n: 12, make: leaves, dist: 120, size: 22, dur: 2000, gravity: 140, spin: 500}), k * 320);
        }
      }
    };
  }
});
})();
