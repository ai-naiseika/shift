/* 冬：雪の夜の街角（12/25 まではネオンのクリスマス、12/26〜2月は雪の夜の街だけ）。画面ぜんたいを夜のガラスとネオン管で作り替える。
   ステージ＝遠くのビル街・手前の建物・雪の道を層に分け、スクロールで少しずつずらす。題字は壁に灯るネオン看板。
   表の部品＝夜のガラスの板。帯とシフトは役割の色に光る管、足りないマスは赤くゆっくり脈打つ。
   にじむ光は絵に焼き、動きは transform と opacity だけ（成果物の基本 2. 動き）。窓は開いた時に決まった乱数で作る（ファイルを軽く） */
(() => {
const C = {pink: '#ff4fa3', cyan: '#3fe3ff', green: '#43ff8e', yellow: '#ffe45c', red: '#ff3a4f', white: '#fff3d6', violet: '#b98cff', amber: '#ffb547', orange: '#ff9b3d'};
const enc = s => 'data:image/svg+xml,' + encodeURIComponent(s);
const GLOW = '<filter id="g" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>';
const svgx = (w, h, defs, body, par) => enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${par ? ` preserveAspectRatio="${par}"` : ''}><defs>${GLOW}${defs}</defs>${body}</svg>`);
const svg = (w, h, body) => svgx(w, h, '', body);
const tube = (d, c, w = 3) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${c}" stroke-width="${(w * 3).toFixed(1)}" opacity=".5" filter="url(#g)"/><path d="${d}" stroke="${c}" stroke-width="${w}"/><path d="${d}" stroke="#fff" stroke-width="${(w * 0.36).toFixed(2)}" opacity=".85"/></g>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${(r * 2.6).toFixed(1)}" fill="${c}" opacity=".45" filter="url(#g)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.3).toFixed(1)}" r="${(r * 0.42).toFixed(1)}" fill="#fff" opacity=".9"/>`;
const ring = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const f0 = v => v.toFixed(0);
// 年が明けてもツリーやそりが出ていると季節外れに見えるので、12/26〜2月はクリスマスの物を外す。
// 3〜11月に冬を選んだ時は、見本としてクリスマスの版を見せる
const XMAS = (() => { const d = new Date(), m = d.getMonth() + 1; return !(m <= 2 || (m === 12 && d.getDate() >= 26)); })();
function starPath(cx, cy, R, r, n) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R;
    d += (i ? 'L' : 'M') + (cx + Math.cos(a) * q).toFixed(1) + ' ' + (cy + Math.sin(a) * q).toFixed(1);
  }
  return d + 'Z';
}

// ---- マスコット（時計の子）：体・目・口（にこにこ／しょんぼり）を別の絵に ----
const MASCOT = {
  body: svg(100, 100,
    tube('M17 37A9 9 0 0 1 31 25', C.cyan, 3) + tube('M69 25A9 9 0 0 1 83 37', C.cyan, 3) +
    `<circle cx="50" cy="56" r="27" fill="${C.cyan}" opacity=".07"/>` + tube(ring(50, 56, 28), C.cyan, 3.2) +
    tube('M50 32v3M50 77v3M26 56h3M71 56h3', C.cyan, 1.5) +
    dot(35, 62, 2.2, C.pink) + dot(65, 62, 2.2, C.pink) +
    tube('M40 83L36 92M60 83L64 92', C.cyan, 2.6) +
    (XMAS ? tube('M36 31Q45 7 71 10Q64 20 64 29', C.red, 3) + tube('M33 33Q50 25 68 31', C.white, 3.4) + dot(73, 10, 3.2, C.white)
      : tube('M35 32Q36 14 51 13Q66 14 67 30', C.violet, 3) + tube('M44 15.5Q43 23 43 29M51 13V28M58 15.5Q59 23 59 29', C.violet, 1.2) + tube('M33 33Q50 25 68 31', C.cyan, 3.4) + dot(51, 9, 3.4, C.pink))),
  eyes: svg(100, 100, tube('M42 49v7M58 49v7', C.white, 2.8)),
  happy: svg(100, 100, tube('M43 64Q50 71 57 64', C.pink, 2.3)),
  worried: svg(100, 100, tube('M45 68Q50 63.5 55 68', C.pink, 2.2) + tube('M37.5 47.5L45 44.5M62.5 47.5L55 44.5', C.white, 1.6) + dot(70, 44, 1.8, C.cyan))
};

// ---- ステージの層 ----
const WIN = ['#ffd36b', '#ffe7a3', '#7fe7ff', '#ff9bd2', '#ffd36b'];
const FAR = (() => {   // 遠くのビル街：もやの中の小さな窓
  const R = rng(11);
  let x = -10, s = '';
  while (x < 1210) {
    const w = 34 + R() * 62, h = 62 + R() * 86, top = 220 - h;
    s += `<rect x="${f0(x)}" y="${f0(top)}" width="${f0(w)}" height="${f0(h)}" fill="url(#fb)"/>`;
    if (R() < 0.3) s += `<rect x="${f0(x + w / 2 - 1)}" y="${f0(top - 14)}" width="2" height="14" fill="#2c2766"/><circle cx="${f0(x + w / 2)}" cy="${f0(top - 15)}" r="2" fill="#ff4f6d"/>`;
    for (let yy = top + 8; yy < 206; yy += 10) for (let xx = x + 5; xx < x + w - 6; xx += 8)
      if (R() < 0.26) s += `<rect x="${f0(xx)}" y="${f0(yy)}" width="3" height="4" fill="${WIN[Math.floor(R() * WIN.length)]}" opacity="${(0.4 + R() * 0.45).toFixed(2)}"/>`;
    x += w + 2 + R() * 8;
  }
  return svgx(1200, 220,
    `<linearGradient id="fb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2563"/><stop offset="1" stop-color="#1c1946"/></linearGradient>` +
    `<linearGradient id="hz" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#2a2468" stop-opacity="0"/><stop offset="1" stop-color="#3a2f7e" stop-opacity=".75"/></linearGradient>`,
    s + `<rect width="1200" height="220" fill="url(#hz)"/>`, 'xMinYMax slice');
})();
const BLINKS = [[], []];
const NEAR = (() => {   // 手前の建物：雪の積もった縁・あたたかい窓。左の建物の上の方は、題字の看板のために窓を空ける
  const R = rng(23);
  let s = '', glow = '';   // 窓の光は、窓ごとにぼかさず、最後にまとめて1回ぼかす（描く時間を短く）
  const bld = (x, w, top, clearTo) => {
    s += `<rect x="${x}" y="${top}" width="${w}" height="${220 - top}" fill="url(#nb)"/>`;
    for (let yy = top + 6; yy < 220; yy += 9) s += `<path d="M${x} ${yy}H${x + w}" stroke="#ffffff" stroke-opacity=".03"/>`;
    s += `<path d="M${x - 3} ${top}Q${x + w * 0.3} ${top - 6} ${x + w * 0.6} ${top - 3}T${x + w + 3} ${top}V${top + 4}H${x - 3}Z" fill="#e9e6ff" opacity=".9"/>`;
    for (let yy = Math.max(top + 16, clearTo); yy < 196; yy += 24) for (let xx = x + 14; xx < x + w - 20; xx += 26) {
      const on = R() < 0.55, c = R() < 0.8 ? '#ffcf73' : '#8fe9ff';
      s += `<rect x="${xx}" y="${yy}" width="12" height="15" rx="1.5" fill="${on ? c : '#232048'}" opacity="${on ? 0.82 : 1}"/>`;
      if (on) glow += `<rect x="${xx - 3}" y="${yy - 3}" width="18" height="21" rx="4" fill="${c}" opacity=".22"/>`;
      s += `<path d="M${xx - 2} ${yy + 16}h16" stroke="#e9e6ff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>`;
      if (R() < 0.12) BLINKS[BLINKS[0].length <= BLINKS[1].length ? 0 : 1].push([xx, yy, c]);
    }
  };
  bld(-6, 318, 20, 104);
  bld(340, 140, 96, 0);
  bld(500, 108, 128, 0);
  bld(870, 340, 52, 0);
  return svgx(1200, 220, `<linearGradient id="nb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#191538"/><stop offset="1" stop-color="#100d26"/></linearGradient>`, s + `<g filter="url(#g)">${glow}</g>`, 'xMinYMax slice');
})();
const BLINK = BLINKS.map(list => svgx(1200, 220, '', `<g filter="url(#g)">${list.map(([x, y, c]) => `<rect x="${x - 4}" y="${y - 4}" width="20" height="23" rx="5" fill="${c}" opacity=".5"/>`).join('')}</g>` + list.map(([x, y]) => `<rect x="${x}" y="${y}" width="12" height="15" rx="1.5" fill="#fff6d8"/>`).join(''), 'xMinYMax slice'));
const GROUND = (() => {
  const R = rng(5);
  let sp = '';
  for (let i = 0; i < 70; i++) sp += `<circle cx="${f0(R() * 1200)}" cy="${f0(200 + R() * 18)}" r="${(0.6 + R() * 1.2).toFixed(1)}" fill="#fff" opacity="${(0.5 + R() * 0.5).toFixed(2)}"/>`;
  return svgx(1200, 220, `<linearGradient id="sn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1eeff"/><stop offset="1" stop-color="#a9a1e0"/></linearGradient>`,
    `<ellipse cx="1000" cy="212" rx="160" ry="10" fill="${C.pink}" opacity=".35" filter="url(#g)"/><ellipse cx="380" cy="214" rx="140" ry="8" fill="${C.cyan}" opacity=".28" filter="url(#g)"/>` +
    `<path d="M0 198Q160 186 330 194T680 192T1000 190T1200 194V220H0Z" fill="url(#sn)"/>` + sp, 'xMinYMax slice');
})();

// ---- ネオンの看板・ツリー・そり（12/26〜2月は、雪だるま・流れ星）----
// 書体は素材の台帳にある名前だけ（Office 付属の Brush Script MT などは使ってよいか確かめていない）。iPhone・Mac は cursive で手書きの書体になる
const FONT = `'Segoe Script','Dancing Script',cursive`;
const [SIGN_WORD, SIGN_X, SIGN_LEN] = XMAS ? ['Merry Christmas', 30, 300] : ['Snowy Night', 65, 230];
const signText = more => `<text x="${SIGN_X}" y="47" textLength="${SIGN_LEN}" lengthAdjust="spacingAndGlyphs" font-family="${FONT}" font-size="42" font-style="italic" ${more}>${SIGN_WORD}</text>`;
const SIGN = svg(360, 74, signText(`fill="${C.pink}" filter="url(#g)" opacity=".9"`) + signText(`fill="${C.pink}"`) + signText('fill="#ffe0ef" opacity=".55"') + tube('M70 62Q180 72 290 60', C.cyan, 2));
const TREE_LINE = 'M70 16L44 58Q56 54 60 58L30 98Q48 92 56 98L16 146Q70 136 124 146L84 98Q92 92 110 98L80 58Q84 54 96 58Z';
const TREE = svg(140, 190, `<path d="${TREE_LINE}" fill="${C.green}" opacity=".1"/>` + tube(TREE_LINE, C.green, 3) +
  tube('M60 146V172H80V146', C.orange, 3) + tube('M50 70Q70 80 90 66M36 112Q70 126 104 108', C.pink, 2));
const ORN = [
  svg(140, 190, dot(56, 66, 3.4, C.pink) + dot(80, 92, 3.4, C.pink) + dot(42, 124, 3.4, C.pink) + dot(96, 128, 3.4, C.pink)),
  svg(140, 190, dot(76, 48, 3.4, C.cyan) + dot(62, 102, 3.4, C.cyan) + dot(90, 116, 3.4, C.cyan) + dot(48, 86, 3.4, C.cyan)),
  svg(140, 190, dot(86, 78, 3.4, C.yellow) + dot(56, 90, 3.4, C.yellow) + dot(70, 134, 3.4, C.yellow) + dot(66, 40, 3.4, C.yellow))];
const STAR = svg(40, 40, tube(starPath(20, 21, 15, 6.5, 5), C.yellow, 2.6));
const GIFTS = svg(90, 60,
  tube('M6 26H40V56H6Z', C.pink, 2.6) + tube('M23 26V56M6 38H40', C.white, 1.8) +
  tube('M23 26Q14 14 10 22Q14 27 23 26Q32 14 36 22Q32 27 23 26', C.white, 1.8) +
  tube('M48 36H82V56H48Z', C.cyan, 2.6) + tube('M65 36V56', C.yellow, 1.8) +
  tube('M65 36Q58 27 55 33Q58 37 65 36Q72 27 75 33Q72 37 65 36', C.yellow, 1.8));
const deerLine = o => tube(`M${112 + o} 34Q${112 + o} 26 ${122 + o} 26H${140 + o}Q${146 + o} 26 ${146 + o} 33Q${146 + o} 38 ${140 + o} 38H${120 + o}Q${112 + o} 38 ${112 + o} 34Z` +
  `M${144 + o} 27L${150 + o} 19M${118 + o} 38L${110 + o} 46M${124 + o} 38L${128 + o} 47M${136 + o} 38L${134 + o} 47M${142 + o} 37L${150 + o} 44`, '#9fe9ff', 2.2) +
  tube(ring(153 + o, 16, 4), '#9fe9ff', 2.2) + tube(`M${151 + o} 12L${148 + o} 4M${155 + o} 12L${160 + o} 5`, C.orange, 1.8);
const SLEIGH = svg(220, 66,
  tube('M18 24Q14 10 28 8Q36 12 32 24', C.violet, 2.2) + tube('M14 40L20 24H70L78 40Z', C.red, 2.6) +
  tube('M8 50Q6 56 14 58H84Q94 58 96 50M24 40V58M66 40V58', C.yellow, 2) +
  tube(ring(48, 16, 6), C.white, 2.2) + tube('M41 12Q47 0 59 7', C.red, 2.4) + dot(59, 7, 1.8, C.white) +
  tube('M52 26L84 30', C.red, 2.2) + tube('M80 30L162 30', C.white, 1.1) + deerLine(0) + deerLine(50) + dot(208, 17, 2.4, C.red));
// 雪だるま：ツリーと同じ箱に収め、ボタンを飾りの玉と同じ組（o0〜o2）にして、押した時の遊びを同じに
const ICE = '#bfefff';
const SNOWMAN = svg(140, 190, `<g fill="#17143c"><circle cx="70" cy="140" r="33"/><circle cx="70" cy="84" r="21"/></g><g fill="${ICE}" opacity=".1"><circle cx="70" cy="140" r="33"/><circle cx="70" cy="84" r="21"/></g>` +
  tube(ring(70, 140, 34), ICE, 3) + tube(ring(70, 84, 22), ICE, 3) +
  tube('M38 128L15 109M23 116L17 123M102 128L125 109M117 116L123 123', C.amber, 2.2) +
  tube('M47 63H93M55 63V41H85V63', C.violet, 2.6) + tube('M55 57H85', C.pink, 2) +
  tube('M70 87L85 90L70 93', C.orange, 2) + tube('M61 96Q70 101 79 96', C.pink, 1.8) +
  tube('M49 103Q70 112 91 103M80 108Q85 117 81 127', C.red, 2.6) +
  dot(62, 80, 1.9, '#fff') + dot(78, 80, 1.9, '#fff') + tube('M24 176Q70 167 116 176', '#e9e6ff', 1.6));
const BUTTONS = [[130, C.pink], [146, C.cyan], [160, C.yellow]].map(([y, c]) => svg(140, 190, dot(70, y, 3.4, c)));
const FLAKE = svg(40, 40, tube('M20 5V35M7 12.5L33 27.5M7 27.5L33 12.5M16 8L20 12L24 8M16 32L20 28L24 32', '#9fe9ff', 2));
const SHOOT = svg(220, 66, tube('M12 30Q100 36 186 46', C.cyan, 1) + tube('M90 38Q140 42 186 46', C.yellow, 1.8) + tube(starPath(197, 47, 11, 4.6, 5), C.yellow, 2.4));
const SPARK = {};
for (const [k, c] of Object.entries(C))
  SPARK[k] = svg(40, 40, `<path d="M20 3Q22.5 17.5 37 20Q22.5 22.5 20 37Q17.5 22.5 3 20Q17.5 17.5 20 3Z" fill="${c}" filter="url(#g)" opacity=".8"/><path d="M20 6Q22 18 34 20Q22 22 20 34Q18 22 6 20Q18 18 20 6Z" fill="${c}"/><circle cx="20" cy="20" r="2.4" fill="#fff"/>`);

// ---- 見出しの絵（ネオンの線の絵）----
const ICON = {
  cal: svg(26, 26, tube('M5 7H21V21H5ZM5 11H21M9 4V8M17 4V8', C.cyan, 1.7) + dot(10, 15, 1, C.cyan) + dot(16, 15, 1, C.pink)),
  time: svg(26, 26, tube(ring(13, 13, 8.5) + 'M13 8.5V13L16.5 15', C.pink, 1.8)),
  grid: svg(26, 26, tube('M4 6H22V20H4ZM4 11H22M4 15.5H22M10 6V20M16 6V20', C.green, 1.5)),
  bell: svg(26, 26, tube('M7 18Q8 16 8 11Q8 6 13 6Q18 6 18 11Q18 16 19 18ZM11 21Q13 23 15 21', C.amber, 1.7)),
  chart: svg(26, 26, tube('M6 21V13M11 21V8M16 21V11M21 21V5M4 21H22', C.violet, 1.8)),
  people: svg(26, 26, tube(ring(10, 9, 3.2) + ring(17.5, 10, 2.6) + 'M4 20Q4 14 10 14Q16 14 16 20M15 15Q22 13.5 22 20', C.cyan, 1.6)),
  link: svg(26, 26, tube('M11 15L15 11M9.5 12.5L7 15Q5 17.5 7.5 20Q10 22 12.5 19.5L15 17M17 13.5L19.5 11Q21.5 8.5 19 6Q16.5 4 14 6.5L11.5 9', C.yellow, 1.7))
};
const icoCss = Object.entries(ICON).map(([k, v]) => `.th-winter h2[data-ico=${k}]::before{background-image:url("${v}")}`).join('\n');

DECO.add('winter', {
  mascot: MASCOT,
  css: `
html:has(body.th-winter){color-scheme:dark}
body.th-winter{background:#0c0a1e;color:#ecebff;--ink:#ecebff;--sub:#aaa5d8;--line:rgba(255,255,255,.1);--accent:#ff4fa3;--short:#ff3b5c;--ok:#43ff8e;--warn:#ffb547;--over:#3fe3ff}
.th-winter .deco-sky{background:radial-gradient(ellipse 80% 50% at 50% 0%,#241d55 0%,transparent 70%),linear-gradient(180deg,#120f2e 0%,#0b091b 100%)}
.th-winter [data-ri="0"]{--rc:#3fe3ff}.th-winter [data-ri="1"]{--rc:#ffb547}.th-winter [data-ri="2"]{--rc:#b98cff}.th-winter [data-ri="-1"]{--rc:#9aa3ad}
/* ステージ */
body.th-winter .stage{height:224px;background:linear-gradient(180deg,#0e0b26 0%,#1d1750 62%,#2f2672 100%);border-radius:20px;box-shadow:0 14px 34px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.07)}
.th-winter .w-layer{left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:left bottom;will-change:transform}
.th-winter .w-stars{left:0;top:0;width:100%;height:70%;background-image:radial-gradient(1.2px 1.2px at 12% 22%,#fff,transparent),radial-gradient(1px 1px at 33% 12%,#fff,transparent),radial-gradient(1.4px 1.4px at 52% 30%,#fff,transparent),radial-gradient(1px 1px at 68% 10%,#fff,transparent),radial-gradient(1.2px 1.2px at 84% 26%,#fff,transparent),radial-gradient(1px 1px at 92% 8%,#fff,transparent),radial-gradient(1px 1px at 44% 6%,#fff,transparent);opacity:.8}
.th-winter .w-moon{right:31%;top:16px;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 38% 36%,#fffbe8 0 40%,#f4e7b8 62%,#e9d79a 100%);box-shadow:0 0 22px rgba(255,240,190,.55),0 0 60px rgba(255,240,190,.25)}
.th-winter .w-blink{animation:w-win 7s steps(1) infinite}
.th-winter .w-blink.b{animation-duration:11s;animation-delay:-5s}
@keyframes w-win{0%,48%{opacity:0}49%,100%{opacity:1}}
.th-winter .stage h1{color:#fff;padding:4px 14px 6px;margin:4px 0 0;border:2px solid #ff4fa3;border-radius:14px;background:rgba(20,16,46,.55);box-shadow:0 0 10px rgba(255,79,163,.8),inset 0 0 12px rgba(255,79,163,.45);text-shadow:0 0 3px #fff,0 0 10px #3fe3ff,0 0 22px rgba(63,227,255,.9);letter-spacing:.06em;animation:w-on 1.6s steps(1) both}
.th-winter .stage h1 small{color:#ffe0ef;text-shadow:0 0 8px #ff4fa3}
@media (min-width:641px){.th-winter .stage h1{font-size:26px}}
@keyframes w-on{0%{opacity:.15}12%{opacity:.9}16%{opacity:.25}24%{opacity:1}30%{opacity:.5}36%,100%{opacity:1}}
/* 同じ要素に濃さの動きを2つ重ねると、ブラウザは合成で動かせず毎コマ描き直す（パソコンの大きさで主スレッド 80%）。灯る＝外の箱・点滅＝中の絵に分ける */
.th-winter .w-sign{left:33%;top:12px;width:300px;animation:w-on 2s steps(1) .6s both}
.th-winter .w-sign img{animation:w-flicker 11s steps(1) 3s infinite}
@keyframes w-flicker{0%,61%,63%,65%,100%{opacity:1}62%{opacity:.25}64%{opacity:.6}}
.th-winter .w-tree{right:150px;bottom:6px;width:132px;height:179px}
.th-winter .w-tree img{position:absolute;left:0;top:0;width:100%}
.th-winter .w-tree .star{width:30%;left:35%;top:-6%;animation:w-twk 2.4s ease-in-out infinite}
.th-winter .w-tree .o0{animation:w-blink 1.8s ease-in-out infinite}
.th-winter .w-tree .o1{animation:w-blink 1.8s ease-in-out -.6s infinite}
.th-winter .w-tree .o2{animation:w-blink 1.8s ease-in-out -1.2s infinite}
.th-winter .w-tree.party .o0,.th-winter .w-tree.party .o1,.th-winter .w-tree.party .o2{animation-duration:.32s}
.th-winter .w-tree.party .star{animation:d-spin .9s linear 3}
@keyframes w-twk{0%,100%{opacity:.35;transform:scale(.75)}50%{opacity:1;transform:scale(1)}}
@keyframes w-blink{0%,100%{opacity:.3}50%{opacity:1}}
.th-winter .w-gifts{right:262px;bottom:6px;width:78px}
.th-winter .w-mascot{right:22px;bottom:8px;width:112px}
.th-winter .deco-mascot .m-happy,.th-winter .deco-mascot .m-worried{transition:opacity .35s}
.th-winter .w-sleigh{left:0;top:4px;width:170px;animation:w-fly 30s linear -22s infinite}
.th-winter .w-sleigh.go{animation:w-fly 30s linear 0s infinite}
@keyframes w-fly{0%{transform:translate(-240px,16px)}12%{transform:translate(32vw,0)}24%{transform:translate(66vw,12px)}36%{transform:translate(104vw,-2px)}36.1%,100%{transform:translate(104vw,-2px)}}
.th-winter .w-shoot{left:0;top:2px;width:150px;animation:w-shoot 19s linear -9s infinite}
.th-winter .w-shoot.go{animation:w-shoot 19s linear 0s infinite}
@keyframes w-shoot{0%{transform:translate(-240px,0)}13%{transform:translate(104vw,70px)}13.1%,100%{transform:translate(104vw,70px)}}
.th-winter .w-flake{left:0;top:0;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95) 0 22%,rgba(255,255,255,.35) 46%,transparent 70%);animation:w-drift var(--d) linear var(--dl) infinite;will-change:transform}
@keyframes w-drift{from{transform:translate(var(--x0),-30px)}to{transform:translate(var(--x1),250px)}}
.th-winter .deco-sw{background:rgba(12,10,30,.62);padding:4px 6px;border-radius:999px;box-shadow:0 0 0 1px rgba(255,255,255,.1)}
.th-winter .deco-sw .lab{color:#c9c4ee;margin-left:4px}
.th-winter .deco-sw button{background:rgba(12,10,30,.6);border-color:rgba(255,255,255,.3);color:#f1efff}
.th-winter .deco-sw button[aria-pressed=true]{background:#ff4fa3;border-color:#ff8ac6;box-shadow:0 0 10px rgba(255,79,163,.7)}
.th-winter .deco-say{background:#1c1844;color:#fff;border:1.5px solid #ff4fa3;box-shadow:0 0 16px rgba(255,79,163,.55);right:146px;top:16px}
.th-winter .deco-say::after{border-left-color:#ff4fa3}
.th-winter .snow{display:block;border-radius:50%;background:radial-gradient(circle,#fff 0 30%,rgba(255,255,255,.45) 45%,transparent 70%)}
.th-winter .deco-side{display:none}
/* 画面の切りかえ */
.th-winter .viewsw{background:rgba(255,255,255,.05);padding:4px;border-radius:16px;border:1px solid rgba(255,255,255,.1);max-width:460px}
.th-winter .viewsw button{border:0;background:transparent;color:#cfcaf5}
.th-winter .viewsw button[aria-pressed=true]{background:linear-gradient(180deg,#ff6bb5,#ff3d98);color:#fff;box-shadow:0 0 14px rgba(255,79,163,.6)}
/* 板（カード） */
.th-winter main>section.card{background:linear-gradient(180deg,rgba(38,32,82,.94),rgba(21,18,48,.96));border:1px solid rgba(255,255,255,.09);border-radius:18px;box-shadow:0 12px 30px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.07);position:relative;--nc:#ff4fa3}
.th-winter main>section.card::before{content:"";position:absolute;left:22px;right:22px;top:-1px;height:2px;border-radius:2px;background:var(--nc);box-shadow:0 0 8px var(--nc),0 0 18px var(--nc);opacity:0}
.th-winter main>section.card.lit::before{animation:w-on 1.2s steps(1) forwards}
.th-winter main>section.card:has(h2[data-ico=cal]){--nc:#3fe3ff}
.th-winter main>section.card:has(h2[data-ico=time]){--nc:#ff4fa3}
.th-winter main>section.card:has(h2[data-ico=grid]){--nc:#43ff8e}
.th-winter main>section.card:has(h2[data-ico=bell]){--nc:#ffb547}
.th-winter main>section.card:has(h2[data-ico=chart]){--nc:#b98cff}
.th-winter main>section.card:has(h2[data-ico=people]){--nc:#3fe3ff}
.th-winter main>section.card:has(h2[data-ico=link]){--nc:#ffe45c}
.th-winter main>section#staffView{--nc:#3fe3ff}
.th-winter h2{color:#fff;letter-spacing:.03em}
.th-winter h2[data-ico]{display:flex;align-items:center;gap:8px}
.th-winter h2[data-ico]::before{content:"";flex:none;width:24px;height:24px;background:center/contain no-repeat}
${icoCss}
.th-winter main>p.band{background:rgba(255,228,92,.07);border:1px solid rgba(255,228,92,.5);color:#efe9c8;border-radius:14px;box-shadow:inset 0 0 18px rgba(255,228,92,.08)}
.th-winter main>p.band b{color:#ffe45c;text-shadow:0 0 8px rgba(255,228,92,.6)}
.th-winter .legend,.th-winter .bar label,.th-winter .mytotal{color:#aaa5d8}
.th-winter footer{color:#9792c9}
.th-winter footer a{color:#7fdcff}
/* ボタン・入力 */
.th-winter :where(button:not(.deco-mascot):not(.dh)){background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.2);color:#ecebff;border-radius:12px;transition:border-color .15s,box-shadow .15s,background-color .15s}
.th-winter :where(button:not(.deco-mascot):not(.dh)):hover{border-color:#3fe3ff;box-shadow:0 0 0 1px rgba(63,227,255,.35),0 0 12px rgba(63,227,255,.3)}
.th-winter :where(button:not(.deco-mascot):not(.dh)):active{background:rgba(63,227,255,.2)}
.th-winter .daytabs button[aria-pressed=true]{background:linear-gradient(180deg,#ff6bb5,#ff3d98);border-color:#ff8ac6;color:#fff;box-shadow:0 0 12px rgba(255,79,163,.6)}
.th-winter input,.th-winter select,.th-winter #budget{background:rgba(8,6,24,.55);border:1px solid rgba(255,255,255,.2);color:#ecebff;border-radius:10px}
.th-winter input:focus,.th-winter select:focus{outline:none;border-color:#3fe3ff;box-shadow:0 0 0 3px rgba(63,227,255,.25)}
.th-winter select option{background:#1b1740;color:#ecebff}
.th-winter .week{color:#fff}
.th-winter .sums .big{color:#fff;text-shadow:0 0 12px rgba(255,228,92,.55);font-variant-numeric:tabular-nums}
.th-winter #budgetDiff.in{color:#43ff8e;text-shadow:0 0 8px rgba(67,255,142,.45)}
.th-winter #budgetDiff.over{color:#ffb547;text-shadow:0 0 8px rgba(255,181,71,.5)}
/* 月のカレンダー */
.th-winter .cal .wd{color:#8f89c4}.th-winter .cal .wd.sat{color:#7fdcff}.th-winter .cal .wd.sun{color:#ff8aa8}
.th-winter .cal-day{background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09);color:#ecebff;border-radius:12px}
.th-winter .cal-day:hover{border-color:rgba(63,227,255,.7);box-shadow:0 0 12px rgba(63,227,255,.3)}
.th-winter .cal-day .cn{color:#aaa5d8}
.th-winter .cal-day .cn b{color:#ff7d95;text-shadow:0 0 6px rgba(255,59,92,.8)}
.th-winter .cal-day .strip{height:6px;border-radius:4px}
.th-winter .cal-day .strip i{background:#2ad884;opacity:.75}
.th-winter .cal-day .strip i.short{background:#ff3b5c;opacity:1;box-shadow:0 0 5px #ff3b5c}
.th-winter .cal-day .strip i.none{background:rgba(255,255,255,.13);opacity:1}
.th-winter .cal-day.today{border-color:#ffe45c;box-shadow:0 0 0 1px #ffe45c,0 0 14px rgba(255,228,92,.35)}
.th-winter .cal-day.today .dn::after{color:#ffe45c}
.th-winter .cal-day.sel{outline:2px solid #ff4fa3;outline-offset:1px;box-shadow:0 0 16px rgba(255,79,163,.55)}
.th-winter .cal-day.blank .cn{color:#8f89c4}
/* 時間帯の表 */
.th-winter .tl-name{background:#1e1a46;color:#ecebff}
.th-winter .tl-name small{color:#9a95cc}
.th-winter .tl-row{border-bottom-color:rgba(255,255,255,.07)}
.th-winter .tl-row:not(.tl-head):not(.tl-count) .tl-track{background:repeating-linear-gradient(90deg,transparent 0,transparent calc(var(--col) - 1px),rgba(255,255,255,.07) calc(var(--col) - 1px),rgba(255,255,255,.07) var(--col))}
.th-winter .tl-track.offwish{background-color:rgba(255,255,255,.035)}
.th-winter .tl-hour{color:#8f89c4;border-left-color:rgba(255,255,255,.08)}
.th-winter .tl-bar,.th-winter .shift{background:linear-gradient(180deg,color-mix(in srgb,var(--rc) 38%,#120f2c),color-mix(in srgb,var(--rc) 16%,#120f2c)) !important;border:1.5px solid var(--rc);box-shadow:0 0 10px color-mix(in srgb,var(--rc) 60%,transparent),inset 0 0 8px color-mix(in srgb,var(--rc) 35%,transparent);color:#fff;text-shadow:0 0 6px color-mix(in srgb,var(--rc) 80%,transparent)}
.th-winter .tl-bar{border-radius:999px;padding:1px 14px 1px 12px;line-height:1.22}
.th-winter .tl-bar .grip{background:color-mix(in srgb,var(--rc) 45%,transparent);border-radius:0 999px 999px 0}
.th-winter .tl-bar.warn,.th-winter .shift.warn{border-color:#ffb547;box-shadow:0 0 0 2px #ffb547,0 0 16px #ffb547}
.th-winter .hc{background:rgba(42,216,132,.15);color:#c6ffe0;border-left:1px solid rgba(0,0,0,.3);position:relative}
.th-winter .hc small{color:#86d6aa}
.th-winter .hc.short{background:rgba(255,59,92,.3);color:#fff;box-shadow:inset 0 0 0 1.5px #ff3b5c;text-shadow:0 0 6px #ff3b5c}
.th-winter .hc.short small{color:#ffd0d8}
.th-winter .hc.short::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;box-shadow:0 0 14px 2px #ff3b5c;opacity:0;animation:w-pulse 2.4s ease-in-out infinite;pointer-events:none}
@keyframes w-pulse{50%{opacity:.85}}
.th-winter .hc.over{background:rgba(63,227,255,.16);color:#cbf6ff}
.th-winter .hc.over small{color:#9ad9e8}
.th-winter .hc.none{background:rgba(255,255,255,.035);color:#6f6a9c}
.th-winter .hc.none small{color:#6f6a9c}
.th-winter .tl-total .hc{background:rgba(255,255,255,.06);color:#ecebff}
.th-winter .card.flash{animation:w-flash 1.4s ease-out}
@keyframes w-flash{0%{box-shadow:0 0 0 3px #ff4fa3,0 0 30px rgba(255,79,163,.7)}100%{box-shadow:0 12px 30px rgba(0,0,0,.45)}}
/* 週の表・型 */
.th-winter .pattern{background:rgba(255,79,163,.1);border:1.5px solid #ff4fa3;color:#ffe0ef;box-shadow:0 0 10px rgba(255,79,163,.35);border-radius:12px}
.th-winter .grid thead th{background:#241f55;color:#d8d4ff}
.th-winter .grid thead th button.dh{color:#d8d4ff}
.th-winter .grid th.who{background:#1e1a46;color:#ecebff}
.th-winter .grid th.who small{color:#9a95cc}
.th-winter .grid th,.th-winter .grid td{border-color:rgba(255,255,255,.07)}
.th-winter .cell{background:rgba(255,255,255,.02)}
.th-winter .cell.offwish{background:repeating-linear-gradient(45deg,rgba(255,255,255,.025),rgba(255,255,255,.025) 6px,rgba(255,255,255,.07) 6px,rgba(255,255,255,.07) 12px)}
.th-winter .cell.offwish::before{color:#8f89c4}
.th-winter .cell.closed{background:rgba(0,0,0,.28)}
.th-winter .cell.over{outline-color:#3fe3ff;box-shadow:inset 0 0 18px rgba(63,227,255,.35)}
.th-winter .grid tfoot td{color:#aaa5d8}
.th-winter .ghost{box-shadow:0 0 26px rgba(255,79,163,.8)}
.th-winter .cov th{color:#8f89c4}
.th-winter .cov td{border-color:#1a1640}
.th-winter .cov td.ok{background:rgba(42,216,132,.3);color:#d7ffe9}
.th-winter .cov td.short{background:#ff3b5c;box-shadow:0 0 6px #ff3b5c}
.th-winter .cov td.over{background:rgba(63,227,255,.38);color:#eafcff}
.th-winter .cov td.closed{background:rgba(255,255,255,.05)}
.th-winter #alerts li{color:#ffcf7a}
.th-winter .none{color:#43ff8e}
.th-winter .person{background:rgba(255,255,255,.035);border-color:rgba(255,255,255,.1)}
.th-winter #compare th,.th-winter #compare td{border-bottom-color:rgba(255,255,255,.1)}
.th-winter #editor{background:rgba(20,17,46,.97);border-top:2px solid #ff4fa3;color:#ecebff;box-shadow:0 -8px 30px rgba(0,0,0,.55),0 -2px 18px rgba(255,79,163,.4)}
/* スタッフの画面 */
.th-winter .myday{background:linear-gradient(180deg,rgba(44,37,94,.9),rgba(26,22,58,.92));border:1px solid rgba(255,255,255,.1);border-radius:16px}
.th-winter .myday .mytime{color:#fff;text-shadow:0 0 6px #3fe3ff,0 0 18px rgba(63,227,255,.6);font-variant-numeric:tabular-nums}
.th-winter .myday .role{background:rgba(18,15,44,.6) !important;border:1.5px solid var(--rc);color:#fff;box-shadow:0 0 8px var(--rc)}
.th-winter .myday .todo li{border-top-color:rgba(255,255,255,.09)}
.th-winter .myday .todo li b{color:#ffe45c;text-shadow:0 0 6px rgba(255,228,92,.5)}
.th-winter .myday.off{background:rgba(255,255,255,.03);color:#8f89c4}
.th-winter .myday .with{color:#aaa5d8}
@media (max-width:900px){.th-winter .w-sign{display:none}}
@media (max-width:760px){.th-winter .w-gifts{display:none}}
@media (min-width:641px) and (max-height:520px){body.th-winter .stage{height:164px}.th-winter .w-tree{width:96px;height:130px}.th-winter .w-mascot{width:90px}.th-winter .w-sign{top:6px;width:240px}}
@media (max-width:640px){
  body.th-winter .stage{height:184px}
  .th-winter .w-tree{right:90px;width:98px;height:133px}
  .th-winter .w-mascot{right:4px;width:86px}
  .th-winter .w-moon{right:10px;top:10px;width:26px;height:26px}
  .th-winter .deco-say{right:96px;top:10px}
}
`,
  build(K) {
    const img = src => { const e = document.createElement('img'); e.src = src; e.alt = ''; return e; };
    const s = K.scene;
    K.mk('div', 'deco-sky', K.back);
    K.mk('div', 'w-stars', s);
    K.mk('div', 'w-moon', s);
    const far = K.pic(FAR, 'w-layer', s);
    const shoot = XMAS ? null : K.pic(SHOOT, 'w-shoot', s);   // 流れ星は手前のビルの向こうを流れる（そりは手前を飛ぶ）
    const near = K.pic(NEAR, 'w-layer', s);
    K.pic(BLINK[0], 'w-layer w-blink', s);
    K.pic(BLINK[1], 'w-layer w-blink b', s);
    const flyer = shoot || K.pic(SLEIGH, 'w-sleigh', s);
    K.pic(SIGN, '', K.mk('div', 'w-sign', s));
    K.pic(GROUND, 'w-layer', s);
    const tree = K.mk('div', XMAS ? 'w-tree tap enter' : 'w-tree w-sm tap enter', s);
    K.pic(XMAS ? TREE : SNOWMAN, '', tree);
    (XMAS ? ORN : BUTTONS).forEach((o, i) => K.pic(o, 'o' + i, tree));
    K.pic(XMAS ? STAR : FLAKE, 'star', tree);
    if (XMAS) K.pic(GIFTS, 'w-gifts enter', s);
    if (!K.calm()) for (let i = 0; i < (K.phone() ? 5 : 10); i++) {   // 手前をゆっくり落ちる、大きなぼけた雪
      const e = K.mk('i', 'w-flake', s), d = K.rnd(9, 16), sz = K.rnd(8, 20);
      e.style.cssText = `width:${f0(sz)}px;height:${f0(sz)}px;--d:${d.toFixed(1)}s;--dl:${(-K.rnd(0, d)).toFixed(1)}s;--x0:${K.rnd(0, 96).toFixed(0)}vw;--x1:${K.rnd(0, 96).toFixed(0)}vw;opacity:${K.rnd(0.35, 0.8).toFixed(2)}`;
    }
    K.fallers({n: 40, make: () => K.mk('i', 'snow'), dur: [16, 28], dx: [-70, 70], amp: [6, 18], r: [0, 0], sw: [2.6, 4.4], size: [3, 7]});
    K.depth([[far, 0.32], [near, 0.16]]);
    K.lightCards();   // 板が初めて画面に入った時に、ふちのネオンが灯る

    const cols = ['pink', 'cyan', 'yellow', 'green', 'white', 'violet'];
    const pick = i => img(SPARK[cols[i % cols.length]]);
    let partyTimer = 0;
    const party = () => { tree.classList.add('party'); clearTimeout(partyTimer); partyTimer = setTimeout(() => tree.classList.remove('party'), 2700); };
    const top = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.08]; };
    const fly = () => { flyer.classList.remove('go'); flyer.style.animation = 'none'; void flyer.offsetWidth; flyer.style.animation = ''; flyer.classList.add('go'); };
    const burst = (kind, x, y) => {
      if (kind === 'big') {
        K.spray(x, y, {n: 14, make: pick, dist: 95, size: 22, dur: 950, spin: 200});
        K.spray(x, y, {n: 8, make: () => img(SPARK.white), dist: 45, size: 12, dur: 700});
      } else if (kind === 'puff') K.spray(x, y, {n: 8, make: () => img(SPARK.violet), dist: 34, size: 14, dur: 1100, gravity: 70, end: 0.6});
      else K.spray(x, y, {n: 6, make: pick, dist: 42, size: 14, dur: 620, spin: 120});
    };
    tree.onclick = () => { party(); burst('big', ...top(tree)); };
    return {
      burst,
      poke: party,
      view: fly,
      cheer(level) {
        party();
        K.spray(...top(tree), {n: 18, make: pick, dist: 120, size: 22, dur: 1100, spin: 240});
        if (level > 1) {
          fly();
          for (let k = 0; k < 4; k++)
            setTimeout(() => K.spray(innerWidth * K.rnd(0.15, 0.85), innerHeight * K.rnd(0.15, 0.45), {n: 16, make: pick, dist: 110, size: 20, dur: 1200, spin: 200}), k * 280);
        }
      }
    };
  }
});
})();
