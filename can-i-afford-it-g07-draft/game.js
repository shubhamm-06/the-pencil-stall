const productArt = name => {
 const shapes = { Popcorn:'<path d="M21 36h38l-5 33H26z" fill="#ff7388"/><path d="M29 38l3 28m16-28-3 28" stroke="#fff3df" stroke-width="5"/><circle cx="28" cy="32" r="8"/><circle cx="40" cy="27" r="10"/><circle cx="52" cy="32" r="8"/>', Ball:'<circle cx="40" cy="40" r="26" fill="#a4d9f7"/><path d="M15 40h50M40 14c-14 14-14 38 0 52M40 14c14 14 14 38 0 52" fill="none"/>', Kite:'<path d="M40 10 62 35 40 61 18 35Z" fill="#9ecbfd"/><path d="M40 10v51M18 35h44M40 61c-10 5 10 7 0 13" fill="none"/>', Apple:'<path d="M40 31c-18-13-29 3-22 20 5 14 12 19 22 15 10 4 17-1 22-15 7-17-4-33-22-20Z" fill="#ff7e83"/><path d="M40 31c0-9 4-13 12-15-1 7-4 11-12 12" fill="#8bd6a2"/>', Juice:'<path d="M23 23h34v45H23z" fill="#ffe182"/><path d="M23 23l8-9h21l5 9M45 14l6-9" fill="none"/><circle cx="40" cy="46" r="10" fill="#ff9b8b"/>', Comic:'<path d="M16 18h25c8 0 12 3 12 8v42c-3-4-8-5-14-5H16z" fill="#9cc9fc"/><path d="M53 26c2-5 7-8 15-8v45c-8 0-12 1-15 5z" fill="#e1efff"/><path d="M25 29h15M25 37h12"/>', Stickers:'<path d="m40 12 7 15 17 2-12 12 3 18-15-8-15 8 3-18-12-12 17-2z" fill="#ffe182"/>' };
 return '<svg class="product-svg" viewBox="0 0 80 80" aria-hidden="true" fill="#fff2d5" stroke="#0c2f51" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">'+(shapes[name] || '')+'</svg>';
};
const questions = [
  { title: 'Can you afford this ₹15 snack?', name: 'Popcorn', icon: '🍿', price: 15, options: ['Yes, I can', 'No, I can’t'], correct: 'Yes, I can', success: 'Yes! If you bought it, you’d have ₹5 left.', hint: 'Compare ₹15 with the ₹20 in your wallet.' },
  { title: 'The ball costs ₹20. Can you afford it?', name: 'Ball', icon: '⚽', price: 20, options: ['Yes, I can', 'No, I can’t'], correct: 'Yes, I can', success: 'Yes! You have exactly enough. You’d have ₹0 left.', hint: 'The price and your wallet both show ₹20. Is that enough?' },
  { title: 'This kite costs ₹25. How much more do you need?', name: 'Kite', icon: '🪁', price: 25, options: ['₹5 more', '₹15 more'], correct: '₹5 more', success: '₹5 more would give you ₹25.', hint: 'Count up from ₹20 to ₹25. How many steps did you take?' },
];
const practice = [
  { label: 'The ₹25 kite', wallet: 25, title: 'The kite costs ₹25. Can you afford it now?', name: 'Kite', icon: '🪁', price: 25, options: ['Yes, I can', 'No, I can’t'], correct: 'Yes, I can', success: 'Yes, exactly! You’d have ₹0 left if you bought it.', hint: 'Compare the ₹25 price with the ₹25 in your wallet.' },
  { label: 'Apple or juice?', wallet: 15, title: 'You have ₹15. Which can you afford?', products: [['🍎','Apple',10],['🧃','Juice',20]], price: null, options: ['Apple · ₹10', 'Juice · ₹20'], correct: 'Apple · ₹10', success: 'The apple costs ₹10, so you’ll have ₹5 left.', hint: 'Juice costs ₹5 more than you have. Is the apple under ₹15?' },
  { label: 'Comic and sticker pack', wallet: 20, title: 'Can you afford both the comic and the stickers?', products: [['📖','Comic',10],['⭐','Stickers',10]], price: '₹10 + ₹10', options: ['Yes, I can', 'No, I can’t'], correct: 'Yes, I can', success: 'Yes! ₹10 + ₹10 makes ₹20. You’d have ₹0 left.', hint: 'Add the two ₹10 prices, then compare the total with ₹20.' },
];
// New words. Add an entry here and the word becomes tappable in every question that uses it.
// "example" is two small tiles (label, value) and "result" is the line under them.
const words = {
  afford: { meaning: 'You have enough money to buy it.', example: [['You have', '₹10'], ['Toy car', '₹8']], result: 'Yes, you can afford it!' },
  separately: { meaning: 'One at a time, not all together.', example: [['First, the pen', '₹6'], ['Then, the book', '₹8']], result: 'Check each price on its own.' },
};
const app = document.querySelector('#app');
const wordBox = document.querySelector('#word-box');
const help = document.querySelector('#help');
const sounds = { tap: 'assets/sfx-tap.wav', right: 'assets/sfx-correct.mp3', wrong: 'assets/sfx-wrong-answer.mp3' };
let muted = false;
try { muted = localStorage.getItem('g07-muted') === 'true'; } catch { /* sound setting stays in memory */ }
function playSound(name) {
  if (muted || typeof Audio === 'undefined') return;
  try { const sound = new Audio(sounds[name]); sound.volume = name === 'right' ? 0.08 : 0.18; sound.play().catch(() => {}); } catch { /* sound is optional */ }
}
// Zavi's voice: only hints, new words, the wallet and three short reactions are recorded.
const clips = {
  praise: 'assets/voice/en-IN/common/common_praise_01.mp3',
  help: 'assets/voice/en-IN/common/common_help_01.mp3',
  finish: 'assets/voice/en-IN/common/common_finish_01.mp3',
  wallet: 'assets/voice/en-IN/common/common_wallet_01.mp3',
  words: { afford: 'assets/voice/en-IN/common/common_word_afford.mp3', separately: 'assets/voice/en-IN/common/common_word_separately.mp3' },
};
// Hints are matched to the words on screen, so an edited line stays silent until it is re-recorded.
const spoken = {
  'Compare ₹15 with the ₹20 in your wallet.': 'assets/voice/en-IN/g07/g07_q1_hint_01.mp3',
  'The price and your wallet both show ₹20. Is that enough?': 'assets/voice/en-IN/g07/g07_q2_hint_01.mp3',
  'Count up from ₹20 to ₹25. How many steps did you take?': 'assets/voice/en-IN/g07/g07_q3_hint_01.mp3',
  'The kite costs ₹25. Is that more than the ₹20 in your wallet?': 'assets/voice/en-IN/g07/g07_q4_wrong_kite_01.mp3',
  'Check the other prices too. A price equal to ₹20 counts.': 'assets/voice/en-IN/g07/g07_q4_wrong_other_01.mp3',
  'Check one price at a time. Is it ₹20 or less?': 'assets/voice/en-IN/g07/g07_q4_hint_01.mp3',
  'Compare the ₹25 price with the ₹25 in your wallet.': 'assets/voice/en-IN/g07/g07_p1_hint_01.mp3',
  'Juice costs ₹5 more than you have. Is the apple under ₹15?': 'assets/voice/en-IN/g07/g07_p2_hint_01.mp3',
  'Add the two ₹10 prices, then compare the total with ₹20.': 'assets/voice/en-IN/g07/g07_p3_hint_01.mp3',
};
let speaker = null, speakTimer = null;
function stopVoice() {
  if (typeof clearTimeout === 'function') clearTimeout(speakTimer);
  if (speaker) { speaker.onended = speaker.onerror = null; speaker.pause(); }
}
// One voice at a time. A list of clips plays one after another, after any sound effect.
function say(list, delay = 0) {
  stopVoice();
  if (muted || typeof Audio === 'undefined') return;
  const queue = list.filter(Boolean);
  const next = () => {
    const src = queue.shift();
    if (!src) return;
    speaker ??= new Audio();
    speaker.onended = speaker.onerror = next;
    speaker.src = src; speaker.volume = 0.8;
    speaker.play()?.catch(() => {});
  };
  speakTimer = setTimeout(next, delay);
}
let focusBeforeHelp = null;
const state = { screen: 'opening', index: 0, question: null, order: [], selected: new Set(), feedback: null, practiceIndex: null };
const shuffle = items => { const out = [...items]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
const faces = { happy: { eyes: 'variant26', brows: 'variant10', mouth: 'variant26', fallback: 'happy' }, helping: { eyes: 'variant12', brows: 'variant06', mouth: 'variant01', fallback: 'curious' } };
const avatar = mood => { const { eyes, brows, mouth, fallback } = faces[mood]; return `<span class="guide-avatar" data-mood="${mood}" aria-label="Zavi ${mood}"><img src="https://api.dicebear.com/9.x/adventurer/svg?seed=Zavi&amp;skinColor=f2d3b1&amp;hairColor=3e2b26&amp;eyes=${eyes}&amp;eyebrows=${brows}&amp;mouth=${mouth}" data-fallback="assets/guide-${fallback}.svg" onerror="this.onerror=null;this.src=this.dataset.fallback" alt=""></span>`; };
const bulbIcon = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z" fill="#ffd84d" stroke="#0b2d4f" stroke-width="1.7" stroke-linejoin="round"/><path d="M9.8 19h4.4M10.8 21.5h2.4" stroke="#0b2d4f" stroke-width="1.7" stroke-linecap="round"/></svg>`;
const inPlay = () => ['question', 'multi', 'practice'].includes(state.screen);
const hintButton = () => { if (!inPlay()) return ''; const open = Boolean(state.feedback?.hint); return `<button class="hint-button" data-action="hint" aria-label="${open ? 'Close hint' : 'Show hint'}" data-tip="${open ? 'Close hint' : 'Get a hint'}" aria-pressed="${open}" ${state.feedback && !open ? 'disabled' : ''}>${bulbIcon}</button>`; };
const soundIcon = () => `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="${muted ? 'M16 9l5 6m0-6-5 6' : 'M16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12'}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const header = () => `<div class="topline"><div class="bar-start"></div>${inPlay() ? progress((state.screen === 'practice' ? 4 + state.practiceIndex : state.index) + (state.feedback?.good ? 1 : 0)) : '<div class="bar-spacer"></div>'}<div class="top-actions"><button class="sound-setting" data-action="sound" aria-label="${muted ? 'Unmute sound' : 'Mute sound'}" data-tip="${muted ? 'Turn sound on' : 'Turn sound off'}" aria-pressed="${muted}">${soundIcon()}</button><button class="help-icon-button" data-action="help" aria-label="Show me how to play" data-tip="How to play">?</button>${hintButton()}</div></div>`;
let shownWallet = null, walletTimer = null;
const wallet = amount => { const from = shownWallet ?? amount; shownWallet = amount; return `<button type="button" class="wallet" data-action="wallet" aria-label="My wallet: ₹${amount}. What is a wallet?" aria-expanded="false" aria-describedby="wallet-tip"><svg class="wallet-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M4 7V5.5A2.5 2.5 0 0 1 6.5 3H18v4M4 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Zm17 4h-5a2 2 0 1 0 0 4h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16.5" cy="13" r=".9" fill="currentColor"/></svg><span class="wallet-label">My wallet</span><strong data-from="${from}" data-to="${amount}">₹${from}</strong><span class="wallet-tip" id="wallet-tip" role="tooltip">A wallet is where you keep your money. You have <b>₹${amount}</b> to spend.</span></button>`; };
function toggleWallet(button) {
  const open = button.classList.toggle('open');
  button.setAttribute('aria-expanded', String(open));
  if (open) say([clips.wallet]); else stopVoice();
}
function closeWallet() { const open = app.querySelector?.('.wallet.open'); if (open) toggleWallet(open); }
// Count one rupee at a time, up or down, from the last balance shown.
function countWallet() {
  if (typeof clearTimeout === 'function') clearTimeout(walletTimer);
  const figure = app.querySelector?.('.wallet strong');
  if (!figure) return;
  let value = Number(figure.dataset.from);
  const to = Number(figure.dataset.to);
  if (value === to) return;
  if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) { figure.textContent = '₹' + to; return; }
  const pace = Math.max(90, Math.min(220, 1100 / Math.abs(to - value)));
  const tick = () => {
    value += Math.sign(to - value);
    figure.textContent = '₹' + value;
    figure.classList.remove('tick'); void figure.offsetWidth; figure.classList.add('tick');
    if (value !== to) walletTimer = setTimeout(tick, pace);
  };
  walletTimer = setTimeout(tick, 500);
}
let shownProgress = 0;
const total = 4 + practice.length;
// The header is redrawn on every screen, so remember where the bar was and fill from there.
const progress = n => { const from = Math.min(shownProgress, n); shownProgress = n; return `<div class="progress" role="progressbar" aria-label="Questions completed" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}" style="--progress:${n / total * 100}%"><span class="${from < n ? 'filling' : ''}" style="--from:${from / total * 100}%"></span></div>`; };

function startQuestion(index) {
  state.index = index; state.screen = index === 3 ? 'multi' : 'question'; state.question = questions[index] || null;
  state.order = state.question ? shuffle(state.question.options) : []; state.selected = new Set(); state.feedback = null; render();
}
function startPractice(index) {
  state.practiceIndex = index; state.question = practice[index]; state.screen = 'practice'; state.order = state.question.price === null ? state.question.options : shuffle(state.question.options); state.feedback = null; render();
}
function feedbackMarkup() {
  if (!state.feedback) return '';
  const { good, hint, text } = state.feedback;
  const label = hint ? 'Got it' : good ? (state.screen === 'practice' && state.practiceIndex === practice.length - 1 ? 'Finish' : 'Next question') : 'Try again';
  const action = hint ? 'close-hint' : good ? 'continue' : 'retry';
  const words = good ? text : text.split(' ').map((word, i) => `<span style="--i:${i}">${word}</span>`).join(' ');
  return `<section class="feedback ${good ? 'success' : state.feedback.hint ? 'helping' : 'helping wrong'} ${fresh ? 'enter' : ''}" role="status"><div class="feedback-title"><div class="helper">${avatar(good ? 'happy' : 'helping')}${good ? '' : `<span class="helper-bulb">${bulbIcon}</span>`}</div><strong>${good ? 'Nice work!' : 'Let me help!'}</strong></div><p>${words}</p><button class="primary" data-action="${action}">${label} <span aria-hidden="true">→</span></button></section>`;
}
let shownFeedback = null, fresh = false, leaving = false;
// Play the exit animation, then move on. Skips straight ahead when there is nothing to animate.
function leave(next) {
  const box = app.querySelector?.('.feedback');
  if (!box || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)) { next(); return; }
  leaving = true; box.classList.remove('enter'); box.classList.add('leave');
  setTimeout(() => { leaving = false; next(); }, 280);
}
// Keep the item and price in view behind the box whenever there is room for both.
function fitFeedback() {
  const target = app.querySelector?.('.product, .items'), controls = app.querySelector?.('.bottom-controls');
  if (!state.feedback || !target || !controls) return;
  target.classList.toggle('keep-visible', target.offsetTop + target.offsetHeight + 8 <= controls.offsetTop);
}
function closeHint() { leave(() => { state.feedback = null; render(); document.querySelector('[data-action="hint"]')?.focus(); }); }
const seenWords = new Set();
const markWords = title => `<span>${title.replace(new RegExp(`\\b(${Object.keys(words).join('|')})\\b`, 'gi'), match => `<button class="word ${seenWords.has(match.toLowerCase()) ? '' : 'new'}" data-word="${match.toLowerCase()}" aria-label="${match}: tap to see what it means">${match}</button>`)}</span>`;
// Only one box at a time: close an open hint first, then open the new box.
// A correct answer stays, because closing it would lose the child's progress.
function openAlone(button, selector, open) {
  if (!state.feedback || state.feedback.good) { open(button); return; }
  leave(() => { state.feedback = null; render(); open(app.querySelector?.(selector) ?? button); });
}
// The "?" tour: light up one part of the screen at a time and point at it.
const tourSteps = [
  ['.wallet', 'This is your money. Check how much you have.'],
  ['.product', 'This is what you want to buy. Look at its price.'],
  ['.items', 'Each item has its own price.'],
  ['.word', 'Tap a yellow word to see what it means.'],
  ['.choices', 'Can you buy it? Tap your answer here.'],
  ['[data-action="check"]', 'Pick the items, then check your choices here.'],
  ['.feedback .primary', 'Tap here to go on.'],
  ['.hint-button', 'Stuck? Tap the bulb and I will help.'],
  ['.start', 'Tap here to visit the stalls.'],
  ['[data-action="replay"]', 'Tap here to play again.'],
  ['.sound-setting', 'Turn the sounds on or off here.'],
];
let tour = null;
function startTour(button) {
  focusBeforeHelp = button; closeWallet();
  const inGame = Boolean(app.querySelector?.('.wallet'));
  const steps = tourSteps.filter(([selector]) => !(inGame && selector === '.sound-setting'))
    .map(([selector, text]) => ({ element: app.querySelector?.(selector), text }))
    .filter(({ element }) => element && getComputedStyle(element).visibility !== 'hidden');
  if (!steps.length) return;
  tour = { steps, index: 0 };
  help.innerHTML = `<div class="tour-spot"></div><div class="tour-arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2 3 12h5v10h8V12h5Z"/></svg></div><div class="tour-card">${avatar('helping')}<p class="tour-text" aria-live="polite"></p><div class="tour-row"><span class="tour-count"></span><button class="tour-skip" data-tour="skip">Skip</button><button class="primary" data-tour="next">Next</button></div></div>`;
  help.classList.remove('moving');
  help.showModal();
  showStep();
}
function showStep() {
  const { steps, index } = tour;
  help.querySelector('.tour-text').textContent = steps[index].text;
  help.querySelector('.tour-count').textContent = `${index + 1} of ${steps.length}`;
  const next = help.querySelector('[data-tour="next"]');
  next.textContent = index === steps.length - 1 ? 'Got it!' : 'Next';
  help.querySelector('.tour-skip').hidden = index === steps.length - 1;
  placeTour();
  next.focus({ preventScroll: true });
}
// Put the light on the target, the card where there is room, and the arrow between them.
function placeTour() {
  if (!tour) return;
  const { element } = tour.steps[tour.index];
  const parts = element.matches('.product') ? [...element.querySelectorAll('.product-illustration, .product-name, .price')] : [element];
  const boxes = parts.map(part => part.getBoundingClientRect());
  const pad = 7, vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const left = Math.max(3, Math.min(...boxes.map(b => b.left)) - pad), top = Math.max(3, Math.min(...boxes.map(b => b.top)) - pad);
  const right = Math.min(vw - 3, Math.max(...boxes.map(b => b.right)) + pad), bottom = Math.min(vh - 3, Math.max(...boxes.map(b => b.bottom)) + pad);
  const spot = help.querySelector('.tour-spot'), card = help.querySelector('.tour-card'), arrow = help.querySelector('.tour-arrow');
  Object.assign(spot.style, { left: left + 'px', top: top + 'px', width: right - left + 'px', height: bottom - top + 'px' });
  const w = card.offsetWidth, h = card.offsetHeight, gap = 42, edge = 10;
  const clamp = (value, max) => Math.max(edge, Math.min(value, max - edge));
  const midX = (left + right) / 2, midY = (top + bottom) / 2;
  let side = 'over', x = (vw - w) / 2, y = vh - h - edge;
  if (bottom + gap + h <= vh - edge) { side = 'below'; x = clamp(midX - w / 2, vw - w); y = bottom + gap; }
  else if (top - gap - h >= edge) { side = 'above'; x = clamp(midX - w / 2, vw - w); y = top - gap - h; }
  else if (right + gap + w <= vw - edge) { side = 'right'; x = right + gap; y = clamp(midY - h / 2, vh - h); }
  else if (left - gap - w >= edge) { side = 'left'; x = left - gap - w; y = clamp(midY - h / 2, vh - h); }
  else if (midY > vh / 2) y = edge;
  Object.assign(card.style, { left: x + 'px', top: y + 'px' });
  const points = { below: [midX, bottom + gap / 2], above: [midX, top - gap / 2], right: [right + gap / 2, midY], left: [left - gap / 2, midY] }[side];
  arrow.dataset.side = side;
  if (points) Object.assign(arrow.style, { left: points[0] + 'px', top: points[1] + 'px' });
  // Glide between steps, but not on the first one.
  requestAnimationFrame(() => help.classList.add('moving'));
}
function endTour() { tour = null; help.close(); }
function openWord(word, button) {
  seenWords.add(word); button.classList.remove('new'); focusBeforeHelp = button;
  const { meaning, example, result } = words[word];
  wordBox.innerHTML = `${avatar('helping')}<h2 id="word-title">${word}</h2><p class="meaning">${meaning}</p><div class="word-example">${example.map(([label, value]) => `<span>${label}<b>${value}</b></span>`).join('')}</div><p class="word-result">${result}</p><button class="primary" data-close>Got it!</button>`;
  wordBox.showModal();
  say([clips.words[word]]);
}
function renderQuestion() {
  const q = state.question, amount = state.screen === 'practice' ? q.wallet : 20;
  const products = q.products ? q.products.map(([icon,name,cost]) => `<div><div class="product-illustration" aria-hidden="true">${productArt(name)}</div><div class="product-name">${name} · ₹${cost}</div></div>`).join('') : '';
  const price = q.price === null ? '' : `<span class="price">${typeof q.price === 'number' ? '₹' + q.price : q.price}</span>`;
  app.innerHTML = `${header(state.screen === 'practice' ? 'Practice round' : 'The fair · Question ' + (state.index + 1))}<div class="content">${wallet(amount)}<h1 tabindex="-1" class="question">${markWords(q.title)}</h1><div class="product">${products ? `<div class="pair">${products}</div>` : `<div class="product-illustration" aria-hidden="true">${productArt(q.name)}</div><div class="product-name">${q.name}</div>${price}`}</div><div class="bottom-controls">${state.feedback ? feedbackMarkup() : `<div class="choices">${state.order.map((option, i) => `<button class="choice" data-choice="${i}">${option}</button>`).join('')}</div>`}</div></div>`;
}
function renderMulti() {
  const items = [{name:'Comic',icon:'📖',price:10},{name:'Kite',icon:'🪁',price:25},{name:'Ball',icon:'⚽',price:20}];
  app.innerHTML = `${header('The fair · Question 4')}<div class="content">${wallet(20)}<h1 tabindex="-1" class="question">${markWords('Which items can you afford separately? Pick all that fit.')}</h1><div class="items">${items.map(item => `<button class="item ${state.selected.has(item.name) ? 'selected' : ''} ${state.feedback?.good && state.selected.has(item.name) ? 'good' : ''}" data-item="${item.name}" aria-pressed="${state.selected.has(item.name)}" ${state.feedback ? 'disabled' : ''}><span class="item-emoji" aria-hidden="true">${productArt(item.name)}</span><strong>${item.name}</strong><small>₹${item.price}</small><span class="selection-label">${state.selected.has(item.name) ? '✓ Selected' : '&nbsp;'}</span></button>`).join('')}</div><div class="bottom-controls">${!state.feedback ? `<button class="primary" data-action="check" ${state.selected.size ? '' : 'disabled'}>Check my choices →</button>` : feedbackMarkup()}</div></div>`;
}
function render() {
  fresh = Boolean(state.feedback) && state.feedback !== shownFeedback; shownFeedback = state.feedback;
  app.className = `frame screen-${state.screen} ${state.screen === 'opening' ? 'opening' : ''} ${state.screen === 'finish' ? 'finish' : ''}`;
  if (state.screen === 'opening') app.innerHTML = `${header('Money in your hands · G07')}<div class="content"><h1 tabindex="-1">Can I afford it?</h1><p class="intro">You’ve got ₹20 at the fair!<br>Let’s see what you can afford.</p><div class="bottom-controls"><button class="primary start" data-action="start">Visit the stalls &nbsp; →</button></div></div>`;
  else if (state.screen === 'question' || state.screen === 'practice') renderQuestion();
  else if (state.screen === 'multi') renderMulti();
  else if (state.screen === 'finish') app.innerHTML = `${header('Great thinking!')}<div class="content"><div class="finish-icon" aria-hidden="true">✦</div><span class="eyebrow">Fair adventure complete</span><h1 tabindex="-1">You did it!</h1><p>You checked every price against your wallet. If the price is the same or less, you can afford it.</p><div class="bottom-controls"><button class="primary" data-action="replay">Play again</button></div></div>`;
  fitFeedback();
  countWallet();
  document.querySelector(state.feedback ? '.feedback button' : 'h1')?.focus?.({ preventScroll: true });
}
app.addEventListener('click', event => {
  const button = event.target.closest('button'); if (!button || button.disabled || leaving) return;
  if (button.dataset.action !== 'sound') stopVoice();
  if (button.dataset.word) { playSound('tap'); const { word } = button.dataset; openAlone(button, `[data-word="${word}"]`, target => openWord(word, target)); return; }
  if (button.dataset.choice !== undefined) { const answer = state.order[Number(button.dataset.choice)]; const good = answer === state.question.correct; playSound(good ? 'right' : 'wrong'); state.feedback = { good, text: good ? state.question.success : state.question.hint }; render(); say(good ? [clips.praise] : [clips.help, spoken[state.feedback.text]], good ? 950 : 450); return; }
  if (button.dataset.item) { playSound('tap'); state.selected.has(button.dataset.item) ? state.selected.delete(button.dataset.item) : state.selected.add(button.dataset.item); render(); document.querySelector(`[data-item="${button.dataset.item}"]`)?.focus(); return; }
  if (button.dataset.action !== 'sound' && button.dataset.action !== 'check') playSound('tap');
  switch (button.dataset.action) {
    case 'wallet': openAlone(button, '.wallet', toggleWallet); break;
    case 'help': openAlone(button, '[data-action="help"]', startTour); break;
    case 'sound': muted = !muted; if (muted) stopVoice(); try { localStorage.setItem('g07-muted', String(muted)); } catch { /* optional persistence */ } render(); document.querySelector('[data-action="sound"]')?.focus(); break;
    case 'start': case 'replay': startQuestion(0); break;
    case 'retry': leave(() => { state.feedback = null; render(); }); break;
    case 'hint': if (state.feedback?.hint) closeHint(); else { state.feedback = { good: false, hint: true, text: state.question?.hint ?? 'Check one price at a time. Is it ₹20 or less?' }; render(); say([clips.help, spoken[state.feedback.text]], 150); } break;
    case 'close-hint': closeHint(); break;
    case 'check': { const good = state.selected.size === 2 && state.selected.has('Comic') && state.selected.has('Ball'); playSound(good ? 'right' : 'wrong'); state.feedback = { good, text: good ? 'The comic and the ball each cost ₹20 or less. Your wallet still has ₹20.' : state.selected.has('Kite') ? 'The kite costs ₹25. Is that more than the ₹20 in your wallet?' : 'Check the other prices too. A price equal to ₹20 counts.' }; render(); say(good ? [clips.praise] : [clips.help, spoken[state.feedback.text]], good ? 950 : 450); break; }
    case 'continue': leave(() => {
      if (state.screen === 'question') startQuestion(state.index + 1);
      else if (state.screen === 'multi') startPractice(0);
      else if (state.practiceIndex < practice.length - 1) startPractice(state.practiceIndex + 1);
      else { state.screen = 'finish'; state.feedback = null; render(); say([clips.finish], 300); }
    }); break;
  }
});
function closeBox(box, then = () => {}) {
  stopVoice();
  if (!box.classList || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)) { box.close(); then(); return; }
  if (box.classList.contains('leave')) return;
  box.classList.add('leave');
  setTimeout(() => { box.close(); box.classList.remove('leave'); then(); }, 240);
}
// The page behind an open box can't be tapped, so work out which button was meant,
// close this box, then press that button. Tapping anywhere else outside just closes it.
function switchBox(box, event) {
  if (event.target !== box) return;
  const hit = element => { const r = element.getBoundingClientRect(); return event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom; };
  if (hit(box)) return;
  const next = [...app.querySelectorAll('[data-action="help"], [data-action="hint"], [data-word], .wallet')].find(hit);
  closeBox(box, () => { if (next && next !== focusBeforeHelp) next.click(); });
}
help.addEventListener('click', event => {
  if (!tour) return;
  playSound('tap');
  if (event.target.closest?.('[data-tour="skip"]') || tour.index === tour.steps.length - 1) return endTour();
  tour.index++; showStep();
});
wordBox.addEventListener('click', event => switchBox(wordBox, event));
help.addEventListener('cancel', event => { event.preventDefault(); endTour(); });
wordBox.addEventListener('cancel', event => { event.preventDefault(); closeBox(wordBox); });
wordBox.addEventListener('close', () => focusBeforeHelp?.focus());
wordBox.addEventListener('click', event => {
  const button = event.target.closest('button'); if (!button) return;
  playSound('tap');
  closeBox(wordBox);
});
help.addEventListener('close', () => focusBeforeHelp?.focus());
// Phones only let sound start from a tap, so wake the voice on the first one.
document.addEventListener?.('click', () => {
  if (speaker || typeof Audio === 'undefined') return;
  speaker = new Audio('data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==');
  speaker.play()?.catch(() => {});
}, { once: true, capture: true });
// A tap anywhere else, or Escape, puts the wallet note away.
document.addEventListener?.('pointerdown', event => { if (!event.target.closest?.('.wallet')) closeWallet(); });
document.addEventListener?.('keydown', event => { if (event.key === 'Escape') closeWallet(); });
render();
if (typeof window !== 'undefined') window.addEventListener('resize', () => { fitFeedback(); placeTour(); });
