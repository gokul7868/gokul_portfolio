{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement, C = CONTENT;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = p => p * p * (3 - 2 * p), mod = (a, n) => ((a % n) + n) % n;
const lerp = (a, b, t) => a + (b - a) * t, ramp = (p, a, b) => clamp((p - a) / (b - a));
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const list = a => a.map(t => `<li>${esc(t)}</li>`).join('');

/* section colour, text on it, and the cube pose (yaw, pitch) that shows that side */
const THEME = {
  home: { rgb: [232, 235, 242], on: '#25283a', turn: [-.55, .85] }, about: { rgb: [53, 116, 226], on: '#fff', turn: [Math.PI - .5, .52] },
  skills: { rgb: [255, 220, 92], on: '#25283a', turn: [-.55, -.85] }, work: { rgb: [217, 58, 73], on: '#fff', turn: [-Math.PI / 2 + .5, .52] },
  method: { rgb: [23, 135, 76], on: '#fff', turn: [.5, .52] }, contact: { rgb: [255, 128, 56], on: '#25283a', turn: [Math.PI / 2 - .5, .52] },
};
const secs = $$('section'), ids = secs.map(s => s.id), rgb = c => `rgb(${c.map(Math.round)})`;
const links = $$('nav a'); links.forEach((a, i) => a.style.setProperty('--c', rgb(THEME[ids[i]].rgb)));

/* ---------- which layout: .m phone or upright tablet, .l phone held sideways, .c either, .in the page scrolls inside <main> ----------
   scrolling inside <main> keeps the phone's address bar still, so nothing jumps */
const query = s => matchMedia(s).matches;
let inner = false;
function mode() {
  const l = query('(min-width:560px) and (max-height:500px)'), m = !l && query('(max-width:820px), (max-width:1100px) and (orientation:portrait)');
  inner = l || m || query('(pointer:coarse)');
  for (const [k, v] of Object.entries({ l, m, c: l || m, in: inner })) root.classList.toggle(k, v);
}
mode();
const is = k => root.classList.contains(k), scroller = () => inner ? $('main') : window;
const mainEl = $('main'), getY = () => inner ? mainEl.scrollTop : scrollY, setY = (top, soft) => scroller().scrollTo({ top, behavior: soft && !calm ? 'smooth' : 'auto' });

/* ---------- words from content.js ---------- */
document.title = C.name + ' | Portfolio';
$$('[data-c]').forEach(e => e.textContent = C[e.dataset.c]);
$('#services').innerHTML = C.services.map(([a, b]) => `<li><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join('');
$('#facts').innerHTML = C.facts.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('');
$('#copyright').textContent = `© ${new Date().getFullYear()} ${C.name}`;
$('#sample').textContent = C.sample ? 'Projects, email and links are samples' : '';
$('#links').innerHTML = `<li><a href="mailto:${esc(C.email)}">${esc(C.email)}</a></li>` + C.links.map(([t, h]) => `<li><a href="${esc(h)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('');
$("#foot-mail").textContent = "Email me"; $("#foot-mail").href = "mailto:" + C.email;
$('#map').innerHTML = links.map((a, i) => `<li><a href="#${ids[i]}" style="--c:${ids[i] === 'home' ? '#fff' : rgb(ids[i] === 'about' ? [70, 128, 240] : ids[i] === 'work' ? [226, 48, 72] : ids[i] === 'method' ? [24, 160, 92] : THEME[ids[i]].rgb)}">${a.textContent}</a></li>`).join('');

/* footer: the name on cube tiles, which tip towards your pointer */
{
  const box = $('#wordmark'), cols = [['#d93a49', '#fff'], ['#ffdc5c', '#25283a'], ['#3574e2', '#fff'], ['#ff8038', '#25283a'], ['#17874c', '#fff'], ['#e8ebf2', '#25283a']];
  box.innerHTML = [...C.name].map((l, i) => `<span style="--c:${cols[i % 6][0]};--t:${cols[i % 6][1]}">${esc(l)}</span>`).join('');
  const set = (s, v) => { s.style.setProperty('--up', -v * 14 + '%'); s.style.setProperty('--ro', v * -8 + 'deg'); };
  box.style.setProperty('--len', Math.max(4, C.name.length));
  for (const t of ['pointermove', 'pointerdown']) $('footer').addEventListener(t, e => { if (!calm) [...box.children].forEach(s => { const r = s.getBoundingClientRect(); set(s, clamp(1 - Math.hypot(e.clientX - r.left - r.width / 2, (e.clientY - r.top - r.height / 2) * .7) / (r.width * 1.7))); }); });
  $('footer').addEventListener('pointerleave', () => [...box.children].forEach(s => set(s, 0)));
}

/* ---------- parts that move on with the scroll: tabs, projects, steps ---------- */
const seq = {};                               // id -> { n, pick(i) }
let skillSeq;                                 // on phones the skills light up one by one with the scroll
function rise(els) { if (!calm) els.forEach((e, i) => e.animate([{ transform: 'translateY(12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: i * 50, easing: 'ease-out', fill: 'backwards' })); }
{
  const tabs = $('#about-tabs'), keys = Object.keys(C.about), panel = $('#about-text');
  tabs.innerHTML = keys.map((k, i) => `<button type="button" role="tab" id="tab-${i}" aria-controls="about-text">${esc(k)}</button>`).join('');
  seq.about = { n: keys.length, pick(i, first) {
    [...tabs.children].forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
    panel.setAttribute('aria-labelledby', 'tab-' + i); panel.innerHTML = C.about[keys[i]].map(t => `<p>${esc(t)}</p>`).join(''); if (!first) rise([...panel.children]);
  } };
  tabs.onclick = e => toItem('about', [...tabs.children].indexOf(e.target.closest('button')));
  tabs.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const i = mod([...tabs.children].indexOf(document.activeElement) + d, keys.length); tabs.children[i].focus({ preventScroll: true }); toItem('about', i); };
}
{
  const box = $('#groups'), all = Object.values(C.skills).flat(); let n = 0, cur = -1;
  box.innerHTML = Object.entries(C.skills).map(([g, l]) => `<div><h3>${esc(g)}</h3>${l.map(([s]) => `<button type="button" data-i="${n}" id="skill-${n++}">${esc(s)}</button>`).join('')}</div>`).join('');
  const btns = [...box.querySelectorAll('button')];
  const pick = i => { if (i === cur) return; cur = i; btns.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); $('#say').innerHTML = `<b>${esc(all[i][0])}</b>${esc(all[i][1])}`; };
  const on = e => { const b = e.target.closest('button'); if (!b) return; pick(+b.dataset.i); if (seq.skills && e.type === 'click') toItem('skills', +b.dataset.i); };
  skillSeq = { n: all.length, k: .09, cur: 0, pick };
  box.addEventListener('pointerover', e => e.pointerType === 'mouse' && on(e)); box.addEventListener('focusin', on); box.addEventListener('click', on); pick(0);
}
const T = (x, y, s, t, f = '#fff', w = 600, a = 'start') => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${f}" text-anchor="${a}">${t}</text>`;
const R = (x, y, w, h, f, r = 0, k = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${r}" ${k}/>`;
const K = '#25283a', G = '#6a6a76', L = '#eeeef2';
const SCREENS = {
  leave: () => R(0, 0, 640, 360, '#fff') + R(0, 0, 150, 360, '#d93a49') + ['Requests', 'Calendar', 'Balances', 'Reports'].map((t, i) => (i ? '' : R(14, 58, 122, 38, '#ffffff33', 8)) + T(30, 83 + i * 46, 16, t, '#fff', i ? 400 : 600)).join('')
    + T(178, 48, 24, 'Leave requests', K) + [['Casual leave, 2 days', 'Approve'], ['Sick leave, 1 day', 'Approved'], ['Work from home', 'Approve'], ['Permission, 2 hours', 'Approved']].map(([a, b], i) => R(178, 72 + i * 66, 434, 54, L, 10) + `<circle cx="206" cy="${99 + i * 66}" r="14" fill="${['#ffdc5c', '#3574e2', '#ff8038', '#17874c'][i]}"/>` + T(234, 105 + i * 66, 17, a, K, 500) + R(500, 82 + i * 66, 100, 34, i % 2 ? '#d5efe1' : K, 8) + T(550, 104 + i * 66, 15, b, i % 2 ? '#17874c' : '#fff', 600, 'middle')).join(''),
  crm: () => R(0, 0, 640, 360, L) + [['New lead', 3, '#3574e2'], ['Contacted', 2, '#ffdc5c'], ['Proposal', 3, '#ff8038'], ['Won', 2, '#17874c']].map(([t, n, c], i) => { const x = 18 + i * 154; return R(x, 18, 142, 324, '#fff', 10) + R(x, 18, 142, 6, c, 3) + T(x + 12, 52, 16, t, K) + [...Array(n)].map((_, j) => R(x + 10, 66 + j * 88, 122, 78, '#fff', 8, 'stroke="#d9d9e0" stroke-width="2"') + R(x + 20, 80 + j * 88, 84 - j * 14, 9, K, 4) + R(x + 20, 98 + j * 88, 62, 8, '#c9c9d2', 4) + R(x + 20, 118 + j * 88, 44, 14, c, 5)).join(''); }).join(''),
  chart: () => R(0, 0, 640, 360, '#fff') + T(28, 44, 24, 'Sales overview', K) + ['This month', 'Last month', 'Region'].map((t, i) => R(28 + i * 122, 60, 112, 32, i ? L : K, 8) + T(84 + i * 122, 81, 14, t, i ? K : '#fff', 500, 'middle')).join('')
    + [.42, .55, .48, .7, .64, .86, 1].map((h, i) => R(36 + i * 52, 318 - h * 190, 34, h * 190, i === 6 ? '#d93a49' : '#e6a9b3', 5) + T(53 + i * 52, 340, 14, ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'][i], G, 500, 'middle')).join('')
    + '<g fill="none" stroke-width="30"><circle cx="512" cy="196" r="62" stroke="#3574e2"/><path d="M512 134a62 62 0 0 1 58 84" stroke="#ffdc5c"/><path d="M570 218a62 62 0 0 1-72 38" stroke="#ff8038"/></g>' + T(512, 202, 16, 'Regions', K, 600, 'middle') + T(512, 324, 14, 'North, South, West', G, 500, 'middle'),
  site: () => R(0, 0, 640, 360, '#fff') + R(0, 0, 640, 46, K) + T(24, 30, 18, 'Your company') + ['Home', 'Services', 'Contact'].map((t, i) => T(420 + i * 74, 29, 14, t, '#fff', 400)).join('') + R(0, 46, 640, 178, '#ffdc5c') + T(28, 112, 32, 'Built for busy teams', K) + R(28, 130, 250, 10, '#25283a66', 5) + R(28, 150, 200, 10, '#25283a66', 5) + R(28, 174, 120, 34, K, 8) + T(88, 196, 15, 'Talk to us', '#fff', 600, 'middle')
    + [0, 1, 2].map(i => R(28 + i * 128, 242, 116, 94, L, 10) + R(42 + i * 128, 256, 26, 26, ['#3574e2', '#d93a49', '#17874c'][i], 7) + R(42 + i * 128, 294, 80, 8, '#b9b9c4', 4) + R(42 + i * 128, 310, 56, 8, '#d2d2da', 4)).join('') + R(424, 128, 196, 210, '#fff', 14, 'stroke="#25283a" stroke-width="2"') + R(424, 128, 196, 42, '#3574e2', 14) + R(424, 152, 196, 18, '#3574e2') + T(442, 155, 16, 'Live chat') + R(438, 184, 140, 36, L, 10) + T(450, 207, 14, 'Hi, can I help?', K, 400) + R(474, 230, 132, 36, '#3574e2', 10) + T(486, 253, 14, 'I need a quote', '#fff', 400) + R(438, 290, 168, 34, '#fff', 8, 'stroke="#d9d9e0" stroke-width="2"') + T(450, 312, 14, 'Type here', G, 400),
};
{
  const box = $('#projects'), scr = $('#screen'); let old = -1;
  box.innerHTML = C.projects.map((p, i) => `<div><h3><button type="button" id="project-${i}" aria-controls="more-${i}">${esc(p.title)}<span>${esc(p.type)}</span></button></h3>
    <div class="fold" id="more-${i}"><div><p class="name" aria-hidden="true">${esc(p.title)}<span>${esc(p.type)}</span></p><p>${esc(p.text)}</p><ul>${list(p.points)}</ul><p class="tags">${p.tags.map(esc).join(', ')}${p.link ? ` &nbsp; <a href="${esc(p.link)}" target="_blank" rel="noopener">Open project</a>` : ''}</p></div></div></div>`).join('');
  seq.work = { n: C.projects.length, pick(i, first) {
    const p = C.projects[i], down = i > old; old = i;
    [...box.children].forEach((d, j) => { d.classList.toggle('open', i === j); d.querySelector('button').setAttribute('aria-expanded', i === j); });
    $('#window span').textContent = p.title;
    scr.innerHTML = p.image ? `<img src="${esc(p.image)}" alt="Screenshot of ${esc(p.title)}">` : `<svg viewBox="0 0 640 360" role="img" aria-label="Sample screen: ${esc(p.title)}">${(SCREENS[p.screen] || SCREENS.chart)()}</svg>`;
    if (!first && !calm) scr.firstChild.animate([{ transform: `translateY(${down ? 100 : -100}%)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  } };
  box.onclick = e => { const b = e.target.closest('h3 button'); if (b) toItem('work', [...box.children].findIndex(d => d.contains(b))); };
}
{
  const box = $('#steps');
  box.innerHTML = C.steps.map(([a, b, l], i) => `<li><h3><button type="button" id="step-${i}">${esc(a)}</button></h3><div><p>${esc(b)}</p><ul>${list(l)}</ul></div></li>`).join('');
  seq.method = { n: C.steps.length, k: .8, one: true, pick(i) { [...box.children].forEach((l, j) => { l.classList.toggle('on', i === j); l.querySelector('button').setAttribute('aria-pressed', i === j); }); } };
  box.onclick = e => toItem('method', [...box.children].findIndex(l => l.contains(e.target)));
}
// the About box is as tall as its longest tab, no more
function fitTabs() { const p = $("#about-text"), keep = p.innerHTML; p.style.minHeight = 0; let h = 0; for (const t of Object.values(C.about)) { p.innerHTML = t.map(x => `<p>${esc(x)}</p>`).join(""); h = Math.max(h, p.offsetHeight); } p.innerHTML = keep; p.style.minHeight = h + "px"; }
// same for the speech bubble on phones, so the portrait beside it never moves
function fitSay() { const s = $('#say'), keep = s.innerHTML; s.style.minHeight = ''; if (!is('c')) return; let h = 0; for (const [a, b] of Object.values(C.skills).flat()) { s.innerHTML = `<b>${esc(a)}</b>${esc(b)}`; h = Math.max(h, s.offsetHeight); } s.innerHTML = keep; s.style.minHeight = h + 'px'; }
for (const k in seq) { seq[k].cur = 0; seq[k].pick(0, true); }

/* ---------- contact ---------- */
$('#topics').innerHTML = C.topics.map((t, i) => `<label for="topic-${i}"><input type="radio" name="topic" id="topic-${i}" value="${esc(t)}" ${i ? '' : 'checked'}>${esc(t)}</label>`).join('');
$('#form').onsubmit = e => {
  e.preventDefault(); const d = new FormData(e.target);
  location.href = `mailto:${C.email}?subject=${encodeURIComponent(`${d.get('topic')}, from ${d.get('name')}`)}&body=${encodeURIComponent(d.get('msg') + '\n\n' + d.get('name'))}`;
  $('#form-note').textContent = `If no mail app opened, write to ${C.email}`;
};
$('#copy').onclick = async () => {
  try { await navigator.clipboard.writeText(C.email); $('#form-note').textContent = `Copied ${C.email}`; } catch { $('#form-note').textContent = `My address is ${C.email}`; }
};

/* ---------- the portrait: one sketch that travels from section to section ---------- */
const N = 1600, sheet = n => { const c = Object.assign(document.createElement("canvas"), { width: n, height: n }).getContext("2d"); c.scale(n / N, n / N); return c; };
const me = $('#me'), out = me.getContext('2d'), tmp = sheet(700), ROWS = 9;
me.setAttribute('role', 'img'); me.setAttribute('aria-label', 'Illustrated portrait of ' + C.name);
let pics = null, shot = '';
const load = n => { const i = new Image(); i.src = `assets/${n}.webp`; return i.decode().then(() => i); };
const ready = Promise.all(["portrait-pencil", "portrait"].map(load)).then(p => { pics = p; }).catch(e => console.warn('Sketch pictures are missing from the assets folder.', e));
const at = (k, flip) => { const i = Math.floor(k), f = k - i, l = i % 2 ? 1 - f : f; return [(flip ? 1 - l : l) * (N - 200) + 100, i / ROWS * (N + 200) - 50 + f * 190]; };
function masked(pic, p, flip) {               // show only what the pencil has gone over so far
  const c = tmp, end = p * ROWS; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, N, N);
  c.lineWidth = 300; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(...at(0, flip));
  for (let k = .25; k < end; k += .25) c.lineTo(...at(k, flip));
  const tip = at(end, flip); c.lineTo(...tip); c.stroke();
  c.globalCompositeOperation = 'source-in'; c.drawImage(pic, 0, 0, N, N); out.drawImage(c.canvas, 0, 0, N, N); return tip;
}
function pencil([x, y], col) {
  const part = (c, ...p) => { out.fillStyle = c; out.beginPath(); p.forEach(q => out.lineTo(...q)); out.fill(); };
  out.save(); out.translate(x, y); out.rotate(-.6); out.scale(1.4, 1.4);
  part('#e8b98a', [0, 0], [34, -17], [34, 17]); part(col, [0, 0], [13, -6.5], [13, 6.5]);
  part('#ffdc5c', [34, -17], [190, -17], [190, 0], [34, 0]); part('#dba900', [34, 0], [190, 0], [190, 17], [34, 17]); part('#25283a', [190, -17], [214, -15], [214, 15], [190, 17]);
  out.restore();
}
/* both pictures are resized once to the size this screen needs, so nothing big is redrawn while scrolling */
let RES = 0; const sized = {};
function fitPics(widest) { const r = Math.min(N, Math.ceil(widest * Math.min(devicePixelRatio || 1, 2) / 2) * 2); if (r !== RES) { RES = r; for (const k in sized) delete sized[k]; } }
function pic(i, px) {
  const k = i + '-' + px; if (sized[k]) return sized[k];
  const c = Object.assign(document.createElement('canvas'), { width: px, height: px }), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(pics[i], 0, 0, px, px); return sized[k] = c;
}
function drawMe(px, line, fill) {             // px: size in pixels, line and fill: how much is drawn and coloured (0 to 1)
  if (!pics) return; const id = [px, line.toFixed(3), fill.toFixed(3)].join(); if (id === shot) return; shot = id;
  if (me.width !== px) me.width = me.height = px;
  out.setTransform(px / N, 0, 0, px / N, 0, 0); out.imageSmoothingQuality = 'high'; out.clearRect(0, 0, N, N);
  let tip = null, col = '#25283a';
  if (fill < 1) { if (line >= 1) out.drawImage(pic(0, px), 0, 0, N, N); else if (line > 0) tip = masked(pic(0, px), line, false); }
  if (fill >= 1) out.drawImage(pic(1, px), 0, 0, N, N); else if (fill > 0) { tip = masked(pic(1, px), fill, true); col = "#d93a49"; }
  if (tip) pencil(tip, col);
}
const born = { line: 0, fill: 0 };            // the first drawing, right after loading

/* ---------- layout: how much scroll each section gets ---------- */
const main = $('main'), stage = $('#stage'), panel = $('#panel'), veil = $('#veil'), pill = $("#pill"), line = $("#line");
/* phones: the portrait takes whatever height the words leave free. [smallest px, largest share of the width] */
const FIT = { home: [230, .98], about: [230, .8], skills: [150, .52], work: [180, .62], method: [150, .62] };
function fitPhotos() {
  for (const s of secs) {
    const p = s.querySelector('.photo'), g = s.firstElementChild, rule = is('m') && FIT[s.id];
    p.style.cssText = ''; if (!rule) continue;
    const fit = [Math.min(rule[0], s.id === 'skills' ? vw * .37 : 1e4), rule[1]];
    p.style.setProperty('--f', fit[0] + 'px'); g.style.minHeight = 0;
    const used = s.id === 'home' ? p.getBoundingClientRect().bottom - s.getBoundingClientRect().top : g.offsetHeight, crop = +getComputedStyle(p).getPropertyValue('--cut') || 0;
    g.style.minHeight = '';
    const spare = Math.max(0, vh - used), f = Math.max(fit[0], Math.min(fit[0] + spare / (1 - crop), fit[1] * vw, 760));
    p.style.setProperty('--f', Math.floor(f) + 'px');
    if (s.id === 'home') p.style.marginTop = Math.max(0, spare - (Math.floor(f) - fit[0])) + 'px';
  }
}
let vh = 0, vw = 0, seg = [], total = 1, M = { e: 48, x: 0, head: 76, nav: [] };
function layout() {
  mode(); if (is('c')) seq.skills = skillSeq; else delete seq.skills;
  vh = stage.clientHeight; vw = root.clientWidth; let y = 0;
  $('.talk').style.transform = $('#skills .copy').style.clipPath = '';   // measure from the resting position
  fitTabs(); fitSay(); fitPhotos();
  seg = secs.map((s, i) => {
    const b = s.getBoundingClientRect(), p = s.querySelector('.photo'), r = p.getBoundingClientRect(), over = Math.max(0, s.offsetHeight - vh), q = seq[s.id], css = getComputedStyle(p);
    const hold = i === secs.length - 1 ? over : over + vh * (q ? (q.k || .3) * q.n : .3), gap = i === secs.length - 1 ? 0 : vh * 1.25;
    const o = { id: s.id, el: s, start: y, hold, gap, over, x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height, crop: +css.getPropertyValue('--cut') || 0, step: 0,
      pin: +css.getPropertyValue('--pin') || 0, end: s.firstElementChild.offsetHeight, talk: s.querySelector('.talk'), copy: s.querySelector('.copy') };
    if (s.id === 'method') o.step = is('c') ? ($('#steps').offsetWidth - r.width) / 3 : ($('#steps').offsetWidth + 12) / 4;
    y += hold + gap; return o;
  });
  fitPics(Math.max(...seg.map(g => g.w)));
  M = { e: logoEl.offsetWidth, x: logoEl.getBoundingClientRect().left, head: headH(), nav: links.map(l => l.offsetWidth ? [l.offsetLeft, l.offsetWidth] : [links[1].offsetLeft, 0]) };
  total = Math.max(1, y); $('#road').style.height = total + vh + 'px'; seen = '';
}
const toItem = (id, i) => { const g = seg[ids.indexOf(id)]; if (i >= 0) { guide(); setY(g.start + g.hold * (i + .5) / seq[id].n, true); } };

/* where are we? a: section we are in or leaving, b: section we are going to, p: how far between them */
function where(y) {
  let i = seg.length - 1; while (i && y < seg[i].start) i--;
  const g = seg[i], d = y - g.start;
  return d <= g.hold || !g.gap ? { a: i, b: i, p: 0, q: g.hold ? clamp(d / g.hold) : 0 } : { a: i, b: i + 1, p: clamp((d - g.hold) / g.gap), q: 1 };
}

/* ---------- the cube: position, turning and solving all follow p ---------- */
let studio = null;
try { studio = new Studio(); } catch (err) { console.warn('WebGL is not available, the 3D cube is off.', err); root.classList.add('no-gl'); }
const DPR = () => Math.min(devicePixelRatio || 1, 2), headH = () => $('#top').offsetHeight;
const logoEl = $('#logo i'), logoCanvas = $('#logo-cube'), logo = new Cube(), cam = 20;
const bigCube = () => Math.min(innerWidth, innerHeight) * (is('m') ? innerWidth < 600 ? .5 : .42 : .36);
const lv = { canvas: logoCanvas, cube: logo, camera: new THREE.PerspectiveCamera(18, 1, .1, 200) };
const bigCanvas = studio ? studio.r.domElement : null;   // the travelling cube is shown straight from WebGL; only the small resting logo is a copy
if (studio) { bigCanvas.id = 'big-cube'; bigCanvas.setAttribute('aria-hidden', 'true'); document.body.append(bigCanvas); }
let full = null, win = 0, sizes = '', yaw = .6, pitch = .55, preview = null, drawn = '';
function frame(big) {                         // a window just big enough for the cube; it moves with the cube
  full = big; drawn = ""; const B = Math.round(bigCube() * 2), S = M.e + 28, d = Math.min(DPR(), 1.5), id = [B, S, d].join();
  win = big ? B : S; lv.camera.position.z = cam; lv.camera.aspect = innerWidth / innerHeight;
  if (id !== sizes) {                         // sizes are set once per screen, never while scrolling
    sizes = id; studio.size(Math.round(B * d)); bigCanvas.style.width = bigCanvas.style.height = B + 'px';
    logoCanvas.width = logoCanvas.height = S * 2; logoCanvas.style.width = logoCanvas.style.height = S + 'px';
  }
}
function drawCube() { logo.place(); studio.draw(lv, full); bigCanvas.style.visibility = full ? 'visible' : 'hidden'; logoCanvas.style.visibility = full ? 'hidden' : 'visible'; }
function placeCube(k) {                       // k: 0 centre of the screen, 1 in the header
  const W = innerWidth, H = innerHeight, ppu = H / (2 * cam * Math.tan(9 * Math.PI / 180)), e = M.e, big = bigCube(), small = e * .625;
  const px = lerp(W / 2, M.x + e / 2, k), py = lerp(H * .5, M.head / 2, k) + Math.sin(k * Math.PI) * H * .06, size = big * Math.pow(small / big, k), g = logo.group;
  const wx = Math.round(px - win / 2), wy = Math.round(py - win / 2);
  lv.camera.setViewOffset(W, H, wx, wy, win, win); (full ? bigCanvas : logoCanvas).style.transform = `translate(${wx}px,${wy}px)`;
  g.position.set((px - W / 2) / ppu, (H / 2 - py) / ppu, 0); g.scale.setScalar(size / 3 / ppu);
  g.quaternion.setFromEuler(new THREE.Euler(pitch, yaw, 0, 'XYZ')).premultiply(new THREE.Quaternion().setFromUnitVectors(AXES[2], new THREE.Vector3(0, 0, cam).sub(g.position).normalize()));
}
let run = { key: '', ms: [], i: 0 };
function seek(to) {                           // play the turns forwards or backwards to any point
  const { ms } = run, n = Math.min(ms.length, Math.floor(to + 1e-6));
  while (run.i < n) logo.apply(ms[run.i++]);
  while (run.i > n) { run.i--; logo.apply({ ...ms[run.i], turns: -ms[run.i].turns }); }
  const f = to - n, m = ms[n]; logo.active = m && f > 1e-4 ? { axis: m.axis, layer: m.layer, angle: smooth(f) * m.turns * Math.PI / 2 } : null;
}
const mixes = {};
function driveCube(a, b, p, dt) {
  if (!studio || phase !== "on") return;
  const A = THEME[ids[a]].turn, B = THEME[ids[b]].turn;
  if (a === b || calm) {
    if (run.i) { seek(run.i > run.ms.length / 2 ? run.ms.length : 0); run = { key: '', ms: [], i: 0 }; }
    logo.active = null; if (full !== false) frame(false);
    const to = preview || (a === b || p < .5 ? A : B), d = mod(to[0] - yaw + Math.PI, Math.PI * 2) - Math.PI, e = calm ? 1 : 1 - Math.exp(-dt * 9);
    yaw += Math.abs(d) < .002 ? d : d * e; pitch += Math.abs(to[1] - pitch) < .002 ? to[1] - pitch : (to[1] - pitch) * e; placeCube(1);
  } else {
    const key = a + '-' + b;
    if (run.key !== key) { if (run.i) seek(run.i > run.ms.length / 2 ? run.ms.length : 0); const mix = mixes[key] = mixes[key] || randomMoves(7); run = { key, ms: [...mix, ...invertMoves(mix)], i: p > .5 ? 14 : 0 }; }
    seek(p < .43 ? 7 * ramp(p, .2, .42) : 7 + 7 * ramp(p, .44, .72));   // mixes and solves only while it stands in the centre
    let to = B[0]; while (to < A[0] + 3.4) to += Math.PI * 2;
    const s = smooth(ramp(p, .04, .72)); yaw = lerp(A[0], to, s); pitch = lerp(A[1], B[1], s);
    if (full !== true) frame(true);
    placeCube(p < .5 ? 1 - smooth(ramp(p, 0, .2)) : smooth(ramp(p, .78, 1)));   // goes back only after it is solved
  }
  const id = [yaw.toFixed(3), pitch.toFixed(3), p.toFixed(4), full].join(); if (id === drawn) return; drawn = id;
  drawCube();
}
/* ---------- one picture of the whole page for a given scroll position ---------- */
let seen = "", here = -1, phase = "load";
const inside = (g, q) => g.over * (g.id === 'work' && is('c') ? Math.min(1, q * 5) : q);   // how far a tall section has scrolled; Work gets to its text quickly
function paint(a, b, p, q, dt) {
  const A = seg[a], B = seg[b], s = smooth(ramp(p, .73, .88)), away = Math.min(ramp(p, .02, .24), 1 - ramp(p, .78, .92)), key = [a, b, p.toFixed(4), q.toFixed(4), born.line, born.fill, walk.toFixed(3), !!pics].join();
  driveCube(a, b, p, dt);
  if (key === seen) return; seen = key;
  // the old section stays faint behind the cube; the next one comes only after the cube is solved (.72)
  secs.forEach((el, i) => {
    const o = a === b ? +(i === a) : i === a ? 1 - .75 * ramp(p, .02, .22) - .25 * ramp(p, .7, .77) : i === b ? ramp(p, .84, .97) : 0;
    el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.opacity = o; if (o <= .01) return;
    const inner = i === a ? inside(A, q) : 0, dir = b >= a ? 1 : -1, g = seg[i];
    if (g.talk) {                             // phones: the portrait and its speech bubble stay, the skills scroll past below
      g.talk.style.transform = g.pin && inner ? `translateY(${inner.toFixed(1)}px)` : '';
      g.copy.style.clipPath = g.pin && inner && is('m') ? `inset(${inner.toFixed(1)}px -9px -9px)` : '';
    }
    el.style.transform = `translateY(${(-inner + (a === b || calm ? 0 : i === a ? -dir * smooth(ramp(p, 0, .24)) * vh * .06 : dir * (1 - smooth(ramp(p, .83, 1))) * vh * .07)).toFixed(1)}px)`;
    el.style.pointerEvents = o > .6 ? '' : 'none';
  });
  const spot = (g, inn, step) => ({ x: g.x + g.step * step, y: g.pin ? Math.min(g.y, g.end - inn - g.h) : g.y - inn, w: g.w, c: g.crop });
  const f = spot(A, inside(A, q), walk), t = a === b ? f : spot(B, 0, 0);
  const w = lerp(f.w, t.w, s), x = lerp(f.x, t.x, s), y = lerp(f.y + f.w, t.y + t.w, s) - w - Math.sin(s * Math.PI) * vh * .05, c = lerp(f.c, t.c, s), swing = calm ? 0 : Math.sin(s * Math.PI) * (t.x > f.x ? 1 : -1);
  const still = a === b, res = still && f.w * DPR() <= RES / 2 ? RES / 2 : RES;
  if (meW !== t.w) { meW = t.w; me.style.width = me.style.height = t.w + "px"; }
  Object.assign(me.style, { opacity: still ? 1 : 1 - .6 * away, clipPath: c > .001 ? `inset(0 0 ${(c * 100).toFixed(2)}% 0)` : 'none', transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` + (swing ? ` perspective(1200px) rotateY(${(swing * 38).toFixed(2)}deg) rotate(${(swing * 3).toFixed(2)}deg)` : "") + (still ? "" : ` scale(${w / t.w})`) });
     drawMe(res, born.line, still ? born.fill : p < .5 ? 1 - ramp(p, .02, .24) : ramp(p, .76, .95));
  // the coloured card behind the portrait
  const top = y + w * .2, bot = y + w * (1 - c), own = THEME[ids[s < .5 ? a : b]].rgb, pale = k => own.map(v => lerp(v, 246, k)), col = pale(still ? 0 : .85 * away), tint = pale(still ? 0 : .8 * Math.sin(s * Math.PI));   // through a pale tint, so two colours never mix to mud
  Object.assign(panel.style, { width: w * .8 + 'px', height: Math.max(0, bot - top + 20) + 'px', transform: `translate(${(x + w * .1).toFixed(1)}px,${top.toFixed(1)}px)`, opacity: born.line });
  panel.style.clipPath = 'inset(0 0 20px 0)';
  // thin see-through layer, tinted with the colour we are moving to
  veil.style.opacity = a === b ? 0 : (.4 * away).toFixed(3); veil.style.background = rgb(own.map(v => lerp(255, v, .12)));
  // header
  panel.style.background = rgb(col); pill.style.background = line.style.background = rgb(tint);
  const P = M.nav[a], Q = M.nav[b];
  const wide = lerp(P[1], Q[1], s).toFixed(1) + 'px'; if (pill.style.width !== wide) pill.style.width = wide; pill.style.transform = `translateX(${lerp(P[0], Q[0], s)}px)`;
  const now = s > .5 ? b : a;
  if (now !== here) {
    here = now; $('#top').style.setProperty('--live-on', THEME[ids[now]].on);
    links.forEach((l, i) => i === now ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
    if (!root.classList.contains('intro')) history.replaceState(null, '', '#' + ids[now]);
  }
}
const bar = $('#bar'), fillBar = bar.querySelector("i"), pct = bar.lastElementChild;
let shownPct = -1;
const meter = v => { if (v === shownPct) return; shownPct = v; fillBar.style.transform = `scaleY(${v})`; line.style.transform = `scaleX(${v})`; const s = Math.round(v * 100) + "%"; if (pct.textContent !== s) pct.textContent = s; };

/* ---------- moving about ---------- */
const tweens = [], tween = (dur, fn) => new Promise(done => tweens.push({ t: 0, dur, fn, done }));
let meW = 0, sy = 0, jump = null, walk = 0;
async function go(id) {                       // menu and buttons: one direct trip, however far apart
  const b = ids.indexOf(id); if (b < 0 || jump || root.classList.contains('intro')) return;
  const w = where(sy), a = here, to = seg[b].start;
  if (a === b) return setY(to, true);
  if (!calm) { jump = { a, b, p: 0, q: w.a === a ? w.q : 0 }; root.classList.add('jump'); hold(true); await tween(1.7, p => { jump.p = p; }); }
  setY(to); sy = to; walk = 0; jump = null; hold(false); root.classList.remove('jump');
}
document.addEventListener('click', e => { const l = e.target.closest('a[href^="#"]'); if (!l || e.ctrlKey || e.metaKey) return; e.preventDefault(); go(l.getAttribute('href').slice(1)); });
// blocks the finger and wheel only during a menu trip; a permanent listener would make every touch wait
const stop = e => { if (e.cancelable) e.preventDefault(); };
function hold(on) { for (const t of ['wheel', 'touchmove']) on ? addEventListener(t, stop, { passive: false }) : removeEventListener(t, stop, { passive: false }); }
addEventListener('keydown', e => { if ((e.key === 'Home' || e.key === 'End') && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); go(ids[e.key === 'Home' ? 0 : ids.length - 1]); } });
let free = false, freeT = 0;                  // true while the small scroll bar is dragged or a step was picked by hand
function guide() { free = true; clearTimeout(freeT); freeT = setTimeout(() => free = false, 1200); }
/* one section at a time: however hard you flick, the page waits until the cube has been solved */
function follow(dt) {
  let want = getY(); if (calm || free || phase !== 'on') return Math.abs(want - sy) < .4 || calm ? want : lerp(sy, want, 1 - Math.exp(-dt * 11));
  const c = where(sy), g = seg[c.a], gap = c.a !== c.b, prev = gap ? g : seg[c.a - 1];
  let most = c.a < seg.length - 1 ? seg[c.a + 1].start + 1 : Infinity, least = prev ? prev.start + prev.hold - 1 : 0;
  const S = seq[g.id], step = !gap && S && S.one ? g.hold / S.n : 0;   // Process: one step for each scroll, never two
  if (step) { const i = Math.min(S.n - 1, Math.floor(c.q * S.n)); if (i < S.n - 1) most = g.start + step * (i + 1.5); if (i) least = g.start + step * (i - .5); }
  if (want > most + 1 || want < least - 1) { want = clamp(want, least, most); setY(want); }
  if (Math.abs(want - sy) < .4) return want;
  let to = lerp(sy, want, 1 - Math.exp(-dt * (inner ? 17 : 11))); const n = where(to);
  if (gap || n.a !== n.b) { const cap = Math.max(g.gap, n.a !== n.b ? seg[n.a].gap : 0) * dt / 1.15; to = clamp(to, sy - cap, sy + cap); }
  else if (step) to = clamp(to, sy - step * dt / .7, sy + step * dt / .7);
  return to;
}
links.forEach((l, i) => { l.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') preview = THEME[ids[i]].turn; }); l.addEventListener('pointerleave', () => preview = null); });
stage.addEventListener('focusin', e => {      // keep a focused field on screen when a section is taller than the window
  const g = seg[here], r = e.target.getBoundingClientRect(); if (!g || !g.over || jump) return;
  const d = r.top < headH() + 10 ? r.top - headH() - 60 : r.bottom > vh - 10 ? r.bottom - vh + 60 : 0; if (d) scroller().scrollBy(0, d * g.hold / g.over);
});
{                                             // swipe sideways: next or previous tab, project or step
  let x = 0, y = 0;
  stage.addEventListener('touchstart', e => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y, id = ids[here], S = seq[id];
    if (S && id !== 'skills' && !jump && Math.abs(dx) > 45 && Math.abs(dx) > 2 * Math.abs(dy)) toItem(id, clamp(S.cur - Math.sign(dx), 0, S.n - 1));
  }, { passive: true });
}
{
  const track = bar.firstElementChild, set = e => { const r = track.getBoundingClientRect(); setY(clamp((e.clientY - r.top) / r.height) * total); };
  bar.onpointerdown = e => { if (jump || root.classList.contains('intro')) return; bar.setPointerCapture(e.pointerId); clearTimeout(freeT); free = true; set(e); bar.onpointermove = set; };
  bar.onpointerup = bar.onpointercancel = () => { bar.onpointermove = null; guide(); };
}
let lastW = 0, lastH = 0;
const relayout = () => {
  if (innerWidth === lastW && (innerHeight === lastH || inner && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) return;   // the phone keyboard is open
  const w = seg.length ? where(getY()) : null; lastW = innerWidth; lastH = innerHeight; layout();
  if (w) { const g = seg[w.a]; setY(w.a === w.b ? g.start + w.q * g.hold : g.start + g.hold + w.p * g.gap); sy = getY(); }
  if (studio && full !== null) frame(full);
};
addEventListener('resize', relayout); addEventListener('focusout', () => setTimeout(relayout, 300));

/* ---------- start ---------- */
history.scrollRestoration = 'manual';
relayout(); if (document.fonts) document.fonts.ready.then(() => { lastW = 0; relayout(); });
async function open() {
  const start = ids.indexOf(location.hash.slice(1)); if (start > 0) { setY(seg[start].start); sy = getY(); }
  const T0 = THEME[ids[Math.max(0, start)]].turn;
  if (!calm && studio) {                      // the only part that plays by itself, and it is short
    const mix = randomMoves(10); logo.applyAll(mix); run = { key: 'intro', ms: invertMoves(mix), i: 0 }; frame(true);
    const y0 = T0[0] - 7;
    await tween(.95, p => { seek(10 * (1 - (1 - p) ** 1.5)); yaw = lerp(y0, T0[0], p * .72); pitch = lerp(.5, T0[1], p * .6); placeCube(0); drawCube(); meter(p); });
    await ready; $('#intro').classList.add('out'); $('#top').style.transform = 'none';
    const y1 = yaw, p1 = pitch; tween(.5, p => born.line = p).then(() => tween(.45, p => born.fill = p));
    await tween(.6, p => { const k = smooth(p); yaw = lerp(y1, T0[0], k); pitch = lerp(p1, T0[1], k); placeCube(k); drawCube(); });
    logo.active = null; run = { key: '', ms: [], i: 0 };
  } else { await ready; born.line = born.fill = 1; [yaw, pitch] = T0; }
  phase = 'on'; root.classList.remove('intro'); if (studio) frame(false);
}
let last = 0;
requestAnimationFrame(function loop(t) {
  const dt = clamp((t - last) / 1000, 0, .05); last = t;
  for (const w of tweens.slice()) { w.t = Math.min(1, w.t + dt / w.dur); w.fn(w.t); if (w.t === 1) { tweens.splice(tweens.indexOf(w), 1); w.done(); } }
  if (!jump) sy = follow(dt);                 // follows the finger or wheel, stops when it stops
  const w = jump || where(sy);
  if (!jump) {
    const S = seq[ids[w.a]]; if (S && w.a === w.b) { const i = Math.min(S.n - 1, Math.floor(w.q * S.n)); if (i !== S.cur) { S.cur = i; S.pick(i); } }
    if (ids[w.a] === 'method') { const f = w.a === w.b ? w.q * 4 - .5 : 9, i = Math.floor(clamp(f, 0, 3)); walk = clamp(i + smooth(ramp(clamp(f, 0, 3) - i, .25, .75)), 0, 3); } else walk = 0;
  } else walk = ids[w.a] === 'method' ? seq.method.cur : 0;
  if (phase === 'on') { paint(w.a, w.b, w.p, w.q, dt); meter(clamp(sy / total)); }
  else paint(w.a, w.b, w.p, w.q, dt);
  requestAnimationFrame(loop);
});
window.PORTFOLIO = { logo, go, where: () => where(sy), seg: () => seg, phase: () => phase };
open();
}
