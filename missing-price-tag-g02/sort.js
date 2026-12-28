// The Sort screen. The same in every game: it draws whatever GAME says.
const app = document.getElementById('app'), help = document.getElementById('help');
const INK = '#0b2d4f', BLUE = '#0f74d4', EDGE = '#b5d6f5';
const LOOKS = [{ front: '#ffcb52', weave: '#e29c12', rim: '#ffe28f', dark: '#8f5c00' }, { front: '#8fcaf6', weave: '#4f98d3', rim: '#c6e5fc', dark: '#2b5c8a' }, { front: '#a3dca7', weave: '#61ae6a', rim: '#d0efd2', dark: '#2d6637' }];
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* plays on without saving */ } } };
const FACE = 'assets/zavi-helping.svg';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const icon = (name, size, color = BLUE) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="icon" style="width:${size}px;height:${size}px;color:${color}">${ICONS[name]}</svg>`;
const one = s => app.querySelector(s);

// ---------- Sound ----------
const sounds = { tap: 'assets/sfx-tap.wav', right: 'assets/sfx-correct.mp3', wrong: 'assets/sfx-wrong-answer.mp3' };
let muted = store.get('curiotell-muted') === 'true';
function play(name) { if (muted) return; try { const a = new Audio(sounds[name]); a.volume = name === 'right' ? .08 : .18; a.play().catch(() => {}); } catch { /* fine without sound */ } }

// ---------- Where the child is ----------
const saved = Math.min(+store.get(GAME.id) || 0, GAME.rounds.length - 1);
let page = 'start', round = saved, at = 0, message = null, busy = false, taught = false, ticked = null, timers = [];
const now = () => GAME.rounds[round], card = () => now().cards[at];
const later = (f, ms) => timers.push(setTimeout(f, ms));

// ---------- Sizes ----------
const SIZES = {
  phone: { side: 20, bar: 14, qtop: 106, stage: 267, zh: 172, ask: 35, lh: 41, cw: 196, ch: 188, icon: 92, name: 30, bh: 200, bm: 22, gap: 12, label: 24, sign: 44, hand: 62, mt: 25, mx: 19, mb: 50 },
  small: { side: 16, bar: 8, qtop: 80, stage: 206, zh: 130, ask: 28, lh: 33, cw: 166, ch: 152, icon: 70, name: 24, bh: 152, bm: 16, gap: 12, label: 20, sign: 34, hand: 52, mt: 22, mx: 17, mb: 46 },
  tiny: { side: 12, bar: 4, qtop: 72, stage: 182, zh: 114, ask: 25, lh: 30, cw: 150, ch: 134, icon: 56, name: 21, bh: 132, bm: 12, gap: 10, label: 18, sign: 28, hand: 46, mt: 20, mx: 16, mb: 44 },
  side: { side: 20, bar: 6, qtop: 0, stage: 56, zh: 146, ask: 30, lh: 35, cw: 150, ch: 124, icon: 54, name: 21, bh: 124, bm: 12, gap: 14, label: 19, sign: 28, hand: 46, mt: 20, mx: 16, mb: 44 },
};
const HAIR = 41, FEET = 318, EAR = 205; // lines in Zavi's own drawing
function layout() {
  const W = app.clientWidth, H = app.clientHeight, side = W > H && H < 560;
  const L = { ...SIZES[side ? 'side' : H < 600 || W < 340 ? 'tiny' : H < 720 || W < 390 ? 'small' : 'phone'], W, H, wide: side };
  const n = now().places.length, x0 = side ? Math.max(290, W * .4) : L.side, right = W - L.side, k = L.zh / (FEET - HAIR);
  L.k = k; L.top = H - L.bm - L.bh; L.bw = (right - x0 - (n - 1) * L.gap) / n; L.x = i => x0 + i * (L.bw + L.gap); L.x0 = x0;
  // A short screen takes a little from the card, never from its words
  const room = L.top - L.stage, fit = Math.min(1, (room - 34) / L.ch); L.ch = Math.round(L.ch * fit); L.icon = Math.round(L.icon * (fit < 1 ? fit * .92 : 1));
  L.cx = (x0 + right) / 2 - L.cw / 2; L.cy = Math.round(L.stage + (room - L.ch) / 2 - (fit < 1 ? 4 : -4));
  L.zx = L.side - (280 - EAR) * k; L.zy = side ? H * .5 + L.zh / 2 - FEET * k : L.stage + 3 - FEET * k;
  L.qx = side ? L.side + 92 : L.side + (EAR - 45) * k + 14; L.qw = (side ? x0 - 26 : right) - L.qx; if (side) L.qtop = H * .5 - 58;
  return L;
}

// ---------- Pictures ----------
const sign = (text, size) => text in ICONS ? icon(text, size, { block: '#c4361f', cancel: '#c4361f', 'check-circle': '#23803a', 'currency-rupee-circle': '#a86f00' }[text] || '#0b63b8') : `<b style="font-size:${size * (text.length > 1 ? .62 : .74)}px">${text}</b>`;
// Give it full = { plan, sink } to draw it at the end of a round, with everything that was sorted standing in it.
function holder(i, L, full) {
  const c = LOOKS[i], w = Math.round(L.bw), h = L.bh, basket = now().skin === 'basket', { places, cards } = now();
  const inside = cards.slice(0, at).filter(x => x.in === i), many = places.length > 2, tight = many && h <= 150;
  const svg = (d, cls = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  let back, front, lip, words;
  if (basket) {
    const fl = Math.round(Math.min(30, h * .16)), ry = Math.round(fl * .52), rx = w / 2 - 7, half = s => `M7 ${fl}A${rx} ${ry} 0 0 ${s} ${w - 7} ${fl}`;
    const rim = s => `<path class="edge rim" d="${half(s)}"></path><path d="${half(s)}" stroke="${c.rim}" stroke-width="9"></path>`;
    const count = Math.max(3, Math.floor((w - 40) / 24)), step = (w - 52) / (count - 1);
    back = `<ellipse cx="${w / 2}" cy="${fl}" rx="${rx}" ry="${ry}" fill="${c.dark}" stroke="${INK}" stroke-width="2.5"></ellipse>${rim(1)}`;
    front = `<path class="edge" d="M10 ${fl}A${w / 2 - 10} ${ry} 0 0 0 ${w - 10} ${fl}L${w - 19} ${h - 18}Q${w - 21} ${h} ${w - 39} ${h}H39Q21 ${h} 19 ${h - 18}Z" fill="${c.front}"></path>${tight ? '' : Array.from({ length: count }, (_, j) => `<path d="M${26 + j * step} ${h - 27}v13" stroke="${c.weave}" stroke-width="7"></path>`).join('')}${rim(0)}`;
    lip = fl; words = [fl + ry + 6, tight ? 6 : 30];
  } else {
    const fl = Math.round(Math.min(48, h * .25)), m = many ? 8 : 10;
    back = `<path class="edge" d="M${m} ${fl} ${m + 20} ${fl * .35}H${w - m - 20}L${w - m} ${fl}Z" fill="${c.dark}"></path><path class="edge" d="M${m} ${fl} ${m + 20} ${fl * .35} ${m + 10} 0 0 ${fl * .55}Z" fill="${c.rim}"></path><path class="edge" d="M${w - m} ${fl} ${w - m - 20} ${fl * .35} ${w - m - 10} 0 ${w} ${fl * .55}Z" fill="${c.rim}"></path>`;
    front = `<path class="edge" d="M${m} ${fl}H${w - m}V${h - 9}a9 9 0 0 1-9 9H${m + 9}a9 9 0 0 1-9-9Z" fill="${c.front}"></path><path class="edge" d="M${m} ${fl}H${w - m}l${m * .7} 17H${m * .3}Z" fill="${c.rim}"></path>`;
    lip = fl; words = [fl + 17, 2];
  }
  const show = inside.slice(-3), t = Math.min(46, (w - 40) / 3 + 8);
  const peek = full ? standing(inside, w, lip, full, i) : show.map((x, j) => `<span class="peek" style="left:${20 + j * (w - 40 - t) / 2}px;top:${lip - (basket ? 34 : 32) + j % 2 * 5}px;width:${t}px;height:${t + 14}px;rotate:${[-6, 4, -3][j]}deg">${icon(x.icon || 'help', t * .56)}</span>`).join('');
  const size = Math.round(L.sign * (many ? (tight ? .62 : .8) : 1));
  return `<button class="holder ${full ? 'full' : ''}" data-place="${i}" aria-label="Put ${card()?.name ?? ''} in ${places[i].name}" style="left:${L.x(i)}px;top:${L.top}px;width:${w}px;height:${h}px" ${message ? 'inert' : ''}>${svg(back)}${peek}${svg(front)}
    <span class="words" style="top:${words[0]}px;bottom:${words[1]}px;font-size:${L.label - (many ? 3 : 0)}px"><span class="sign" style="width:${size + 10}px;height:${size + 10}px">${sign(places[i].sign, size)}</span><span class="label">${places[i].name}</span></span>
    ${ticked === i ? `<span class="tick" style="top:${lip - 20}px">${icon('check', 24, '#fff')}</span>` : ''}${!full && inside.length > 3 ? `<span class="count" style="top:${lip - 16}px">${inside.length}</span>` : ''}</button>`;
}
function arrows(L) {
  const n = now().places.length, bottom = L.top - 8, side = L.cy + L.ch * .55;
  const line = (d, x, y) => `<path d="${d}" stroke-dasharray="1 11"></path><path d="M${x - 11} ${y - 13} ${x} ${y} ${x + 11} ${y - 13}"></path>`;
  return `<svg class="arrows" width="${L.W}" height="${L.H}" aria-hidden="true">${now().places.map((_, i) => {
    if (n === 3 && i === 1) { const x = L.x(1) + L.bw / 2, y = L.cy + L.ch + 28; return bottom - y < 14 ? '' : line(`M${x} ${y}V${bottom - 5}`, x, bottom); }
    const d = i ? 1 : -1, sx = i ? L.cx + L.cw + 20 : L.cx - 20, x = Math.max(16, Math.min(L.W - 16, L.x(i) + L.bw / 2 + d * L.bw * (n === 2 ? .14 : 0)));
    return line(`M${sx} ${side}Q${x} ${side} ${x} ${bottom - 6}`, x, bottom);
  }).join('')}</svg>`;
}
const HAND = `<svg class="hand" viewBox="0 0 256 256" aria-hidden="true"><path fill="#fff" d="M196 88a27.900 27.900 0 0 0-13.400 3.400A28 28 0 0 0 140 77.900V44a28 28 0 0 0-56 0v80l-3.800-6.100a28 28 0 0 0-48.400 28.200C64 218 90 248 136 248a88.100 88.100 0 0 0 88-88v-44a28 28 0 0 0-28-28Z"></path><path fill="${INK}" d="M196 88a27.900 27.900 0 0 0-13.400 3.400A28 28 0 0 0 140 77.900V44a28 28 0 0 0-56 0v80l-3.800-6.100a28 28 0 0 0-48.400 28.200C64 218 90 248 136 248a88.100 88.100 0 0 0 88-88v-44a28 28 0 0 0-28-28Zm12 72a72.100 72.100 0 0 1-72 72c-36.600 0-58.400-23.500-89.900-93.400l-.3-.7a12 12 0 0 1 20.800-12l18.700 30A8 8 0 0 0 100 152V44a12 12 0 0 1 24 0v68a8 8 0 0 0 16 0v-12a12 12 0 0 1 24 0v20a8 8 0 0 0 16 0v-4a12 12 0 0 1 24 0Z"></path></svg>`;

// ---------- Screens ----------
const bar = progress => `<div class="bar"><button class="tool" data-do="sound" aria-label="Sound" aria-pressed="${!muted}">${icon(muted ? 'volume-off' : 'volume-up', 30, '#64788e')}</button>${progress === null ? '<span class="grow"></span>'
  : `<span class="track grow" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress * 100)}"><i style="width:${progress * 100}%"></i></span><button class="tool" data-do="hint" aria-label="Hint" ${message || at >= now().cards.length ? 'disabled' : ''}>${icon('lightbulb', 30, '#f2a900')}</button>`}<button class="tool" data-do="help" aria-label="How to play">${icon('help', 30, '#64788e')}</button></div>`;
function box(kind, title, text, button) {
  message = { kind, title, text, button }; render(); const ready = () => { if (!tour) one('.message button')?.focus({ preventScroll: true }); };
  if (one('.message.late') && !calm()) later(ready, 1600); else later(ready, 30); // it can only take focus once it is on the screen
}
let newCard = true;
function render() {
  if (page === 'start' || page === 'end') {
    const end = page === 'end', again = !end && saved > 0 && round > 0;
    app.className = 'cover'; app.innerHTML = `${bar(null)}<div class="hero">${end ? '' : `<span class="tile">${icon(GAME.icons[0], 40)}</span>`}${zavi.slot(end ? 'right' : 'tell')}${end ? '' : `<span class="tile">${icon(GAME.icons[1], 40)}</span>`}</div>
      <h1 tabindex="-1">${end ? GAME.end[0] : GAME.title}</h1><p>${end ? GAME.end[1] : GAME.intro}</p><div class="foot"><button class="go" data-do="${end ? 'again' : 'start'}">${end ? 'Play again' : again ? 'Continue' : 'Start'}</button>${again ? '<button class="plain" data-do="again">Start again</button>' : ''}</div>`;
    zavi.stand(app); return;
  }
  const L = layout(), { cards, places, ask } = now(), finished = at >= cards.length, c = card(), left = cards.length - at - 1, teach = !taught && at === 0 && !message;
  app.className = `play ${L.wide ? 'wide' : ''}`; app.style.cssText = `--side:${L.side}px;--bar:${L.bar}px;--mt:${L.mt}px;--mx:${L.mx}px;--mb:${L.mb}px`;
  const long = c && c.name.length > 12, fs = L.name - (long ? 4 : 0);
  const pace = message?.seen ? 'still' : finished ? 'late' : ''; if (message) message.seen = true; // at the end the child first sees the boxes, then the message comes
  let middle = '';
  if (!finished) {
    const size = Math.round(L.icon * (c.under ? .72 : 1) * (long ? .8 : 1));
    middle = [2, 1].map(j => left >= j ? `<span class="pile" style="left:${L.cx + 11 * j}px;top:${L.cy + 10 * j}px;width:${L.cw - 22 * j}px;height:${L.ch}px;background:${['#eef6fd', '#e2f0fc'][j - 1]}"></span>` : '').join('')
      + (teach ? arrows(L) : '')
      + `<button class="card ${message?.kind === 'wrong' ? 'bad' : ''} ${newCard ? 'new' : ''} ${teach && !newCard ? 'teach' : ''}" data-do="card" aria-label="${c.name}${c.under ? ', ' + c.under : ''}. Choose where it goes." style="left:${L.cx}px;top:${L.cy}px;width:${L.cw}px;height:${L.ch}px;font-size:${fs}px" ${message ? 'inert' : ''}>${c.icon ? icon(c.icon, size) : ''}<span class="label">${c.name}</span>${c.under ? `<span class="under ${c.under[0] === '₹' ? 'price' : ''}">${c.under}</span>` : ''}</button>`
      + (teach ? HAND.replace('class="hand"', `class="hand" style="left:${L.cx + L.cw * .66}px;top:${L.cy + L.ch * .82}px;width:${L.hand}px"`) : '');
  }
  app.innerHTML = `${bar(at / cards.length)}${message ? `<div class="dim ${pace}"></div>` : ''}<h1 tabindex="-1" style="left:${L.qx}px;top:${L.qtop}px;width:${L.qw}px;font-size:${L.ask}px;line-height:${L.lh}px">${ask}</h1>
    <div class="spot" style="left:${L.zx}px;top:${L.zy}px;width:${280 * L.k}px;height:${330 * L.k}px">${zavi.slot()}</div>${finished ? '' : places.map((_, i) => holder(i, L)).join('')}${middle}
    ${message ? `<div class="message ${message.kind} ${pace}" role="status" style="left:${L.x0 - 4}px;right:${L.side - 4}px;bottom:${L.bm - 8}px;min-height:${L.bh + 18}px"><strong>${message.title}</strong><p>${message.text.replace(/\*(.+?)\*/g, '<b>$1</b>')}</p><button class="go" data-do="close">${message.button}</button></div>` : ''}`;
  if (finished) showSorted(L);
  zavi.stand(app); if (newCard) { newCard = false; if (teach) later(() => one('.card.new')?.classList.replace('new', 'teach'), 450); }
}
// The end of a round: the same boxes or baskets, now with everything standing in them.
// Little cards with names if they fit, otherwise pictures alone. The back row stands higher.
// Every place follows the same plan, so names never show in one and go missing in the other.
function planFor(groups, w, room) {
  const most = Math.max(...groups.map(g => g.length)), cards = groups.flat(), word = Math.max(...cards.flatMap(c => c.name.split(' ')).map(x => x.length));
  const plan = (per, named) => { const rows = Math.ceil(most / per); return { per, named, rows, cw: Math.min(named ? 96 : 56, (w - 26 - (per - 1) * 6) / per), ch: Math.min(named ? 108 : 60, (room - 6) / rows) }; };
  const named = [plan(Math.min(2, most), true), plan(1, true)].find(p => p.ch >= (cards.some(c => c.name.length * 9 > p.cw - 12) ? 74 : 62) && p.cw >= word * 9.6 + 14 && cards.every(c => c.name.length * 9 <= (p.cw - 12) * 1.8)); if (named) return named;
  const across = Math.max(1, Math.floor((w - 20) / 42)), high = Math.max(1, Math.floor(room / 42));
  for (let per = Math.min(2, across); per <= across; per++) if (Math.ceil(most / per) <= high) return plan(per, false);
  return { per: across, named: false, rows: high, cw: 36, ch: Math.min(60, (room - 6) / high) };
}
function standing(all, w, lip, { plan: p, sink }, place) {
  const space = p.per * p.rows, over = all.length > space, cards = over ? [...all.slice(0, space - 1), { name: `${all.length - space + 1} more`, more: all.length - space + 1 }] : all;
  const rows = Math.ceil(cards.length / p.per);
  return Array.from({ length: rows }, (_, row) => rows - 1 - row).map(row => cards.slice(row * p.per, (row + 1) * p.per).map((c, j, line) => {
    const left = w / 2 + (j - (line.length - 1) / 2) * (p.cw + 6) - p.cw / 2, size = p.named ? Math.min(38, p.ch * .38) : Math.min(p.cw, p.ch) * .6;
    return `<span class="mini" role="img" aria-label="${c.name}" style="left:${left}px;top:${lip - sink - (row + 1) * p.ch}px;width:${p.cw}px;height:${p.ch + (row ? 0 : sink) + 24}px;--tilt:${line.length > 1 ? (j ? 3 : -3) : row % 2 ? 2 : -2}deg;--sink:${sink}px;--d:${place * 120 + (row * p.per + j) * 90}ms"><span style="height:${p.ch - 8}px">${c.more ? `<b>+${c.more}</b>` : icon(c.icon || 'help', size)}${p.named ? `<b>${c.name}</b>${p.ch >= 88 && c.under ? `<i class="${c.under[0] === '₹' ? 'price' : ''}">${c.under}</i>` : ''}` : ''}</span></span>`;
  }).join('')).join('');
}
function showSorted(L) {
  const m = one('.message'), base = (m ? m.offsetTop : L.top) - 4, groups = now().places.map((_, i) => now().cards.filter(c => c.in === i)); // base = where the message will reach
  const lip = L.top + (now().skin === 'basket' ? Math.round(Math.min(30, L.bh * .16)) : Math.round(Math.min(48, L.bh * .25)));
  const full = { plan: planFor(groups, L.bw, base - L.stage - 14), sink: lip - base };
  m?.insertAdjacentHTML('beforebegin', groups.map((_, i) => holder(i, L, full)).join(''));
}

// ---------- A new round ----------
// It starts straight away. Only when something has changed, a full screen says what is new.
function openRound(n) {
  round = n; at = 0; message = null; ticked = null; newCard = true; timers.forEach(clearTimeout); timers = []; store.set(GAME.id, String(n));
  const { news } = now(), begin = () => { zavi.leaveCopy(cover ?? app); page = 'play'; busy = false; render(); zavi.say('tell', 400); one('h1').focus({ preventScroll: true }); };
  let cover = null; if (!news) { begin(); return; }
  busy = true; cover = document.createElement('button'); cover.id = 'news'; cover.className = `look-${n % 4}`; cover.setAttribute('aria-label', `${news.text} Tap to go on.`);
  cover.innerHTML = `<span class="awning"></span><span class="news-words"><span class="news-tile">${icon(news.icon, 64)}</span><strong>${news.text}</strong></span><span class="news-stage"><span class="news-zavi">${zavi.slot().replace(/div/g, 'span')}</span></span>`;
  zavi.leaveCopy(app); document.body.append(cover); zavi.stand(cover); zavi.say('hello', 350); cover.focus({ preventScroll: true });
  let gone = false; const go = () => { if (gone) return; gone = true; clearTimeout(timer); begin(); cover.classList.add('leave'); setTimeout(() => cover.remove(), calm() ? 0 : 480); };
  const timer = setTimeout(go, 3600); cover.onclick = go;
}

// ---------- Sorting ----------
function put(i, from = '') {
  if (busy || message || page !== 'play' || at >= now().cards.length) return;
  const c = card(), el = one('.card'), good = c.in === i, keyboard = document.activeElement?.matches?.('.holder');
  busy = true; taught = true; app.querySelectorAll('.arrows,.hand').forEach(x => x.remove()); el.classList.remove('teach', 'new'); lift(-1);
  const place = one(`[data-place="${i}"]`).getBoundingClientRect(), base = el.offsetParent.getBoundingClientRect();
  const x = place.left - base.left + place.width / 2 - el.offsetLeft - el.offsetWidth / 2, y = place.top - base.top - el.offsetTop - el.offsetHeight * .5, start = from || 'none';
  const drop = `translate(${x}px,${y}px) scale(.55)`, fast = calm() ? 1 : 0; el.style.transform = ''; el.classList.remove('drag');
  if (good) {
    const fly = el.animate([{ transform: start }, { transform: drop, opacity: 1, offset: .65 }, { transform: `translate(${x}px,${y + 60}px) scale(.3)`, opacity: 0 }], { duration: fast || 380, easing: 'ease-in', fill: 'forwards' });
    fly.onfinish = () => {
      play('right'); at++; ticked = i; newCard = true; render(); zavi.say('right');
      if (at < now().cards.length) { busy = false; if (keyboard) one('.card').focus(); later(() => { ticked = null; one('.tick')?.remove(); }, 1300); return; }
      ticked = null; busy = false; box('right', 'All sorted!', now().done, 'Next');
    };
  } else {
    const back = el.animate([{ transform: start }, { transform: drop, offset: .45 }, { transform: drop, offset: .58 }, { transform: 'none' }], { duration: fast || 620, easing: 'ease-in-out' });
    back.onfinish = () => { busy = false; play('wrong'); box('wrong', 'Not quite', c.why, 'Try again'); zavi.say('wrong'); };
  }
}
const lift = i => app.querySelectorAll('.holder').forEach((h, j) => h.classList.toggle('lift', i === j));
// Drag: the card follows the finger. The place under the finger, or under the middle of the card, lifts up.
let hold = null, dragged = false;
app.addEventListener('pointerdown', e => {
  const el = e.target.closest('.card'); dragged = false; if (!el || e.button || busy || message || hold) return;
  hold = { el, id: e.pointerId, x: e.clientX, y: e.clientY, over: -1, to: '' }; try { el.setPointerCapture(e.pointerId); } catch { /* moves still reach the page */ }
});
addEventListener('pointermove', e => {
  if (!hold || e.pointerId !== hold.id) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y;
  if (!dragged) { if (Math.hypot(dx, dy) < 6) return; dragged = true; hold.el.classList.remove('teach', 'new'); hold.el.classList.add('drag'); app.querySelectorAll('.arrows,.hand').forEach(x => x.remove()); }
  hold.to = `translate(${dx}px,${dy}px) rotate(${Math.max(-10, Math.min(10, dx / 12))}deg) scale(.86)`; hold.el.style.transform = hold.to;
  const L = [...app.querySelectorAll('.holder')].map(h => h.getBoundingClientRect()), r = hold.el.getBoundingClientRect(), mx = r.left + r.width / 2, low = r.bottom;
  const hit = (x, y) => L.findIndex(b => x > b.left - 5 && x < b.right + 5 && y > b.top - 6);
  let over = hit(e.clientX, e.clientY); if (over < 0) over = hit(mx, low - 26); if (over !== hold.over) { hold.over = over; lift(over); }
});
function letGo(e, cancel) {
  if (!hold || e.pointerId !== hold.id) return; const h = hold; hold = null; if (!dragged) return;
  if (!cancel && h.over >= 0) { put(h.over, h.to); return; }
  h.el.classList.remove('drag'); h.el.style.transform = ''; lift(-1); if (!calm()) h.el.animate([{ transform: h.to }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.3)' });
}
addEventListener('pointerup', e => letGo(e, false)); addEventListener('pointercancel', e => letGo(e, true));

app.addEventListener('click', e => {
  if (dragged) { dragged = false; return; }
  const place = e.target.closest('[data-place]'); if (place) { put(+place.dataset.place); return; }
  const what = e.target.closest('[data-do]')?.dataset.do; if (!what || busy) return; if (what !== 'sound' && what !== 'card') play('tap');
  if (what === 'sound') { muted = !muted; store.set('curiotell-muted', String(muted)); render(); one('[data-do="sound"]').focus({ preventScroll: true }); }
  if (what === 'help') startTour();
  if (what === 'hint') { box('hint', 'Hint', card().hint, 'Got it'); zavi.say('hint'); }
  if (what === 'start') openRound(round);
  if (what === 'again') { taught = false; openRound(0); }
  if (what === 'card') { // a tap on the card shows where it can go
    if (e.detail === 0) one('.holder').focus();
    if (!calm()) app.querySelectorAll('.holder').forEach((h, i) => h.animate([{ transform: 'none' }, { transform: 'translateY(-10px)' }, { transform: 'none' }], { duration: 320, delay: i * 90, easing: 'ease-out' }));
  }
  if (what === 'close') {
    const kind = message.kind; message = null;
    if (kind !== 'right') { render(); zavi.say('idle'); one('.card').focus({ preventScroll: true }); return; }
    if (round + 1 < GAME.rounds.length) openRound(round + 1); else { store.set(GAME.id, '0'); page = 'end'; round = 0; at = 0; render(); play('right'); one('h1').focus({ preventScroll: true }); }
  }
});

// ---------- "?" tour, the same as in the Choose games ----------
// Lights up one part of the screen at a time and points at it. Only the parts on the screen right now are shown.
const STOPS = [
  ['.card', () => 'Look at this card. Where does it go?'],
  ['button.holder:not([inert])', () => `Drag it into the right ${now().skin}. Or just tap the ${now().skin}.`],
  ['.tool[data-do="hint"]:not(:disabled)', () => 'Stuck? Tap here for a hint.'],
  ['.message .go', () => 'Tap here to go on.'],
  ['[data-do="start"]', () => 'Tap here to start.'],
  ['.foot [data-do="again"]', () => 'Tap here to play again.'],
];
let tour = null;
function startTour() {
  const stops = STOPS.filter(([selector]) => one(selector)); if (!stops.length) return;
  document.body.classList.add('touring'); tour = { stops, index: 0 };
  help.innerHTML = '<div class="tour-spot"></div><div class="tour-arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2 3 12h5v10h8V12h5Z"></path></svg></div><div class="tour-card"><img class="face" src="' + FACE + '" alt="Zavi"><p class="tour-text" aria-live="polite"></p><div class="tour-row"><span class="tour-count"></span><button class="tour-skip" data-tour="skip">Skip</button><button class="go" data-tour="next">Next</button></div></div>';
  help.classList.remove('moving'); help.showModal(); showStop();
}
function showStop() {
  const { stops, index } = tour, last = index === stops.length - 1, next = help.querySelector('[data-tour="next"]');
  help.querySelector('.tour-text').textContent = stops[index][1](); help.querySelector('.tour-count').textContent = `${index + 1} of ${stops.length}`;
  next.textContent = last ? 'Got it' : 'Next'; help.querySelector('.tour-skip').hidden = last; placeTour(); next.focus({ preventScroll: true });
}
// The light goes on the target, the words where there is room, and the arrow between them.
function placeTour() {
  if (!tour) return; const boxes = [...app.querySelectorAll(tour.stops[tour.index][0])].map(e => e.getBoundingClientRect()); if (!boxes.length) { endTour(); return; }
  const min = k => Math.min(...boxes.map(b => b[k])), max = k => Math.max(...boxes.map(b => b[k])), pad = 7, vw = document.documentElement.clientWidth, vh = innerHeight;
  const left = Math.max(3, min('left') - pad), top = Math.max(3, min('top') - pad), right = Math.min(vw - 3, max('right') + pad), bottom = Math.min(vh - 3, max('bottom') + pad);
  const spot = help.querySelector('.tour-spot'), words = help.querySelector('.tour-card'), arrow = help.querySelector('.tour-arrow');
  Object.assign(spot.style, { left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${bottom - top}px` });
  const w = words.offsetWidth, h = words.offsetHeight, gap = 42, edge = 10, midX = (left + right) / 2, midY = (top + bottom) / 2, keep = (v, m) => Math.max(edge, Math.min(v, m - edge));
  let side = 'over', x = (vw - w) / 2, y = vh - h - edge;
  if (bottom + gap + h <= vh - edge) { side = 'below'; x = keep(midX - w / 2, vw - w); y = bottom + gap; }
  else if (top - gap - h >= edge) { side = 'above'; x = keep(midX - w / 2, vw - w); y = top - gap - h; }
  else if (right + gap + w <= vw - edge) { side = 'right'; x = right + gap; y = keep(midY - h / 2, vh - h); }
  else if (left - gap - w >= edge) { side = 'left'; x = left - gap - w; y = keep(midY - h / 2, vh - h); }
  else if (midY > vh / 2) y = edge;
  Object.assign(words.style, { left: `${x}px`, top: `${y}px` }); arrow.dataset.side = side;
  const point = { below: [midX, bottom + gap / 2], above: [midX, top - gap / 2], right: [right + gap / 2, midY], left: [left - gap / 2, midY] }[side];
  if (point) Object.assign(arrow.style, { left: `${point[0]}px`, top: `${point[1]}px` });
  requestAnimationFrame(() => help.classList.add('moving')); // glide between stops, but not to the first one
}
function endTour() { tour = null; help.close(); }
help.addEventListener('click', e => { if (!tour) return; play('tap'); if (e.target.closest('[data-tour="skip"]') || tour.index === tour.stops.length - 1) endTour(); else { tour.index++; showStop(); } });
help.addEventListener('cancel', e => { e.preventDefault(); endTour(); });
help.addEventListener('close', () => { document.body.classList.remove('touring'); one('[data-do="help"]')?.focus({ preventScroll: true }); });
addEventListener('resize', () => requestAnimationFrame(() => requestAnimationFrame(placeTour)));

let drawnAt = ''; new ResizeObserver(() => { const s = `${app.clientWidth}x${app.clientHeight}`; if (s === drawnAt) return; drawnAt = s; if (!busy && !hold) render(); else later(() => page === 'play' && !busy && render(), 700); }).observe(app);
render();
