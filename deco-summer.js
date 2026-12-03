/* 夏：クレイアニメの浜辺。画面ぜんたいを、粘土で作り替える。
   ステージ＝空の雲・海・砂浜を層に分け、スクロールで少しずつずらす。題字は砂に挿した粘土の看板。
   表の部品＝ふっくらした粘土の板。帯とシフトは役割の色の粘土のひも、足りないマスは赤い粘土に黄色い縁がこま送りで灯る。
   粘土の凹凸（指のあと）は絵に焼き、動きはこま送り（steps）で transform と opacity だけ（成果物の基本 2. 動き） */
(() => {
const enc = s => 'data:image/svg+xml,' + encodeURIComponent(s);
const mix = (hex, t) => {   // t>0 で白へ、t<0 で黒へ寄せる
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(t > 0 ? v + (255 - v) * t : v * (1 + t)));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
};
let gid = 0;
// 粘土：粗い面の光（feTurbulence→feDiffuseLighting）を元の色に掛け、下に柔らかい影
const CLAY = '<filter id="clay" x="-15%" y="-15%" width="130%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" result="n"/>' +
  '<feDiffuseLighting in="n" surfaceScale="1.6" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting>' +
  '<feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1=".55" k3=".52" result="t"/><feComposite in="t" in2="SourceAlpha" operator="in" result="c"/>' +
  '<feDropShadow in="c" dx="0" dy="2.5" stdDeviation="1.6" flood-color="#5a3b1c" flood-opacity=".28"/></filter>';
function art(w, h, body, par, defs) {
  const g = [];
  const fill = c => { const id = 'k' + (++gid); g.push(`<radialGradient id="${id}" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="${mix(c, 0.38)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, -0.22)}"/></radialGradient>`); return `url(#${id})`; };
  const b = body(fill);
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${par ? ` preserveAspectRatio="${par}"` : ''}><defs>${CLAY}${g.join('')}${defs || ''}</defs>${b}</svg>`);
}
const clay = s => `<g filter="url(#clay)">${s}</g>`;
const flat = (w, h, b) => enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${b}</svg>`);
const DARK = '#3a2a20';
// 粘土の地の、指のあとのような細かいむら（板やボタンに重ねる、継ぎ目のない小さな絵）
const GRAIN = enc('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" width="140" height="140"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .45 0 0 0 0 .3 0 0 0 0 .15 .3 0 0 0 -.1"/></filter><rect width="140" height="140" filter="url(#n)"/></svg>');

// ---- マスコット（時計の子）：体・目・口（にこにこ／しょんぼり）を別の絵に ----
const MASCOT = {
  body: art(100, 104, f => clay(
    `<rect x="39" y="80" width="8" height="16" rx="4" fill="${f('#e8792b')}"/><rect x="53" y="80" width="8" height="16" rx="4" fill="${f('#e8792b')}"/>` +
    `<circle cx="23" cy="38" r="8" fill="${f('#ffd23f')}"/><circle cx="77" cy="38" r="8" fill="${f('#ffd23f')}"/>` +
    `<circle cx="50" cy="58" r="30" fill="${f('#ff9f43')}"/><circle cx="50" cy="60" r="21" fill="${f('#fff4de')}"/>` +
    `<ellipse cx="37.5" cy="65" rx="3.6" ry="2.2" fill="#ff8a8a"/><ellipse cx="62.5" cy="65" rx="3.6" ry="2.2" fill="#ff8a8a"/>` +
    `<ellipse cx="50" cy="32" rx="31" ry="7.5" fill="${f('#f2cf72')}"/><path d="M34 32Q35 12 50 12Q65 12 66 32Z" fill="${f('#f2cf72')}"/>` +
    `<path d="M35 27Q50 31 65 27L65.6 22Q50 26 34.4 22Z" fill="${f('#ef5b5b')}"/>`)),
  eyes: flat(100, 104, `<ellipse cx="43" cy="56" rx="2.8" ry="3.6" fill="${DARK}"/><ellipse cx="57" cy="56" rx="2.8" ry="3.6" fill="${DARK}"/><circle cx="44" cy="54.6" r="1" fill="#fff"/><circle cx="58" cy="54.6" r="1" fill="#fff"/>`),
  happy: flat(100, 104, `<path d="M44 65Q50 71 56 65" fill="none" stroke="${DARK}" stroke-width="2.4" stroke-linecap="round"/>`),
  worried: flat(100, 104, `<path d="M45 68.5Q50 64 55 68.5" fill="none" stroke="${DARK}" stroke-width="2.3" stroke-linecap="round"/>` +
    `<path d="M37.5 49.5L44.5 47M62.5 49.5L55.5 47" stroke="${DARK}" stroke-width="1.8" stroke-linecap="round"/><path d="M72 41Q76.5 47 72 50.5Q67.5 47 72 41Z" fill="#8fd3ff" stroke="#5ab3e0" stroke-width=".8"/>`)
};

// ---- ステージの層（空の雲・海・砂浜）----
const cloud = (f, x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 20Q2 6 18 8Q24 -4 40 2Q54 -4 60 10Q76 10 74 22Q74 28 66 28H8Q-2 28 0 20Z" fill="${f('#ffffff')}"/>`;
const CLOUDS = art(1200, 220, f => clay(cloud(f, 300, 26, 1.3) + cloud(f, 620, 16, 0.95) + cloud(f, 960, 40, 1.4) + cloud(f, 1130, 12, 0.8)), 'xMinYMax slice');
const SEA = art(1200, 220, f => {
  let rows = '';
  for (const [y, o, c, w] of [[126, 0, '#7fdcec', 4], [142, 20, '#8fe3ef', 5], [158, 6, '#a6ecf3', 6]]) {
    let d = `M${-40 + o} ${y}`;
    for (let x = -40 + o; x < 1240; x += 40) d += `Q${x + 10} ${y - 7} ${x + 20} ${y}T${x + 40} ${y}`;
    rows += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  }
  return `<path d="M0 112H1200V220H0Z" fill="url(#sea)"/><path d="M0 113H1200" stroke="#e9fbff" stroke-width="2" opacity=".75"/>` +
    clay(rows + `<path d="M796 114Q812 96 846 99Q872 93 894 114Z" fill="${f('#6fbf73')}"/>` +
      `<rect x="853" y="80" width="10" height="22" rx="3" fill="${f('#fff4e0')}"/><rect x="853" y="88" width="10" height="5" fill="${f('#ef5b5b')}"/><rect x="851" y="76" width="14" height="6" rx="3" fill="${f('#ef5b5b')}"/>`);
}, 'xMinYMax slice', `<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#25a3c6"/><stop offset=".6" stop-color="#4cc4d8"/><stop offset="1" stop-color="#7fdae3"/></linearGradient>`);
const SAND = art(1200, 220, f => {
  const pal = ['#ffb6c1', '#fff4e0', '#8fd3ff', '#ffd23f', '#c58cf0'];
  let shells = '';
  for (let i = 0; i < 26; i++) {
    const x = (40 + i * 47.3) % 1200, y = 188 + (i * 37 % 26), c = pal[i % 5];
    shells += i % 3 ? `<circle cx="${x.toFixed(0)}" cy="${y}" r="${1.8 + (i % 3)}" fill="${f(c)}"/>` : `<path d="M${(x - 5).toFixed(0)} ${y + 3}Q${x.toFixed(0)} ${y - 7} ${(x + 5).toFixed(0)} ${y + 3}Z" fill="${f(c)}"/>`;
  }
  const star = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * q).toFixed(1) + ' ' + (cy + Math.sin(a) * q).toFixed(1); } return d + 'Z'; };
  return clay(`<path d="M0 176Q80 166 170 174T360 170T560 176T760 168T960 174T1200 170V220H0Z" fill="url(#sand)"/>` +
    `<path d="M0 177Q80 167 170 175T360 171T560 177T760 169T960 175T1200 171" fill="none" stroke="#dcb57a" stroke-width="3" opacity=".55"/>` +
    shells + `<path d="${star(680, 200, 11)}" fill="${f('#ff8a65')}" stroke="${mix('#ff8a65', 0.25)}" stroke-width="3" stroke-linejoin="round"/>`);
}, 'xMinYMax slice', `<linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8dfae"/><stop offset="1" stop-color="#ebc685"/></linearGradient>`);
const FOAM = flat(240, 14, `<path d="M0 9Q15 2 30 9T60 9T90 9T120 9T150 9T180 9T210 9T240 9" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".9"/>`);

// ---- 浜の物 ----
const CRAB = art(84, 62, f => clay(
  `<path d="M24 44L14 52M26 48L18 58M58 44L68 52M56 48L64 58" stroke="${mix('#f0644a', -0.15)}" stroke-width="4" stroke-linecap="round"/>` +
  `<path d="M22 36Q12 32 11 24M60 36Q70 32 71 24" fill="none" stroke="#f0644a" stroke-width="5" stroke-linecap="round"/>` +
  `<ellipse cx="9" cy="17" rx="5" ry="8" transform="rotate(-22 9 17)" fill="${f('#f0644a')}"/><ellipse cx="16" cy="15" rx="4" ry="7" transform="rotate(24 16 15)" fill="${f('#f0644a')}"/>` +
  `<ellipse cx="66" cy="15" rx="4" ry="7" transform="rotate(-24 66 15)" fill="${f('#f0644a')}"/><ellipse cx="73" cy="17" rx="5" ry="8" transform="rotate(22 73 17)" fill="${f('#f0644a')}"/>` +
  `<path d="M34 30L32 20M48 30L50 20" stroke="#f0644a" stroke-width="3.4" stroke-linecap="round"/>` +
  `<ellipse cx="41" cy="40" rx="23" ry="15" fill="${f('#f0644a')}"/>` +
  `<circle cx="32" cy="17" r="4.6" fill="${f('#ffffff')}"/><circle cx="50" cy="17" r="4.6" fill="${f('#ffffff')}"/><circle cx="33" cy="17.6" r="2.2" fill="${DARK}"/><circle cx="51" cy="17.6" r="2.2" fill="${DARK}"/>` +
  `<path d="M36 44Q41 48 46 44" fill="none" stroke="${DARK}" stroke-width="2" stroke-linecap="round"/><ellipse cx="30" cy="42" rx="3" ry="1.8" fill="#ffb0a0"/><ellipse cx="52" cy="42" rx="3" ry="1.8" fill="#ffb0a0"/>`));
const UMB = art(100, 112, f => clay(
  `<rect x="48" y="30" width="4.5" height="80" rx="2.2" fill="${f('#d9b07a')}"/>` +
  `<g clip-path="url(#uc)"><rect x="0" y="0" width="100" height="50" fill="${f('#ff6f61')}"/>` +
  `<path d="M50 4L29 46L41 46Z M50 4L59 46L71 46Z" fill="${f('#fff4e0')}"/></g>` +
  `<circle cx="50" cy="6" r="3.4" fill="${f('#ffd23f')}"/>`), '', '<clipPath id="uc"><path d="M8 42Q50 -6 92 42Q81 35 71 42Q61 35 50 42Q39 35 29 42Q18 35 8 42Z"/></clipPath>');
const CASTLE = art(92, 72, f => clay(
  `<path d="M8 70L12 36H80L84 70Z" fill="${f('#f2d39b')}"/>` +
  `<path d="M12 36V30H20V36M28 36V30H36V36M44 36V30H52V36M60 36V30H68V36M72 36V30H80V36" fill="${f('#f2d39b')}"/>` +
  `<path d="M16 36L18 16H34L36 36Z" fill="${f('#eecb8c')}"/><path d="M18 16V11H23V16M25.5 16V11H30.5V16M30 16V11H34V16" fill="${f('#eecb8c')}"/>` +
  `<path d="M56 36L58 20H72L74 36Z" fill="${f('#eecb8c')}"/>` +
  `<path d="M40 70V56Q46 46 52 56V70Z" fill="${f('#b5844f')}"/>` +
  `<path d="M26 11V0" stroke="#9a6a3e" stroke-width="1.6"/><path d="M26 0L37 3.5L26 7Z" fill="${f('#ef5b5b')}"/>` +
  `<circle cx="20" cy="60" r="2.4" fill="${f('#ffffff')}"/><circle cx="70" cy="62" r="2" fill="${f('#ffb6c1')}"/><circle cx="64" cy="56" r="1.6" fill="${f('#8fd3ff')}"/>`));
const BALL = art(52, 52, f => clay(
  `<circle cx="26" cy="26" r="22" fill="${f('#ffffff')}"/>` +
  `<path d="M26 4Q14 14 14 26Q14 38 26 48Q19 38 19 26Q19 14 26 4Z" fill="${f('#ef5b5b')}"/>` +
  `<path d="M26 4Q38 14 38 26Q38 38 26 48Q33 38 33 26Q33 14 26 4Z" fill="${f('#3fa7f5')}"/>` +
  `<path d="M4.5 22Q15 19 19 26Q15 33 5 30Z" fill="${f('#ffd23f')}"/><path d="M47.5 22Q37 19 33 26Q37 33 47 30Z" fill="${f('#4fbf6a')}"/>` +
  `<circle cx="26" cy="26" r="3.6" fill="${f('#ffffff')}"/>`));
const RAYS = art(90, 90, f => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, p = (r, t) => (45 + Math.cos(a + t) * r).toFixed(1) + ' ' + (45 + Math.sin(a + t) * r).toFixed(1);
    d += `<path d="M${p(29, -0.17)}L${p(42, 0)}L${p(29, 0.17)}Z" fill="${f('#ffb43c')}" stroke="${mix('#ffb43c', 0.2)}" stroke-width="3" stroke-linejoin="round"/>`;
  }
  return clay(d);
});
const SUN = art(90, 90, f => clay(`<circle cx="45" cy="45" r="25" fill="${f('#ffd23f')}"/>`) +
  `<path d="M35 43Q38 40 41 43M49 43Q52 40 55 43" fill="none" stroke="${DARK}" stroke-width="2.2" stroke-linecap="round"/>` +
  `<path d="M39 51Q45 56 51 51" fill="none" stroke="${DARK}" stroke-width="2.2" stroke-linecap="round"/>` +
  `<ellipse cx="33" cy="50" rx="3.6" ry="2.2" fill="#ff9a7a"/><ellipse cx="57" cy="50" rx="3.6" ry="2.2" fill="#ff9a7a"/>`);
const GULL = art(96, 50, f => clay(
  `<path d="M14 22Q30 6 46 22Q62 6 82 20Q66 16 50 28Q46 30 42 28Q28 16 14 22Z" fill="${f('#ffffff')}"/>` +
  `<ellipse cx="46" cy="30" rx="13" ry="8" fill="${f('#ffffff')}"/><path d="M57 29L66 31L57 33Z" fill="${f('#ffb43c')}"/>` +
  `<circle cx="53" cy="27.5" r="1.4" fill="${DARK}"/><path d="M20 20Q26 16 32 19" stroke="#9aa9b6" stroke-width="2" fill="none" stroke-linecap="round"/>`));
const PALM = art(130, 210, f => clay(
  `<path d="M70 206Q60 140 70 62L80 62Q70 140 84 206Z" fill="${f('#c08a56')}"/>` +
  `<path d="M66 190H86M64 166H82M64 142H80M66 118H80M68 94H80M70 74H80" stroke="${mix('#c08a56', -0.25)}" stroke-width="2.4" stroke-linecap="round"/>` +
  `<path d="M75 62Q40 40 6 64Q38 48 75 66Z" fill="${f('#4fbf6a')}"/><path d="M75 62Q110 38 126 66Q104 50 75 66Z" fill="${f('#43ad5d')}"/>` +
  `<path d="M75 60Q58 18 24 14Q56 30 73 64Z" fill="${f('#5ccb77')}"/><path d="M75 60Q96 16 122 22Q94 30 77 64Z" fill="${f('#4fbf6a')}"/>` +
  `<path d="M75 60Q74 26 86 4Q82 34 78 62Z" fill="${f('#43ad5d')}"/>` +
  `<circle cx="70" cy="70" r="6" fill="${f('#8a5a2e')}"/><circle cx="81" cy="72" r="6" fill="${f('#8a5a2e')}"/><circle cx="76" cy="78" r="5.6" fill="${f('#8a5a2e')}"/>`));
const BOAT = art(64, 56, f => clay(
  `<path d="M30 6V40" stroke="#9a6a3e" stroke-width="2.4"/><path d="M32 8L54 38H32Z" fill="${f('#ffffff')}"/><path d="M28 14L12 38H28Z" fill="${f('#8fd3ff')}"/>` +
  `<path d="M6 40H58L50 52H14Z" fill="${f('#ff6f61')}"/><path d="M30 2L40 5L30 8Z" fill="${f('#ffd23f')}"/>`));
const BUBBLE = enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="20" height="20"><defs><radialGradient id="b" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".5" stop-color="#bfeefe" stop-opacity=".35"/><stop offset="1" stop-color="#7fd3ef" stop-opacity=".55"/></radialGradient></defs><circle cx="10" cy="10" r="8.6" fill="url(#b)" stroke="#fff" stroke-opacity=".8" stroke-width=".8"/><ellipse cx="7.4" cy="6.6" rx="2.4" ry="1.4" fill="#fff" transform="rotate(-30 7.4 6.6)"/></svg>`);
const BALLS = ['#ef5b5b', '#ffd23f', '#3fa7f5', '#4fbf6a', '#ff9f43', '#c58cf0', '#ff8ac6'].map(c => art(24, 24, f => clay(`<circle cx="12" cy="11" r="8.5" fill="${f(c)}"/>`)));
const SANDB = art(24, 24, f => clay(`<circle cx="12" cy="11" r="8" fill="${f('#eecb8c')}"/>`));

// ---- 見出しの絵（粘土の小さな置き物）----
const ICON = {
  cal: art(52, 52, f => clay(`<rect x="7" y="11" width="38" height="34" rx="7" fill="${f('#fff4de')}"/><rect x="7" y="11" width="38" height="12" rx="6" fill="${f('#ff6f61')}"/>` +
    `<rect x="15" y="5" width="5" height="12" rx="2.5" fill="${f('#3fa7f5')}"/><rect x="32" y="5" width="5" height="12" rx="2.5" fill="${f('#3fa7f5')}"/><circle cx="19" cy="33" r="3.6" fill="${f('#4fbf6a')}"/><circle cx="33" cy="33" r="3.6" fill="${f('#ffd23f')}"/>`)),
  time: art(52, 52, f => clay(`<circle cx="26" cy="27" r="20" fill="${f('#ffd23f')}"/><circle cx="26" cy="27" r="13.5" fill="${f('#fff4de')}"/>`) + `<path d="M26 19V27L32 31" stroke="${DARK}" stroke-width="3.4" stroke-linecap="round" fill="none"/>`),
  grid: art(52, 52, f => clay([[7, 7, '#3fa7f5'], [27, 7, '#ff9f43'], [7, 27, '#4fbf6a'], [27, 27, '#ff6f61']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="18" height="18" rx="5" fill="${f(c)}"/>`).join(''))),
  bell: art(52, 52, f => clay(`<path d="M13 37Q16 31 16 22Q16 10 26 10Q36 10 36 22Q36 31 39 37Z" fill="${f('#ffb43c')}"/><circle cx="26" cy="41" r="4.6" fill="${f('#ef5b5b')}"/><circle cx="26" cy="8" r="3.2" fill="${f('#ffb43c')}"/>`)),
  chart: art(52, 52, f => clay(`<rect x="7" y="26" width="11" height="20" rx="4" fill="${f('#3fa7f5')}"/><rect x="21" y="11" width="11" height="35" rx="4" fill="${f('#ff6f61')}"/><rect x="35" y="19" width="11" height="27" rx="4" fill="${f('#4fbf6a')}"/>`)),
  people: art(52, 52, f => clay(`<circle cx="18" cy="17" r="7.5" fill="${f('#ff9f43')}"/><path d="M5 43Q5 28 18 28Q31 28 31 43Z" fill="${f('#ff9f43')}"/><circle cx="36" cy="20" r="6.5" fill="${f('#3fa7f5')}"/><path d="M25 43Q25 30 36 30Q47 30 47 43Z" fill="${f('#3fa7f5')}"/>`)),
  link: art(52, 52, f => clay(`<rect x="5" y="19" width="26" height="14" rx="7" fill="none" stroke="${f('#c58cf0')}" stroke-width="6"/><rect x="21" y="19" width="26" height="14" rx="7" fill="none" stroke="${f('#ffc21a')}" stroke-width="6"/>`))
};
const icoCss = Object.entries(ICON).map(([k, v]) => `.th-summer h2[data-ico=${k}]::before{background-image:url("${v}")}`).join('\n');

const INK = '#3a2a20', SUB = '#7a5a3a', CREAM = '#fffaf0', EDGE = '#ecd2a6';
DECO.add('summer', {
  mascot: MASCOT,
  css: `
body.th-summer{background:#fbf3e2;color:${INK};--ink:${INK};--sub:${SUB};--line:#f1e2c4;--accent:#1f6fb0;--short:#cc3a2e;--ok:#2f8a5c;--warn:#a84a14;--over:#a9d8f5}
.th-summer .deco-sky{background:url("${GRAIN}") 0 0/140px 140px,radial-gradient(ellipse 70% 40% at 50% 0%,#c9effa 0%,transparent 70%),linear-gradient(180deg,#e3f6fb 0%,#fbf3e2 42%,#f8e7c6 100%)}
.th-summer [data-ri="0"]{--rc:#86cff2}.th-summer [data-ri="1"]{--rc:#ffc94a}.th-summer [data-ri="2"]{--rc:#a5e0b6}.th-summer [data-ri="-1"]{--rc:#d4cbbd}
/* ステージ */
body.th-summer .stage{height:224px;background:linear-gradient(180deg,#72cdf0 0%,#aee3f6 42%,#dcf4fa 56%);border-radius:24px;box-shadow:0 7px 0 #e3c38d,0 14px 26px rgba(120,90,40,.2)}
.th-summer .s-layer{left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:left bottom}
.th-summer .s-sea{left:0;top:0;width:100%;height:100%;will-change:transform}
.th-summer .s-sea>img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:left bottom}
.th-summer .s-cloud{will-change:transform}
.th-summer .stage h1{color:#5a2e0e;background:linear-gradient(180deg,#ffe27a,#ffd23f 55%,#f5bd1f);padding:4px 16px 6px;margin:4px 0 0;border-radius:16px;box-shadow:0 5px 0 #d99a12,0 9px 14px rgba(120,80,20,.25),inset 0 2px 0 rgba(255,255,255,.6),inset 0 -3px 0 rgba(160,100,0,.15);letter-spacing:.04em;font-weight:900;transform-origin:50% 100%;animation:s-boing .9s steps(9) both}
.th-summer .stage h1 small{color:#a8380f;font-weight:700}
@media (min-width:641px){.th-summer .stage h1{font-size:26px}}
@keyframes s-boing{0%{transform:scale(.6,.2)}40%{transform:scale(1.12,.9)}65%{transform:scale(.95,1.06)}100%{transform:none}}
.th-summer .s-foam{left:0;bottom:21%;width:calc(100% + 240px);height:12px;background:url("${FOAM}") repeat-x 0 0/240px 12px;opacity:.85;animation:s-foam 3.6s steps(9) infinite alternate}
@keyframes s-foam{from{transform:translateX(-120px)}to{transform:translateX(-40px)}}
.th-summer .s-boat{position:absolute;left:23%;top:calc(51% - 31px);width:46px;transform-origin:50% 90%;animation:s-rock 3.2s steps(8) infinite alternate}
@keyframes s-rock{from{transform:translateY(0) rotate(-5deg)}to{transform:translateY(-3px) rotate(5deg)}}
.th-summer .s-sun{right:30%;top:4px;width:76px;height:76px}
.th-summer .s-sun img{position:absolute;left:0;top:0;width:100%}
.th-summer .s-sun .rays{animation:d-spin 24s steps(48) infinite}
.th-summer .s-gull{left:0;top:10px;width:84px;animation:s-gull 30s steps(240) -9s infinite}
.th-summer .s-gull.go{animation:s-gull 30s steps(240) 0s infinite}
.th-summer .s-gull img{animation:s-flap .5s steps(2) infinite}
@keyframes s-flap{0%{transform:scaleY(1)}50%{transform:scaleY(.72) translateY(4px)}}
@keyframes s-gull{0%{transform:translate(104vw,22px)}10%{transform:translate(70vw,6px)}22%{transform:translate(30vw,18px)}34%{transform:translate(-120px,4px)}34.1%,100%{transform:translate(-120px,4px)}}
.th-summer .s-umb{left:33%;bottom:14px;width:92px}
.th-summer .s-castle{left:45%;bottom:6px;width:86px}
.th-summer .s-crab{left:57%;bottom:5px;width:62px;animation:s-crab 7s steps(28) infinite alternate}
@keyframes s-crab{0%{transform:translateX(0)}45%{transform:translateX(70px)}55%{transform:translateX(70px)}100%{transform:translateX(0)}}
.th-summer .s-crab img{animation:s-pinch .5s steps(2) infinite}
@keyframes s-pinch{50%{transform:translateY(-2px) rotate(-3deg)}}
.th-summer .s-palm{right:150px;bottom:2px;width:96px}
.th-summer .s-ball{right:124px;bottom:6px;width:42px}
.th-summer .w-mascot{right:18px;bottom:4px;width:104px}
.th-summer .w-mascot .idle{animation-timing-function:steps(6)}
.th-summer .deco-mascot .m-happy,.th-summer .deco-mascot .m-worried{transition:opacity .3s steps(3)}
.th-summer .r-jump,.th-summer .r-hop,.th-summer .r-wiggle,.th-summer .r-spin{animation-timing-function:steps(10)}
.th-summer .deco-side.l{left:0;width:150px}
.th-summer .deco-side.r{right:4px;width:120px;bottom:10px}
.th-summer .deco-sw{background:rgba(255,250,240,.9);padding:4px 6px;border-radius:999px;box-shadow:0 3px 0 ${EDGE}}
.th-summer .deco-sw .lab{color:${INK};font-weight:700;margin-left:4px}
.th-summer .deco-sw button{background:#fffdf7;border:0;box-shadow:0 3px 0 #e2c690;color:${INK}}
.th-summer .deco-sw button[aria-pressed=true]{background:linear-gradient(180deg,#ffe27a,#ffcf33);color:#4a2a08;box-shadow:0 1px 0 #d99a12,inset 0 2px 3px rgba(160,100,0,.25);transform:translateY(2px)}
.th-summer .deco-say{background:#fffdf7;color:${INK};border:3px solid #ffd23f;box-shadow:0 4px 0 #e9b92a;border-radius:16px;right:150px;top:14px;font-weight:600}
.th-summer .deco-say::after{border-left-color:#ffd23f;right:-9px}
/* 画面の切りかえ */
.th-summer .viewsw{background:#f3e4c6;padding:5px;border-radius:18px;box-shadow:inset 0 2px 4px rgba(150,100,40,.2);max-width:460px}
.th-summer .viewsw button{box-shadow:none;background:transparent;color:#5a3a1a}
.th-summer .viewsw button[aria-pressed=true]{background:linear-gradient(180deg,#ffe27a,#ffcf33);color:#4a2a08;box-shadow:0 3px 0 #d99a12,inset 0 2px 0 rgba(255,255,255,.6)}
/* 板（カード）：ふっくらした粘土。入ると、上の縁に色の粘土のひもが、こま送りで伸びる */
.th-summer main>section.card{background:url("${GRAIN}") 0 0/140px 140px,${CREAM};border:0;border-radius:24px;box-shadow:0 6px 0 ${EDGE},0 12px 22px rgba(170,120,60,.16),inset 0 2px 0 #fff,inset 0 -3px 0 rgba(200,160,100,.16);position:relative;margin-top:20px;--nc:#ff6f61}
.th-summer main>section.card::before{content:"";position:absolute;left:22px;right:22px;top:-6px;height:12px;border-radius:999px;background:var(--nc);box-shadow:inset 0 3px 0 rgba(255,255,255,.5),inset 0 -2px 0 rgba(0,0,0,.12),0 3px 0 rgba(150,100,40,.2);transform:scaleX(0);transform-origin:left center}
.th-summer main>section.card.lit::before{animation:s-roll .7s steps(7) forwards}
@keyframes s-roll{to{transform:none}}
.th-summer main>section.card:has(h2[data-ico=cal]){--nc:#3fa7f5}
.th-summer main>section.card:has(h2[data-ico=time]){--nc:#ff6f61}
.th-summer main>section.card:has(h2[data-ico=grid]){--nc:#4fbf6a}
.th-summer main>section.card:has(h2[data-ico=bell]){--nc:#ff9f43}
.th-summer main>section.card:has(h2[data-ico=chart]){--nc:#c58cf0}
.th-summer main>section.card:has(h2[data-ico=people]){--nc:#3fa7f5}
.th-summer main>section.card:has(h2[data-ico=link]){--nc:#ffc21a}
.th-summer main>section#staffView{--nc:#ff9f43}
.th-summer h2{color:#1f4e79;letter-spacing:.03em;font-weight:800}
.th-summer h2[data-ico]{display:flex;align-items:center;gap:8px}
.th-summer h2[data-ico]::before{content:"";flex:none;width:28px;height:28px;background:center/contain no-repeat}
${icoCss}
.th-summer main>p.band{background:#fff1bf;border:0;border-radius:16px;box-shadow:0 4px 0 #ecd08a;color:#5a3a1a}
.th-summer main>p.band b{color:#a8380f}
.th-summer .legend,.th-summer .bar label,.th-summer .mytotal{color:${SUB}}
.th-summer footer{color:${SUB}}
.th-summer footer a{color:#1f6fb0}
/* ボタン・入力：押すと沈む粘土のボタン */
.th-summer :where(button:not(.deco-mascot):not(.dh)){background:linear-gradient(180deg,#fffdf7,#f7ead0);border:0;color:${INK};border-radius:14px;box-shadow:0 4px 0 #e2c690,inset 0 1px 0 #fff;transition:transform .08s steps(2),box-shadow .08s steps(2)}
.th-summer :where(button:not(.deco-mascot):not(.dh)):hover{background:linear-gradient(180deg,#fffef9,#fdf1d9)}
.th-summer :where(button:not(.deco-mascot):not(.dh)):active{transform:translateY(3px);box-shadow:0 1px 0 #e2c690}
.th-summer .daytabs button[aria-pressed=true]{background:linear-gradient(180deg,#ffe27a,#ffcf33);color:#4a2a08;box-shadow:0 1px 0 #d99a12,inset 0 2px 3px rgba(160,100,0,.25);transform:translateY(3px)}
.th-summer input,.th-summer select,.th-summer #budget{background:#fffdf7;border:2px solid ${EDGE};color:${INK};border-radius:12px}
.th-summer input:focus,.th-summer select:focus{outline:none;border-color:#3fa7f5;box-shadow:0 0 0 3px rgba(63,167,245,.25)}
.th-summer .week{color:${INK}}
.th-summer .sums .big{color:#1f4e79;font-variant-numeric:tabular-nums}
.th-summer #budgetDiff.in{color:#2f8a5c}
.th-summer #budgetDiff.over{color:#a84a14}
/* 月のカレンダー */
.th-summer .cal .wd{color:${SUB}}.th-summer .cal .wd.sat{color:#1f6fb0}.th-summer .cal .wd.sun{color:#c0392b}
.th-summer .cal-day{background:#fffdf7;border:0;border-radius:14px;box-shadow:0 3px 0 ${EDGE},inset 0 1px 0 #fff;color:${INK}}
.th-summer .cal-day:hover{box-shadow:0 3px 0 ${EDGE},0 0 0 2px #86cff2}
.th-summer .cal-day .cn{color:${SUB}}
.th-summer .cal-day .cn b{color:#c0392b}
.th-summer .cal-day .strip{height:7px;border-radius:999px}
.th-summer .cal-day .strip i{background:#7fd39a}
.th-summer .cal-day .strip i.short{background:#cc3a2e}
.th-summer .cal-day .strip i.none{background:#eee2cc}
.th-summer .cal-day.today{box-shadow:0 3px 0 ${EDGE},0 0 0 2.5px #ffc21a}
.th-summer .cal-day.today .dn::after{color:#9a6a00}
.th-summer .cal-day.sel{outline:3px solid #ff6f61;outline-offset:1px}
.th-summer .cal-day.blank .cn{color:#86704f}
/* 時間帯の表 */
.th-summer .tl-name{background:${CREAM};color:${INK}}
.th-summer .tl-name small{color:${SUB}}
.th-summer .tl-row{border-bottom-color:#f1e2c4}
.th-summer .tl-row:not(.tl-head):not(.tl-count) .tl-track{background:repeating-linear-gradient(90deg,transparent 0,transparent calc(var(--col) - 1px),rgba(170,120,60,.14) calc(var(--col) - 1px),rgba(170,120,60,.14) var(--col))}
.th-summer .tl-track.offwish{background-color:rgba(200,160,100,.08)}
.th-summer .tl-hour{color:${SUB};border-left-color:#f1e2c4}
.th-summer .tl-bar,.th-summer .shift{background:var(--rc) !important;color:#2b2118;border:0;box-shadow:inset 0 3px 0 rgba(255,255,255,.55),inset 0 -4px 0 color-mix(in srgb,var(--rc) 72%,#5a3a1a),0 3px 0 color-mix(in srgb,var(--rc) 55%,#5a3a1a)}
.th-summer .tl-bar{border-radius:999px;padding:1px 14px 1px 12px;line-height:1.22;top:5px}
.th-summer .shift{border-radius:14px}
.th-summer .tl-bar .grip{background:rgba(255,255,255,.4);border-radius:0 999px 999px 0}
.th-summer .tl-bar.warn,.th-summer .shift.warn{box-shadow:0 0 0 3px #ff9f43,0 3px 0 #d97a1a}
.th-summer .hc{background:#c6ecd2;color:#1d4a30;border-left:2px solid ${CREAM};position:relative}
.th-summer .hc small{color:#33604a}
.th-summer .hc.short{background:#cc3a2e;color:#fff}
.th-summer .hc.short small{color:#ffe3df}
.th-summer .hc.short::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;box-shadow:inset 0 0 0 3px #ffd23f;opacity:0;animation:s-pulse 1.2s steps(4) infinite alternate;pointer-events:none}
@keyframes s-pulse{to{opacity:.95}}
.th-summer .hc.over{background:#bfe3f7;color:#1d3f5a}
.th-summer .hc.over small{color:#2f5878}
.th-summer .hc.none{background:#f1e9da;color:#9a8c76}
.th-summer .hc.none small{color:#9a8c76}
.th-summer .tl-total .hc{background:#f6ead2;color:${INK}}
.th-summer .card.flash{animation:s-flash 1.4s steps(7)}
@keyframes s-flash{0%{box-shadow:0 0 0 5px #ffd23f,0 6px 0 ${EDGE}}100%{box-shadow:0 6px 0 ${EDGE},0 12px 22px rgba(170,120,60,.16)}}
/* 週の表・型 */
.th-summer .pattern{background:#fffdf7;border:0;box-shadow:0 4px 0 #e2c690,inset 0 0 0 2px #ffc94a;border-radius:14px;color:${INK}}
.th-summer .grid thead th{background:#fbe6bf;color:#5a3a1a}
.th-summer .grid thead th button.dh{color:#5a3a1a}
.th-summer .grid th.who{background:${CREAM};color:${INK}}
.th-summer .grid th.who small{color:${SUB}}
.th-summer .grid th,.th-summer .grid td{border-color:#f1e2c4}
.th-summer .cell{background:#fffdf7}
.th-summer .cell.offwish{background:repeating-linear-gradient(45deg,#fbf3e3,#fbf3e3 6px,#f5e8cf 6px,#f5e8cf 12px)}
.th-summer .cell.offwish::before{color:#86704f}
.th-summer .cell.closed{background:#efe6d6}
.th-summer .cell.over{outline-color:#3fa7f5;box-shadow:inset 0 0 0 3px #bfe3f7}
.th-summer .grid tfoot td{color:${SUB}}
.th-summer .ghost{box-shadow:0 8px 0 rgba(150,100,40,.25),0 14px 20px rgba(0,0,0,.2)}
.th-summer .cov th{color:${SUB}}
.th-summer .cov td{border-color:${CREAM}}
.th-summer .cov td.ok{background:#bfe8cb}
.th-summer .cov td.short{background:#cc3a2e}
.th-summer .cov td.over{background:#a9d8f5}
.th-summer .cov td.closed{background:#efe6d6}
.th-summer #alerts li{color:#a84a14}
.th-summer .none{color:#2f8a5c}
.th-summer .person{background:#fffdf7;border:0;border-radius:16px;box-shadow:0 3px 0 ${EDGE}}
.th-summer #compare th,.th-summer #compare td{border-bottom-color:#f1e2c4}
.th-summer #editor{background:url("${GRAIN}") 0 0/140px 140px,${CREAM};border-top:0;border-radius:22px 22px 0 0;box-shadow:0 -5px 0 #ffc94a,0 -12px 26px rgba(120,80,20,.2)}
/* スタッフの画面 */
.th-summer .myday{background:#fffdf7;border:0;border-radius:18px;box-shadow:0 4px 0 ${EDGE}}
.th-summer .myday .mytime{color:#1f4e79;font-variant-numeric:tabular-nums}
.th-summer .myday .role{background:var(--rc) !important;color:#2b2118;box-shadow:inset 0 2px 0 rgba(255,255,255,.5),0 2px 0 color-mix(in srgb,var(--rc) 55%,#5a3a1a)}
.th-summer .myday .todo li{border-top-color:#f1e2c4}
.th-summer .myday .todo li b{color:#1f6fb0}
.th-summer .myday.off{background:#f6eedd;color:${SUB};box-shadow:none}
.th-summer .myday .with{color:${SUB}}
@media (prefers-reduced-motion:reduce){.th-summer main>section.card::before{transform:none;animation:none}.th-summer .hc.short::after{animation:none;opacity:.95}.th-summer .stage h1{animation:none}}
@media (max-width:900px){.th-summer .s-umb,.th-summer .s-castle{display:none}.th-summer .s-crab{left:auto;right:300px}}
@media (min-width:641px) and (max-height:520px){body.th-summer .stage{height:170px}.th-summer .s-palm{width:72px}.th-summer .w-mascot{width:88px}.th-summer .s-sun{width:58px;height:58px}}
@media (max-width:640px){
  body.th-summer .stage{height:184px}
  .th-summer .s-palm,.th-summer .s-ball{display:none}
  .th-summer .s-sun{right:auto;left:54%;top:4px;width:54px;height:54px}
  .th-summer .s-boat{left:12%;width:38px;top:calc(51% - 25px)}
  .th-summer .s-crab{right:96px;bottom:6px;width:46px;animation:none}
  .th-summer .w-mascot{right:4px;width:86px}
  .th-summer .deco-say{right:96px;top:10px}
}
`,
  build(K) {
    const img = src => { const e = document.createElement('img'); e.src = src; e.alt = ''; return e; };
    const s = K.scene;
    K.mk('div', 'deco-sky', K.back);
    const clouds = K.pic(CLOUDS, 's-layer s-cloud', s);
    const sun = K.mk('div', 's-sun tap enter', s);
    K.pic(RAYS, 'rays', sun);
    K.pic(SUN, '', sun);
    const sea = K.mk('div', 's-sea', s);   // 海と、海に浮かぶ舟は一緒にずらす
    K.pic(SEA, '', sea);
    const boat = K.mk('div', 's-boat tap', sea);
    K.pic(BOAT, '', boat);
    K.pic(SAND, 's-layer', s);
    K.mk('div', 's-foam', s);
    const gull = K.mk('div', 's-gull', s);
    K.pic(GULL, '', gull);
    K.pic(UMB, 's-umb enter', s);
    const castle = K.mk('div', 's-castle tap enter', s);
    K.pic(CASTLE, '', castle);
    const crab = K.mk('div', 's-crab tap', s);   // 歩く（外）・跳ねる（中）・はさみを振る（絵）を別の箱に（同じ箱だと動きが負ける）
    const crabR = K.mk('div', '', crab);
    K.pic(CRAB, '', crabR);
    const palm = K.mk('div', 's-palm tap enter', s);
    K.pic(PALM, '', palm);
    const ball = K.mk('div', 's-ball tap enter', s);
    K.pic(BALL, '', ball);
    K.pic(PALM, 'deco-side l', K.back);
    K.pic(UMB, 'deco-side r', K.back);
    K.fallers({up: true, n: 22, make: () => img(BUBBLE), dur: [22, 36], dx: [-40, 40], amp: [8, 20], r: [0, 0], sw: [2.8, 4.6], size: [10, 22]});
    K.depth([[clouds, 0.32], [sea, 0.12]]);
    K.lightCards();

    const at = (el, fy) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * (fy ?? 0.3)]; };
    const burst = (kind, x, y) => {
      if (kind === 'big') K.spray(x, y, {n: 12, make: i => img(BALLS[i % BALLS.length]), dist: 80, size: 18, dur: 1000, gravity: 60, spread: Math.PI * 1.2, angle: -Math.PI / 2, easing: 'steps(12)'});
      else if (kind === 'puff') K.spray(x, y, {n: 9, make: () => img(SANDB), dist: 36, size: 14, dur: 900, gravity: 40, easing: 'steps(10)', end: 0.7});
      else K.spray(x, y, {n: 5, make: i => img(BALLS[(i * 3) % BALLS.length]), dist: 40, size: 13, dur: 700, gravity: 26, spread: Math.PI, angle: -Math.PI / 2, easing: 'steps(8)'});
    };
    const flyGull = () => { gull.classList.remove('go'); gull.style.animation = 'none'; void gull.offsetWidth; gull.style.animation = ''; gull.classList.add('go'); };
    crab.onclick = () => { K.react(crabR, 'r-hop'); burst('small', ...at(crab)); };
    ball.onclick = () => { K.react(ball, 'r-jump'); burst('small', ...at(ball, 0.1)); };
    castle.onclick = () => { K.react(castle, 'r-wiggle'); burst('big', ...at(castle, 0.1)); };
    palm.onclick = () => { K.react(palm, 'r-wiggle'); };
    sun.onclick = () => { K.react(sun, 'r-spin'); burst('small', ...at(sun, 0.5)); };
    boat.onclick = () => { K.spray(...at(boat, 0.8), {n: 6, make: () => img(BUBBLE), dist: 34, size: 12, dur: 900, gravity: 20, spread: Math.PI, angle: -Math.PI / 2, easing: 'steps(8)'}); };
    return {
      burst,
      poke: () => K.react(ball, 'r-jump'),
      view: flyGull,
      cheer(level) {
        K.react(crabR, 'r-hop');
        K.react(ball, 'r-jump');
        K.spray(...at(castle.offsetParent ? castle : crab, 0.1), {n: 16, make: i => img(BALLS[i % BALLS.length]), dist: 110, size: 20, dur: 1300, gravity: 80, spread: Math.PI, angle: -Math.PI / 2, easing: 'steps(14)'});
        if (level > 1) {
          flyGull();
          for (let k = 0; k < 3; k++) setTimeout(() => K.spray(innerWidth * K.rnd(0.15, 0.85), innerHeight * K.rnd(0.2, 0.5), {n: 14, make: i => img(BALLS[i % BALLS.length]), dist: 100, size: 18, dur: 1200, gravity: 70, easing: 'steps(12)'}), k * 300);
        }
      }
    };
  }
});
})();
