// CurioTell money games: the parts every game shares. This file is the same in every game.
//
// game.js loads after this file and sets four things:
//   art     picture name and its file
//   words   new words the child can tap to learn
//   places  where the money is: the wallet, and the bank if the game needs it
//   game    the first and last screens, how each question looks, and what an answer does
//
// game.view() describes the question on the screen:
//   key, items, itemsKey   a new key is a new question; a new itemsKey is a new card or bill
//   money                  what is in each place now. Leave it out when the question must not show it
//   have                   the same amounts, for the word cards only, when money is left out
//   scene, ask             the two lines of the question
//   answers                made with choices() or checkButton()
//   hint                   { text, ... } shown by the bulb
//   moves                  money that travels when the question starts: { from, to, amount, tone: 'up' or 'down' }
//   movesFirst             true when the money moves before any of the question shows

const app = document.querySelector('#app'), wordBox = document.querySelector('#word-box'), help = document.querySelector('#help');
const state = { screen: 'opening', message: null, tapped: null };
let view = null;

// ---------- Small helpers ----------
const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const one = selector => app.querySelector?.(selector) ?? null;
const shuffle = items => { const out = [...items]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
const store = { get(key) { try { return localStorage.getItem(key); } catch { return null; } }, set(key, value) { try { localStorage.setItem(key, value); } catch { /* nothing is lost if it cannot be saved */ } } };
const picture = (name, className = '') => `<img class="${className}" src="${art[name]}" alt="" draggable="false">`;
const tick = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const icon = path => `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;
const icons = {
  on: icon('M160,32.25V223.69a8.29,8.29,0,0,1-3.91,7.18,8,8,0,0,1-9-.56l-65.57-51A4,4,0,0,1,80,176.16V79.84a4,4,0,0,1,1.55-3.15l65.57-51a8,8,0,0,1,10,.16A8.27,8.27,0,0,1,160,32.25ZM60,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H60a4,4,0,0,0,4-4V84A4,4,0,0,0,60,80Zm126.77,20.84a8,8,0,0,0-.72,11.3,24,24,0,0,1,0,31.72,8,8,0,1,0,12,10.58,40,40,0,0,0,0-52.88A8,8,0,0,0,186.74,100.84Zm40.89-26.17a8,8,0,1,0-11.92,10.66,64,64,0,0,1,0,85.34,8,8,0,1,0,11.92,10.66,80,80,0,0,0,0-106.66Z'),
  off: icon('M213.92,210.62a8,8,0,1,1-11.84,10.76L160,175.09v48.6a8.29,8.29,0,0,1-3.91,7.18,8,8,0,0,1-9-.56l-65.55-51A4,4,0,0,1,80,176.18V87.09L42.08,45.38A8,8,0,1,1,53.92,34.62Zm-27.21-55.46a8,8,0,0,0,11.29-.7,40,40,0,0,0,0-52.88,8,8,0,1,0-12,10.57,24,24,0,0,1,0,31.72A8,8,0,0,0,186.71,155.16Zm40.92-80.49a8,8,0,1,0-11.92,10.66,64,64,0,0,1,0,85.34,8,8,0,1,0,11.92,10.66,80,80,0,0,0,0-106.66ZM153,119.87a4,4,0,0,0,7-2.7V32.25a8.27,8.27,0,0,0-2.88-6.4,8,8,0,0,0-10-.16L103.83,59.33a4,4,0,0,0-.5,5.85ZM60,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H60a4,4,0,0,0,4-4V84A4,4,0,0,0,60,80Z'),
  help: icon('M144,180a16,16,0,1,1-16-16A16,16,0,0,1,144,180Zm92-52A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128ZM128,64c-24.26,0-44,17.94-44,40v4a12,12,0,0,0,24,0v-4c0-8.82,9-16,20-16s20,7.18,20,16-9,16-20,16a12,12,0,0,0-12,12v8a12,12,0,0,0,23.73,2.56C158.31,137.88,172,122.37,172,104,172,81.94,152.26,64,128,64Z'),
};
const faces = { happy: 'assets/zavi-happy.svg', helping: 'assets/zavi-helping.svg' };
const avatar = mood => `<span class="avatar" role="img" aria-label="Zavi"><img src="${faces[mood]}" alt=""></span>`;

// ---------- Sound ----------
const sounds = { tap: 'assets/sfx-tap.wav', right: 'assets/sfx-correct.mp3', wrong: 'assets/sfx-wrong-answer.mp3' };
let muted = store.get('curiotell-muted') === 'true';
function playSound(name) {
  if (muted || typeof Audio === 'undefined') return;
  try { const sound = new Audio(sounds[name]); sound.volume = name === 'right' ? 0.08 : 0.18; sound.play().catch(() => {}); } catch { /* the game works without sound */ }
}

// ---------- 1 Top bar ----------
let shownProgress = 0;
function progressBar() {
  const now = game.done(), from = Math.min(shownProgress, now); shownProgress = now;
  return `<div class="progress" role="progressbar" aria-label="Questions done" aria-valuemin="0" aria-valuemax="${game.total}" aria-valuenow="${now}" style="--progress:${now / game.total * 100}%;--from:${from / game.total * 100}%"><span class="${from < now ? 'filling' : ''}"></span></div>`;
}
const topBar = () => `<div class="topline"><button class="icon-button" data-action="sound" aria-label="Sound" aria-pressed="${muted}" data-tip="${muted ? 'Sound on' : 'Sound off'}">${muted ? icons.off : icons.on}</button>${view ? progressBar() : '<span></span>'}${view ? `<button class="icon-button bulb" data-action="hint" aria-label="Hint" data-tip="Hint" ${state.message ? 'disabled' : ''}>${picture('bulb')}</button>` : '<span></span>'}<button class="icon-button" data-action="help" aria-label="How to play" data-tip="How to play">${icons.help}</button></div>`;

// ---------- 2 Money ----------
// Each amount counts up or down, and a small badge says by how much.
let shownMoney = null, counting = [];
function moneyRow() {
  if (!view.money) { shownMoney = null; return ''; }
  const now = view.money, from = shownMoney ?? now.map(() => 0), first = !shownMoney; shownMoney = now;
  return `<div class="money">${places.map((place, i) => {
    const change = now[i] - from[i], look = state.message?.look === place.key;
    const badge = change && !first ? `<span class="change ${change > 0 ? 'up' : 'down'}" aria-hidden="true">${change > 0 ? '+' : '−'}₹${Math.abs(change)}</span>` : '';
    return `<button class="chip ${place.key} ${look && newMessage ? 'look' : ''}" data-action="place" aria-label="${place.name}: ₹${now[i]}. What is this?" aria-expanded="false" aria-describedby="${place.key}-note">${picture(place.key)}<span class="chip-name">${place.name}</span><strong data-from="${from[i]}" data-to="${now[i]}">₹${from[i]}</strong>${badge}<span class="chip-note" id="${place.key}-note" role="tooltip">${place.note}</span></button>`;
  }).join('')}</div>`;
}
function countMoney(delay) {
  counting.forEach(clearTimeout); counting = [];
  [...(app.querySelectorAll?.('.chip strong') ?? [])].forEach((figure, i) => {
    let value = Number(figure.dataset.from); const to = Number(figure.dataset.to);
    if (value === to) return;
    if (calm()) { figure.textContent = '₹' + to; return; }
    const pace = Math.max(20, Math.min(110, 900 / Math.abs(to - value)));
    const step = () => { value += Math.sign(to - value); figure.textContent = '₹' + value; if (value !== to) counting[i] = setTimeout(step, pace); };
    counting[i] = setTimeout(step, delay);
  });
}
function togglePlace(chip) { const open = !chip.classList.contains('open'); closePlaces(); chip.classList.toggle('open', open); chip.setAttribute('aria-expanded', String(open)); }
function closePlaces() { (app.querySelectorAll?.('.chip.open') ?? []).forEach(chip => { chip.classList.remove('open'); chip.setAttribute('aria-expanded', 'false'); }); }

// An amount travels from one spot to another, so the child sees where the money comes from and where it goes.
const flight = 700, landing = .84; // it lands a little before it fades out
function fly({ from, to, amount, tone }) {
  const a = one(from), b = one(to);
  if (!a || !b || calm() || !app.animate) return;
  const middle = element => { const r = element.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const chip = document.createElement('span'); chip.className = `fly ${tone}`; chip.textContent = `₹${amount}`; document.body.append(chip);
  const w = chip.offsetWidth / 2, h = chip.offsetHeight / 2, at = ([x, y], size) => `translate(${x - w}px, ${y - h}px) scale(${size})`;
  const start = middle(a), end = middle(b);
  chip.animate([
    { transform: at(start, .7), opacity: 0 }, { transform: at(start, 1), opacity: 1, offset: .18, easing: 'cubic-bezier(.5,0,.3,1)' },
    { transform: at(end, 1), opacity: 1, offset: landing }, { transform: at(end, .8), opacity: 0 },
  ], { duration: flight, fill: 'both' }).onfinish = () => chip.remove();
}
let takeOff = null;
function moveMoney(moves, start, count) {
  clearTimeout(takeOff); document.querySelectorAll?.('.fly').forEach(chip => chip.remove());
  if (moves) takeOff = setTimeout(() => moves.forEach(fly), start);
  countMoney(count);
}

// ---------- 3 Question ----------
// New words are yellow in the first question that uses them, until the child taps them.
const metWords = {}, openedWords = new Set();
const markWords = line => line.replace(new RegExp(`\\b(${Object.keys(words).join('|')})(s?)\\b([.,?!]?)`, 'gi'), (all, root, more, mark) => {
  const match = root + more; // the full stop stays with its word
  const word = root.toLowerCase(); metWords[word] ??= view.key;
  return `<span class="keep"><button class="word ${metWords[word] === view.key && !openedWords.has(word) ? 'new' : ''}" data-word="${word}" aria-label="${match}: tap to learn this word">${match}</button>${mark}</span>`;
});
const question = () => `<h1 tabindex="-1" class="question"><span class="scene">${markWords(view.scene)}</span> <span class="ask">${markWords(view.ask)}</span></h1>`;

// Four lines fit beside Zavi. A longer question gets smaller letters, so the items never move.
function fitQuestion() {
  const box = one('.question'); if (!box?.getClientRects) return;
  box.classList.remove('long');
  const words = document.createRange(); words.selectNodeContents(box);
  if (words.getBoundingClientRect().height > parseFloat(getComputedStyle(box).lineHeight) * 4.3) box.classList.add('long');
}

// ---------- 4 Items ----------
const ways = { cash: ['wallet', 'Cash'], card: ['card', 'Card'], upi: ['upi', 'UPI'] };
const payBy = way => way === 'either' ? 'Cash or card' : `${picture(ways[way][0])}${ways[way][1]}`;
const paidTick = `<span class="paid-tick" role="img" aria-label="Paid">${tick}</span>`;
// "Highlighter pen": a message can ask for marks such as ['price-0', 'price-1'], drawn one after the other.
function marked(name, inside, className = '') {
  const at = state.message?.marks?.indexOf(name) ?? -1;
  return `<span class="${className}">${at < 0 ? inside : `<span class="mark" style="--i:${at}">${inside}</span>`}</span>`;
}
// One thing: a plain card.
const card = ({ art: image, name, price, pay, paid }) => `<div class="card">${picture(image)}<span class="name">${name}</span>${pay ? `<span class="pay">${payBy(pay)}</span>` : '<span></span>'}<b class="price">₹${price}</b>${paid ? paidTick : ''}</div>`;
// Several prices: a bill. Each line is { art, name, price, pay }. Leave pay out when there is only one way to pay. It can also be
//   paid    'cash' or 'card' when it is paid, justPaid when that has only just happened
//   here    the line the question is about, next when the band should slide down to it
//   was     the way to pay before its sign changed
//   on      picked by the child (only when the bill has a pick list), just, good
// total is the number to show, or '?' while the child is working it out.
function bill(lines, { pick, total } = {}) {
  const rows = lines.map((line, i) => {
    const way = line.paid ?? line.pay;
    const pay = !line.pay ? '' : line.was ? `<span class="pay changed"><span class="sign-old" aria-hidden="true">${payBy(line.was)}</span><span class="sign-now">${payBy(way)}</span></span>` : marked(`pay-${i}`, payBy(way), 'pay');
    const inside = `${picture(line.art)}<span class="name">${line.name}</span>${pay}${marked(`price-${i}`, `₹${line.price}`, 'price')}${line.paid ? paidTick : ''}`;
    const look = ['row', line.here && 'here', line.next && 'next', line.paid && 'paid', line.justPaid && 'just-paid', line.on && 'on', line.just && 'just', line.good && 'good'].filter(Boolean).join(' ');
    return pick ? `<button class="${look}" data-pick="${line.name}" aria-pressed="${Boolean(line.on)}" aria-label="${line.name}, ₹${line.price}" ${state.message ? 'disabled' : ''}>${inside}<span class="box">${tick}</span></button>` : `<div class="${look}">${inside}</div>`;
  }).join('');
  const sum = total === undefined ? '' : `<div class="row total"><span class="name">Total</span>${total === '?' ? '<span class="price"><span class="asking">?</span></span>' : marked('total', `₹${total}`, 'price').replace(/^<span class="price">/, newMessage ? '<span class="price printed"><span class="asked" aria-hidden="true">?</span>' : '$&')}</div>`;
  return `<div class="bill ${pick ? 'pick' : ''} ${!lines[0].pay ? 'no-pay' : lines.some(line => line.pay === 'either') ? '' : 'one-way'}"><div class="bill-head" aria-hidden="true"><span>Item</span>${lines[0].pay ? '<span>Pay by</span>' : ''}<span>Price</span></div>${rows}${sum}</div>`;
}

// ---------- 5 Answers ----------
// Each option is { value, label, art }. rows puts one option on each line.
const tapped = value => state.tapped === String(value) ? state.message?.kind === 'right' || state.message?.kind === 'spotted' ? 'good' : 'bad' : '';
const choices = (options, { rows, className = '' } = {}) => `<div class="choices ${rows ? 'rows' : ''}" ${state.message ? 'inert' : ''}>${options.map(({ value, label, art: image }) => `<button class="choice ${className} ${tapped(value)}" data-choice="${value}">${image ? picture(image) : ''}${label}</button>`).join('')}</div>`;
// Money answers: the icon, the word and the amount for each place, on one line.
const amounts = pair => places.map((place, i) => `<span class="half">${picture(place.key)}<span>${place.name}</span> <b>₹${pair[i]}</b></span>`).join(' ');
const checkButton = ready => `<button class="primary check" data-action="check" ${ready && !state.message ? '' : 'disabled'}>Check</button>`;

// ---------- Message ----------
// kind is hint, right, wrong or spotted. Extra parts: blocks, marks, look, moves, button, action.
const buttons = { hint: ['Got it', 'close'], wrong: ['Try again', 'close'], right: ['Continue', 'next'], spotted: ['Go back', 'back'] };
let shownMessage = null, newMessage = false;
function tell(kind, title, text, extra = {}) {
  if (kind !== 'hint') playSound(kind === 'wrong' ? 'wrong' : 'right');
  state.message = { kind, title, text, ...extra }; render();
}
// Each sentence stays together, so a line never breaks in the middle of one if it can start on a new line.
const sentences = text => text.replace(/[^.!?]+[.!?]+/g, sentence => `<span>${sentence.trim()}</span> `);
function messageBox() {
  const m = state.message; if (!m) return '';
  const [label, action] = buttons[m.kind], late = m.kind !== 'hint';
  const last = m.kind === 'right' && game.done() === game.total;
  return `<section class="message ${m.kind} ${newMessage ? 'enter' : ''} ${late ? 'late' : ''}" role="status" style="--late:${late ? .34 : 0}s"><div class="message-title"><strong>${m.title}</strong></div><p>${sentences(m.text)}</p>${m.blocks ? compare(m.blocks, late) : ''}<button class="primary" data-action="${m.action ?? action}">${m.button ?? (last ? 'Finish' : label)}</button></section>`;
}
// Two rows of ₹5 blocks, so the child can see "enough" and "how much more". The price row counts up block by block.
// solved also shows the answer: the blocks left over, or the blocks that were missing.
function compare({ have, haveName = 'You have', cost, costName, solved }, late) {
  const own = have / 5, need = cost / 5, n = Math.max(5, own, need), label = n > 5 ? '' : '₹5', beat = need > 5 ? .08 : .16;
  const blocks = (count, look) => Array.from({ length: count }, (_, i) => `<i class="${look(i)}" style="--i:${i}">${look(i) === 'missing' ? '' : label}</i>`).join('');
  return `<div class="compare" aria-hidden="true" style="--n:${n};--beat:${beat}s;--after:${((late ? .34 : 0) + .6 + need * beat).toFixed(2)}s"><span>${haveName}</span><span class="blocks have">${blocks(Math.max(own, need), i => i >= own ? (solved ? 'found' : 'missing') : solved && i >= need ? 'extra' : '')}</span>${solved && need > own ? `<b class="left sum">₹${cost}</b>` : `<b>₹${have}</b>`}<span>${costName}</span><span class="blocks cost">${blocks(need, () => '')}</span><b class="sum">₹${cost}</b></div>`;
}
let leaving = false;
function closeMessage(then) {
  const box = one('.message');
  if (!box || calm()) { then(); return; }
  leaving = true; box.classList.remove('enter'); box.classList.add('leave');
  setTimeout(() => { leaving = false; then(); }, 260);
}
function clearMessage() { state.message = null; state.tapped = null; render(); }

// ---------- First and last screens ----------
function openingScreen() {
  const { pictures, title, text, button, again } = game.opening();
  return `<div class="content"><div class="hero" aria-hidden="true">${pictures.map((name, i) => `<img src="${art[name]}" alt="" style="--i:${i}">`).join(zavi.slot('tell'))}</div><h1 tabindex="-1">${title}</h1><p>${text}</p><div class="answers"><button class="primary start" data-action="start">${button}</button>${again ? `<button class="quiet" data-action="again">${again}</button>` : ''}</div></div>`;
}
const party = () => `<div class="hero"><div class="party" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => {
  const turn = i / 22 * Math.PI * 2 + (i % 3) * .12, far = [112, 86, 132][i % 3], down = Math.sin(turn) > 0 ? .6 : .86;
  return `<i style="--x:${Math.round(Math.cos(turn) * far)}px;--y:${Math.round(Math.sin(turn) * far * down)}px;--r:${i * 67 % 360}deg;--d:${i % 5 * 40}ms;--c:var(--p${i % 4})"></i>`;
}).join('')}<span class="party-disc"></span>${zavi.slot('right')}</div></div>`;
const finishScreen = () => `<div class="content">${party()}<h1 tabindex="-1">You did it!</h1><p>${game.finish}</p><div class="answers"><button class="primary again" data-action="again">Play again</button></div></div>`;

// ---------- A new day, or a new part ----------
// Covers the screen for a moment so the child knows something new is starting. Then it opens onto the next question.
//   chapter({ part, parts, title, text, pictures, look }, then)   a full screen: day 2 of 4, what is different today
//   chapter({ title }, then)                                      a quick banner, for one more question in the same round
// It goes on by itself. A tap goes on at once.
let covering = null;
function chapter({ part, parts, title, text = '', pictures, look = 0 }, then) {
  if (typeof document.createElement !== 'function') { then(); return; }
  covering?.remove(); closePlaces();
  const cover = document.createElement('button'), full = Boolean(pictures), quick = calm();
  cover.type = 'button'; covering = cover; cover.id = 'chapter'; cover.className = `${full ? 'full' : 'banner'} look-${look}`;
  cover.setAttribute('aria-label', `${title}. ${text} Tap to go on.`);
  const days = full ? `<span class="days">${Array.from({ length: parts }, (_, i) => `<i class="${i < part - 1 ? 'done' : i === part - 1 ? 'today' : ''}">${i < part - 1 ? tick : i + 1}</i>`).join('')}</span>` : '';
  cover.innerHTML = full
    ? `<span class="awning"></span><span class="chapter-words">${days}<strong>${title}</strong><span class="chapter-text">${text}</span></span><span class="chapter-stage">${picture(pictures[0])}${zavi.slot().replace(/div/g, 'span')}${picture(pictures[1])}</span>`
    : `<span class="ribbon"><strong>${title}</strong></span>`;
  document.body.append(cover);
  if (full) { zavi.leaveCopy(app); zavi.stand(cover); zavi.say('hello', 350); }
  cover.focus({ preventScroll: true });
  let left = false;
  const leave = () => {
    if (left) return; left = true; clearTimeout(timer);
    zavi.leaveCopy(cover); then();
    cover.classList.add('leave');
    setTimeout(() => { cover.remove(); if (covering === cover) covering = null; }, quick ? 0 : 520);
  };
  const timer = setTimeout(leave, full ? 3400 : 1250), ready = performance.now() + (quick ? 0 : 450);
  cover.addEventListener('click', () => { if (performance.now() > ready) leave(); });
}

// ---------- Draw ----------
function render() {
  const before = view;
  const shownBefore = shownMessage;
  newMessage = Boolean(state.message) && state.message !== shownMessage; shownMessage = state.message;
  view = state.screen === 'round' ? game.view() : null;
  // Only a new question, a new bill or a new message moves. Everything else stays perfectly still.
  const newQuestion = Boolean(view) && view.key !== before?.key, newItems = Boolean(view) && view.itemsKey !== before?.itemsKey;
  app.className = ['frame', `screen-${state.screen}`, newQuestion && 'new-question', newItems && 'new-items', newMessage && 'new-message'].filter(Boolean).join(' ');
  if (view) {
    const moves = newQuestion ? view.moves : newMessage ? state.message.moves : null;
    const start = newMessage ? 560 : view.movesFirst ? 180 : 420, lands = moves ? start + flight * landing : 0;
    // Money that arrives is counted when it lands. Money that leaves is counted as it goes.
    const count = !moves ? 300 : moves[0].tone === 'up' ? lands : start + 100, wait = newQuestion ? lands : 0;
    const inside = `${moneyRow()}<div class="middle">${question()}<div class="items">${zavi.slot()}${view.items}</div></div><div class="answers">${view.answers}</div>`;
    app.innerHTML = `${topBar()}<div class="content" style="--wait:${wait}ms;--scene-wait:${view.movesFirst ? wait : 0}ms;--paid:${lands}ms;--count:${count}ms">${inside}</div>${messageBox()}`;
    fitQuestion(); zavi.stand(app);
    // Zavi tells each new question, reacts to each answer, and stands quietly the rest of the time.
    if (newMessage) zavi.say({ hint: 'hint', wrong: 'wrong', right: 'right', spotted: 'good' }[state.message.kind], state.message.kind === 'hint' ? 0 : 300);
    else if (newQuestion) zavi.say('tell', wait + 250);
    else if (before && shownBefore && !state.message) zavi.say('idle');
    if (newQuestion || newMessage) moveMoney(moves, start, count); else countMoney(0);
  } else {
    shownMoney = null; closePlaces();
    app.innerHTML = `${topBar()}${state.screen === 'opening' ? openingScreen() : finishScreen()}`;
    zavi.stand(app);
  }
  document.querySelector(state.message ? '.message .primary' : 'h1')?.focus?.({ preventScroll: true });
}

// ---------- Taps ----------
app.addEventListener('click', event => {
  const button = event.target.closest('button'); if (!button || button.disabled || leaving) return;
  const { action, word, choice, pick } = button.dataset;
  if (choice !== undefined) { state.tapped = choice; game.tap(choice); return; }
  if (pick !== undefined) { playSound('tap'); game.pick(pick); render(); one(`[data-pick="${pick}"]`)?.focus?.({ preventScroll: true }); return; }
  if (action === 'check') { game.check(); return; }
  if (action !== 'sound') playSound('tap');
  if (word) { openAlone(button, `[data-word="${word}"]`, target => openWord(word, target)); return; }
  switch (action) {
    case 'place': if (button.classList.contains('open')) closePlaces(); else openAlone(button, `.chip[aria-describedby="${button.getAttribute('aria-describedby')}"]`, togglePlace); break;
    case 'help': openAlone(button, '[data-action="help"]', startTour); break;
    case 'sound': muted = !muted; store.set('curiotell-muted', String(muted)); render(); one('[data-action="sound"]')?.focus?.({ preventScroll: true }); break;
    case 'hint': closePlaces(); state.tapped = null; tell('hint', 'Here’s a hint', view.hint.text, view.hint); break;
    case 'close': closeMessage(() => { const { kind } = state.message; clearMessage(); if (kind === 'hint') one('.bulb')?.focus?.({ preventScroll: true }); }); break;
    case 'next': closeMessage(() => { state.message = null; state.tapped = null; game.next(); }); break;
    case 'back': closeMessage(() => { state.message = null; state.tapped = null; game.back(); }); break;
    case 'start': case 'again': shownMoney = null; shownProgress = 0; state.message = null; state.tapped = null; state.screen = 'round'; game.start(action === 'again'); break;
  }
});
// Only one box at a time: close an open hint first, then open the new one. A right answer stays open.
function openAlone(button, selector, open) {
  closePlaces();
  if (!state.message || state.message.kind === 'right' || state.message.kind === 'spotted' || state.message.action === 'back') { open(button); return; }
  closeMessage(() => { clearMessage(); open(one(selector) ?? button); });
}

// ---------- Word card ----------
let focusBefore = null;
function openWord(word, button) {
  openedWords.add(word); button.classList.remove('new'); focusBefore = button;
  const { name = word, meaning, example, holds, result } = words[word], amount = view.money ?? view.have;
  // holds names the place this money is in. The card then shows the child's own money, with that place lit up.
  const boxes = holds ? places.map((place, i) => `<span class="place ${place.key === holds ? 'lit' : ''}">${picture(place.key)}${place.name}<b>₹${amount[i]}</b></span>`)
    : example.map(([label, value]) => `<span>${label}<b>${value}</b></span>`);
  wordBox.innerHTML = `${avatar('helping')}<h2 id="word-title">${name}</h2><p class="meaning">${meaning}</p><div class="word-example">${boxes.join('')}</div><p class="word-result">${result}</p><button class="primary">Got it</button>`;
  wordBox.showModal();
}
function closeWord(then = () => {}) {
  if (!wordBox.classList || calm()) { wordBox.close(); then(); return; }
  if (wordBox.classList.contains('leave')) return;
  wordBox.classList.add('leave');
  setTimeout(() => { wordBox.close(); wordBox.classList.remove('leave'); then(); }, 220);
}
wordBox.addEventListener('click', event => {
  if (event.target.closest('button')) { playSound('tap'); closeWord(); return; }
  if (event.target !== wordBox) return;
  const inside = element => { const r = element.getBoundingClientRect(); return event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom; };
  if (inside(wordBox)) return;
  // The page behind cannot be tapped, so find the button that was meant and press it once the card has closed.
  const meant = [...app.querySelectorAll('[data-action="help"], [data-action="hint"], [data-word], .chip')].find(inside);
  closeWord(() => { if (meant && meant !== focusBefore) meant.click(); });
});
wordBox.addEventListener('cancel', event => { event.preventDefault(); closeWord(); });
wordBox.addEventListener('close', () => focusBefore?.focus());

// ---------- "?" tour ----------
// Lights up one part of the screen at a time and points at it. A game can change a line with game.tour.
const tourStops = {
  '.chip.wallet': 'This is the money in your wallet.',
  '.chip.bank': 'This is your money in the bank. Your card uses it.',
  '.word.new': 'Tap a yellow word to learn it.',
  '.card': 'This is what you want, and what it costs.',
  '.bill:not(.pick)': 'This is the bill. It shows every price.',
  '.bill.pick': 'These are the prices. Tap the ones you want to pick.',
  '.row.total': 'Add the prices to find the total.',
  '.trays': 'These are your two boxes.',
  '.sort-rows:not(.full)': 'Drag each one into a box. You can also tap it, then tap a box.',
  '.choices': 'Tap your answer here.',
  '.check': 'When you’re ready, tap Check.',
  '.bulb': 'Stuck? Tap here for a hint.',
  '.message .primary': 'Tap here to go on.',
  '.start': 'Tap here to start.',
  '.again': 'Tap here to play again.',
};
let tour = null;
function startTour(button) {
  focusBefore = button;
  const stops = Object.entries({ ...tourStops, ...game.tour }).map(([selector, text]) => ({ element: one(selector), text }))
    .filter(({ element }) => element && getComputedStyle(element).visibility !== 'hidden');
  if (!stops.length) return;
  tour = { stops, index: 0 };
  help.innerHTML = `<div class="tour-spot"></div><div class="tour-arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2 3 12h5v10h8V12h5Z"/></svg></div><div class="tour-card">${avatar('helping')}<p class="tour-text" aria-live="polite"></p><div class="tour-row"><span class="tour-count"></span><button class="tour-skip" data-tour="skip">Skip</button><button class="primary" data-tour="next">Next</button></div></div>`;
  help.classList.remove('moving'); help.showModal(); showStop();
}
function showStop() {
  const { stops, index } = tour, last = index === stops.length - 1, next = help.querySelector('[data-tour="next"]');
  help.querySelector('.tour-text').textContent = stops[index].text;
  help.querySelector('.tour-count').textContent = `${index + 1} of ${stops.length}`;
  next.textContent = last ? 'Got it' : 'Next';
  help.querySelector('.tour-skip').hidden = last;
  placeTour(); next.focus({ preventScroll: true });
}
// The light goes on the target, the card where there is room, and the arrow between them.
function placeTour() {
  if (!tour) return;
  const box = tour.stops[tour.index].element.getBoundingClientRect(), pad = 7, vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const left = Math.max(3, box.left - pad), top = Math.max(3, box.top - pad), right = Math.min(vw - 3, box.right + pad), bottom = Math.min(vh - 3, box.bottom + pad);
  const spot = help.querySelector('.tour-spot'), card = help.querySelector('.tour-card'), arrow = help.querySelector('.tour-arrow');
  Object.assign(spot.style, { left: left + 'px', top: top + 'px', width: right - left + 'px', height: bottom - top + 'px' });
  const w = card.offsetWidth, h = card.offsetHeight, gap = 42, edge = 10, midX = (left + right) / 2, midY = (top + bottom) / 2;
  const keep = (value, max) => Math.max(edge, Math.min(value, max - edge));
  let side = 'over', x = (vw - w) / 2, y = vh - h - edge;
  if (bottom + gap + h <= vh - edge) { side = 'below'; x = keep(midX - w / 2, vw - w); y = bottom + gap; }
  else if (top - gap - h >= edge) { side = 'above'; x = keep(midX - w / 2, vw - w); y = top - gap - h; }
  else if (right + gap + w <= vw - edge) { side = 'right'; x = right + gap; y = keep(midY - h / 2, vh - h); }
  else if (left - gap - w >= edge) { side = 'left'; x = left - gap - w; y = keep(midY - h / 2, vh - h); }
  else if (midY > vh / 2) y = edge;
  Object.assign(card.style, { left: x + 'px', top: y + 'px' });
  arrow.dataset.side = side;
  const point = { below: [midX, bottom + gap / 2], above: [midX, top - gap / 2], right: [right + gap / 2, midY], left: [left - gap / 2, midY] }[side];
  if (point) Object.assign(arrow.style, { left: point[0] + 'px', top: point[1] + 'px' });
  requestAnimationFrame(() => help.classList.add('moving')); // glide between stops, but not to the first one
}
function endTour() { tour = null; help.close(); }
help.addEventListener('click', event => {
  if (!tour) return;
  playSound('tap');
  if (event.target.closest?.('[data-tour="skip"]') || tour.index === tour.stops.length - 1) { endTour(); return; }
  tour.index++; showStop();
});
help.addEventListener('cancel', event => { event.preventDefault(); endTour(); });
help.addEventListener('close', () => focusBefore?.focus());

// A tap anywhere else, or Escape, puts a wallet or bank note away.
document.addEventListener?.('pointerdown', event => { if (!event.target.closest?.('.chip')) closePlaces(); });
document.addEventListener?.('keydown', event => { if (event.key === 'Escape') closePlaces(); });
if (typeof window !== 'undefined') window.addEventListener('resize', () => { placeTour(); if (view) fitQuestion(); });
