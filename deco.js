/* 季節の飾り（シフト表の見本）── 表と数字には触れず、外側に絵と動きを足す。外へ通信しない。
   季節の絵は deco-<季節>.js（選んだ季節の分だけ読む）。動かすのは transform と opacity だけ（主スレッドで描き直さない）。
   動きを減らす設定の端末では、漂う物・弾ける物・キャラの動きを出さない。 */
(() => {
'use strict';
const SEASONS = [['spring', '春'], ['summer', '夏'], ['autumn', '秋'], ['winter', '冬'], ['none', 'なし']];
const KEY = 'shift-deco';
const nowSeason = () => { const m = new Date().getMonth() + 1; return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'; };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = () => innerWidth < 700;
const rnd = (a, b) => a + Math.random() * (b - a);
const stage = document.getElementById('stage');
if (!stage) return;

function mk(tag, cls, parent) { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
const url = svg => 'data:image/svg+xml,' + encodeURIComponent(svg);
function pic(src, cls, parent, style) {
  const i = mk('img', cls, parent);
  i.src = src; i.alt = ''; i.draggable = false; i.decoding = 'async';
  if (style) Object.assign(i.style, style);
  return i;
}

const css = mk('style', '', document.head);
css.textContent = `
main{position:relative;z-index:1}
.stage{position:relative}
.deco-back,.deco-front{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:hidden;contain:strict}
.deco-back{z-index:0}
.deco-front{z-index:60}
.deco-front>*{position:absolute;left:0;top:0;will-change:transform,opacity}
.deco-sw{position:relative;z-index:3;display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-top:6px}
.deco-sw .lab{font-size:12px;color:var(--sub);margin-right:2px}
.deco-sw button{min-height:30px;min-width:36px;padding:0 9px;border-radius:999px;font-size:12.5px;line-height:1}
.deco-sw button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:#fff;font-weight:700}
.deco-sw button.now::after{content:"";display:inline-block;width:5px;height:5px;border-radius:50%;background:currentColor;margin-left:4px;vertical-align:2px;opacity:.7}
body.deco .stage{height:156px;border-radius:18px;overflow:hidden;padding:12px 16px;margin-bottom:12px;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start}
body.deco .stage h1{position:relative;z-index:3;margin:2px 0 0}
.deco-scene{position:absolute;left:0;top:0;width:100%;height:100%;z-index:1;pointer-events:none}
.deco-scene>*{position:absolute;pointer-events:none}
.deco-scene .tap{pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent}
.deco-scene img{display:block;width:100%;height:auto;user-select:none;-webkit-user-select:none}
.deco-mascot{border:0;background:none;padding:0;min-height:0;border-radius:50%;z-index:2}
.deco-mascot .idle{display:block;animation:d-bob 3.6s ease-in-out infinite}
.deco-mascot .layers{position:relative;aspect-ratio:1}
.deco-mascot .layers img,.deco-mascot .m-eyes{position:absolute;left:0;top:0;width:100%;height:100%}
.deco-mascot .m-eyes{display:block;will-change:transform}
.deco-mascot .m-eyes img{transform-origin:50% 54%}
.deco-mascot .m-worried{opacity:0}
.deco-mascot.m-sad .m-worried{opacity:1}
.deco-mascot.m-sad .m-happy{opacity:0}
.m-blink{animation:d-blink .16s ease-in-out}
@keyframes d-blink{50%{transform:scaleY(.08)}}
.deco-say{position:absolute;z-index:5;right:128px;top:12px;max-width:min(330px,62%);background:#fff;color:#26303a;border-radius:14px;padding:8px 12px;font-size:13.5px;line-height:1.5;box-shadow:0 4px 14px rgba(0,0,0,.18);pointer-events:none}
.deco-say::after{content:"";position:absolute;right:-7px;bottom:14px;border:7px solid transparent;border-left-color:#fff;border-right:0}
.deco-say[hidden]{display:none}
@keyframes d-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes d-jump{0%,100%{transform:translateY(0) scale(1)}25%{transform:translateY(-24px) scale(.96,1.05)}50%{transform:translateY(0) scale(1.1,.88)}68%{transform:translateY(-7px) scale(1)}84%{transform:translateY(0) scale(1.03,.97)}}
@keyframes d-wiggle{0%,100%{transform:rotate(0)}20%{transform:rotate(-12deg)}45%{transform:rotate(10deg)}70%{transform:rotate(-6deg)}}
@keyframes d-hop{0%,100%{transform:translateY(0)}30%{transform:translateY(-16px)}55%{transform:translateY(0)}75%{transform:translateY(-6px)}}
@keyframes d-pop{from{transform:scale(.2) translateY(30px);opacity:0}to{transform:none;opacity:1}}
@keyframes d-spin{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
.r-jump{animation:d-jump .8s ease-out}
.r-wiggle{animation:d-wiggle .7s ease-in-out}
.r-hop{animation:d-hop .7s ease-out 2}
.r-spin{animation:d-spin .8s cubic-bezier(.3,.1,.3,1)}
.deco-scene .enter{animation:d-pop .6s cubic-bezier(.2,.8,.3,1.2) both}
.deco-fall{position:absolute;left:0;top:0;will-change:transform;animation:d-fall var(--dur) linear var(--delay) infinite}
.deco-fall>*{display:block;will-change:transform;animation:d-sway var(--sw) ease-in-out var(--delay) infinite alternate}
@keyframes d-fall{from{transform:translate3d(var(--x),-14vh,0)}to{transform:translate3d(calc(var(--x) + var(--dx)),112vh,0)}}
.deco-fall.up{animation-name:d-rise}
@keyframes d-rise{from{transform:translate3d(var(--x),112vh,0)}to{transform:translate3d(calc(var(--x) + var(--dx)),-14vh,0)}}
.deco-sky{position:absolute;left:0;top:0;width:100%;height:100%}
@keyframes d-sway{from{transform:translateX(calc(var(--amp) * -1)) rotate(calc(var(--r) * -1))}to{transform:translateX(var(--amp)) rotate(var(--r))}}
.deco-side{position:absolute;bottom:0;display:none}
@media (min-width:1500px){.deco-side{display:block}}   /* 表の横に余白が十分ある時だけ（狭いと、板の縁から端だけのぞく） */
.stage.deco-off .deco-scene *{animation-play-state:paused !important}
@media (max-width:640px){
  body.deco .stage{height:136px;padding:10px 12px}
  .deco-sw .lab{display:none}
  .deco-sw{gap:3px}
  .deco-sw button{min-width:32px;padding:0 6px}
  .deco-say{right:96px;top:8px;font-size:12.5px;max-width:calc(100% - 112px)}
}
@media (prefers-reduced-motion:reduce){.deco-scene *,.deco-back *{animation:none !important}}
`;
const theme = mk('style', '', document.head);
const back = mk('div', 'deco-back'); back.setAttribute('aria-hidden', 'true'); document.body.prepend(back);
const front = mk('div', 'deco-front'); front.setAttribute('aria-hidden', 'true'); document.body.appendChild(front);
const scene = mk('div', 'deco-scene'); stage.prepend(scene);
const sw = mk('div', 'deco-sw', stage);
sw.setAttribute('role', 'group');
sw.setAttribute('aria-label', '季節の飾り');
mk('span', 'lab', sw).textContent = '季節の飾り';
for (const [k, label] of SEASONS) {
  const b = mk('button', k === nowSeason() ? 'now' : '', sw);
  b.type = 'button';
  b.dataset.s = k;
  b.textContent = label;
  b.title = k === 'none' ? '飾りなし' : label + 'の飾り' + (k === nowSeason() ? '（いまの季節）' : '');
  b.onclick = () => { try { localStorage.setItem(KEY, k); } catch (e) {} apply(k); };
}
const bubble = mk('div', 'deco-say', stage);
bubble.hidden = true;
bubble.setAttribute('role', 'status');
new IntersectionObserver(es => { for (const e of es) stage.classList.toggle('deco-off', !e.isIntersecting); }).observe(stage);

// ---- 弾ける物（押した所から飛び散る）----
// o: {n, make(i)→要素, dist, size, dur, gravity, spin, end, easing, spread, angle}
function spray(x, y, o) {
  if (calm() || front.childElementCount > 150) return;
  const n = phone() ? Math.ceil(o.n * 0.7) : o.n;
  for (let i = 0; i < n; i++) {
    const e = o.make(i);
    front.appendChild(e);
    const spread = o.spread ?? Math.PI * 2;
    const a = (o.angle ?? 0) - spread / 2 + spread * (i + rnd(0.1, 0.9)) / n;
    const d = o.dist * rnd(0.55, 1.1);
    const dx = Math.cos(a) * d, dy = Math.sin(a) * d;
    const sz = o.size * rnd(0.7, 1.3);
    e.style.width = sz + 'px';
    e.style.height = sz + 'px';
    const x0 = x - sz / 2, y0 = y - sz / 2, g = o.gravity || 0, r = rnd(-0.5, 0.5) * (o.spin || 0);
    const an = e.animate([
      {transform: `translate(${x0}px,${y0}px) scale(.2) rotate(0deg)`, opacity: 1},
      {transform: `translate(${x0 + dx * 0.72}px,${y0 + dy * 0.72 - g * 0.25}px) scale(1) rotate(${r * 0.6}deg)`, opacity: 1, offset: 0.45},
      {transform: `translate(${x0 + dx}px,${y0 + dy + g}px) scale(${o.end ?? 0.35}) rotate(${r}deg)`, opacity: 0}
    ], {duration: o.dur * rnd(0.8, 1.2), easing: o.easing || 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards'});
    an.onfinish = () => e.remove();
  }
}
// ---- 漂う物（表の後ろを、上から下へゆっくり）----
// o: {n, make(i)→要素, dur:[秒,秒], dx:[px,px], amp:[px,px], r:[度,度], sw:[秒,秒], size:[px,px]}
function fallers(o) {
  if (calm()) return;
  const n = phone() ? Math.round(o.n * 0.5) : o.n;
  for (let i = 0; i < n; i++) {
    const w = mk('div', 'deco-fall' + (o.up ? ' up' : ''), back);
    const dur = rnd(...o.dur);
    w.style.cssText = `--x:${rnd(-2, 98).toFixed(1)}vw;--dx:${rnd(...o.dx).toFixed(0)}px;--dur:${dur.toFixed(1)}s;--delay:${(-rnd(0, dur)).toFixed(1)}s;` +
      `--amp:${rnd(...o.amp).toFixed(0)}px;--r:${rnd(...o.r).toFixed(0)}deg;--sw:${rnd(...o.sw).toFixed(1)}s`;
    const e = o.make(i);
    const sz = rnd(...o.size);
    e.style.width = sz.toFixed(0) + 'px';
    e.style.height = sz.toFixed(0) + 'px';
    w.appendChild(e);
  }
}

// ---- キャラが話す（押した時・埋まった時）。中身は表の今の様子から ----
let sayTimer = 0;
function say(text, ms) {
  bubble.textContent = text;
  bubble.hidden = false;
  clearTimeout(sayTimer);
  sayTimer = setTimeout(hideSay, ms || 4600);
}
function hideSay() { bubble.hidden = true; clearTimeout(sayTimer); }
addEventListener('resize', hideSay);
addEventListener('pointerdown', e => { if (!bubble.hidden && !e.target.closest('.deco-mascot')) hideSay(); }, true);
const ranges = hs => {
  const out = [];
  let a = hs[0], b = hs[0];
  for (const h of hs.slice(1).concat([null])) {
    if (h === b + 1) { b = h; continue; }
    out.push(a === b ? a + '時台' : a + '〜' + (b + 1) + '時');
    a = b = h;
  }
  return out.join('・');
};
const TIPS = ['急に休む人が出たら、その人の帯を押して「急な休み」にしてね。代わりの人が出るよ', '帯はドラッグで動かせるよ。右の端を引くと長さも変わるよ', 'カレンダーの日を押すと、その日の表が開くよ'];
let talks = 0;
function line() {
  const L = window.SHIFT && window.SHIFT.look ? window.SHIFT.look() : null;
  if (!L) return 'こんにちは！';
  if (L.mode === 'staff') {
    if (!L.me) return '上で、自分の名前を選んでね';
    return L.myDays ? L.me + 'さん、今週は ' + L.myDays + '日・' + L.myHours + 'だよ。やることは下にまとめてあるよ' : L.me + 'さん、今週はお休み。ゆっくりしてね';
  }
  if (talks++ % 2 === 1) return TIPS[Math.floor(talks / 2) % TIPS.length];
  if (!L.short.length) return L.day + '曜は、どの時間も足りているよ！';
  const by = {};
  for (const [r, h] of L.short) (by[r] = by[r] || []).push(h);
  return L.day + '曜は ' + Object.entries(by).slice(0, 2).map(([r, hs]) => r + ' ' + ranges(hs)).join('、') + ' が足りないよ。赤い所を押すと、入れる人が出るよ';
}

// ---- キャラ ----
let mascot = null, idleTimer = 0;
function react(el, cls) {
  if (!el || calm()) return;
  el.classList.remove(cls, 'enter');   // 出てくる時の動きが残っていると、反応の動きが負ける
  void el.offsetWidth;
  el.classList.add(cls);
  el.addEventListener('animationend', () => el.classList.remove(cls), {once: true});
}
// マスコットは1枚の絵か、重ねる絵の組 {body, eyes, happy, worried}。組の時は、まばたき・指の方を目で追う・表の様子で表情（足りない日はしょんぼり）
let eyesWrap = null, eyeRaf = 0, blinkTimer = 0;
function makeMascot(src) {
  mascot = mk('button', 'deco-mascot tap w-mascot enter', scene);
  mascot.type = 'button';
  mascot.setAttribute('aria-label', 'マスコット（押すと、いまの様子を話します）');
  const idle = mk('span', 'idle', mascot);
  if (typeof src === 'string') pic(src, '', idle);
  else {
    idle.classList.add('layers');
    pic(src.body, 'm-body', idle);
    pic(src.happy, 'm-happy', idle);
    pic(src.worried, 'm-worried', idle);
    eyesWrap = mk('span', 'm-eyes', idle);
    pic(src.eyes, '', eyesWrap);
    const blink = () => { blinkTimer = setTimeout(() => { if (!document.hidden && eyesWrap) react(eyesWrap.firstChild, 'm-blink'); blink(); }, rnd(2600, 5600)); };
    blink();
    update();
  }
  mascot.onclick = () => {
    react(mascot, ['r-jump', 'r-wiggle', 'r-spin'][Math.floor(Math.random() * 3)]);
    if (cur && cur.burst) { const r = mascot.getBoundingClientRect(); cur.burst('small', r.left + r.width / 2, r.top + r.height * 0.3); }
    say(line());
    if (cur && cur.poke) cur.poke();
  };
  const idleLoop = () => { idleTimer = setTimeout(() => { if (!document.hidden) react(mascot, Math.random() < 0.5 ? 'r-wiggle' : 'r-hop'); idleLoop(); }, rnd(9000, 16000)); };
  idleLoop();
}

// 目は指（マウス）の方へ少しだけ寄る。1コマに1回だけ書く
addEventListener('pointermove', e => {
  if (!eyesWrap || calm() || eyeRaf) return;
  const x = e.clientX, y = e.clientY;
  eyeRaf = requestAnimationFrame(() => {
    eyeRaf = 0;
    if (!eyesWrap) return;
    const r = eyesWrap.getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 260) * 3.2;
    eyesWrap.style.transform = `translate(${(dx / d * k).toFixed(1)}px,${(dy / d * k * 0.8).toFixed(1)}px)`;
  });
}, {passive: true});
// 表を描き直すたびに（index.html の render から）：足りない時間のある日を選んでいる間は、しょんぼり
function update() {
  if (!mascot || !window.SHIFT || !window.SHIFT.look) return;
  const L = window.SHIFT.look();
  mascot.classList.toggle('m-sad', L.mode !== 'staff' && L.short.length > 0);
}

// ---- 季節を切りかえる ----
const THEMES = {};
let cur = null, curName = '';
let cleanups = [];
// スクロールで、遠い層ほどゆっくり動く（奥行き）。pairs＝[[絵, 動く割合], …]。1コマに1回だけ書く
function depth(pairs) {
  let raf = 0;
  const onScroll = () => {
    if (raf || calm()) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const y = Math.min(scrollY, 400);
      for (const [el, k] of pairs) el.style.transform = `translateY(${(y * k).toFixed(1)}px)`;
    });
  };
  addEventListener('scroll', onScroll, {passive: true});
  cleanups.push(() => { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); });
}
// 板（カード）が初めて画面に入った時に lit を付ける（灯る・描かれる・咲くは季節の css が決める）
function lightCards() {
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('lit'); io.unobserve(e.target); } }, {threshold: 0.15});
  document.querySelectorAll('main>section.card').forEach(c => io.observe(c));
  cleanups.push(() => { io.disconnect(); document.querySelectorAll('main>section.card.lit').forEach(c => c.classList.remove('lit')); });
}
const K = {url, pic, mk, rnd, phone, calm, scene, back, front, spray, fallers, react, say, depth, lightCards, mascot: () => mascot, onClear: f => cleanups.push(f)};
function clear() {
  cur = null;
  for (const f of cleanups) f();
  cleanups = [];
  clearTimeout(blinkTimer);
  eyesWrap = null;
  clearTimeout(idleTimer);
  hideSay();
  mascot = null;
  scene.textContent = '';
  back.textContent = '';
  front.textContent = '';
  theme.textContent = '';
  for (const [k] of SEASONS) document.body.classList.remove('th-' + k);
}
function apply(name) {
  curName = name;
  for (const b of sw.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.s === name));
  clear();
  document.body.classList.toggle('deco', name !== 'none');
  if (name === 'none') return;
  const def = THEMES[name];
  if (!def) {
    const s = document.createElement('script');
    s.src = 'deco-' + name + '.js';
    s.onload = () => { if (curName === name && THEMES[name]) apply(name); };
    document.head.appendChild(s);
    return;
  }
  document.body.classList.add('th-' + name);
  theme.textContent = def.css;
  makeMascot(def.mascot);
  cur = def.build(K) || {};
}

// ---- 表を動かした時の動き（index.html の fx から）----
let lastFx = 0;
function fx(kind, x, y) {
  lastFx = performance.now();
  if (!cur) return;
  if (x === undefined) { const r = (mascot || stage).getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
  if (kind === 'drop' || kind === 'move' || kind === 'save') cur.burst && cur.burst('big', x, y);
  else if (kind === 'delete') cur.burst && cur.burst('puff', x, y);
  else if (kind === 'drill' || kind === 'tap') cur.burst && cur.burst('small', x, y);
  else if (kind === 'view') { react(mascot, 'r-wiggle'); if (cur.view) cur.view(); }
  else if (kind === 'fill' || kind === 'dayfill') {
    react(mascot, 'r-jump');
    if (cur.cheer) cur.cheer(kind === 'dayfill' ? 2 : 1);
    if (kind === 'dayfill') { const L = window.SHIFT.look(); say(L.day + '曜は、どの時間も足りたよ！おつかれさま'); }
  }
}
// どのボタンを押しても、小さく弾ける（ほかの動きと重なる時は出さない）
document.addEventListener('click', e => {
  const b = e.target.closest('button,.pattern');
  if (!b || b.closest('.deco-scene') || performance.now() - lastFx < 150) return;
  let x = e.clientX, y = e.clientY;
  if (!x && !y) { const r = b.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
  const t0 = performance.now();
  setTimeout(() => { if (lastFx < t0) fx('tap', x, y); }, 0);   // 押した物がほかの動き（降りる・保存）を出したら、そちらだけ
}, true);

window.DECO = {add: (name, def) => { THEMES[name] = def; }, fx, update, season: () => curName};
let first = new URLSearchParams(location.search).get('deco') || '';   // ?deco=summer で、その季節を開く（覚えない）
if (!first) try { first = localStorage.getItem(KEY) || ''; } catch (e) {}
apply(SEASONS.some(([k]) => k === first) ? first : nowSeason());
})();
