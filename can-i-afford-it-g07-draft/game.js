const questions = [
  { title: 'Can you afford this ₹15 snack?', name: 'Popcorn', icon: '🍿', price: 15, options: ['Yes, I can', 'No, I can’t'], correct: 'Yes, I can', success: 'Yes! If you bought it, you’d have ₹5 left.', hint: 'You have ₹20. Is ₹15 more or less than that?' },
  { title: 'The ball costs ₹20. Can you afford it?', name: 'Ball', icon: '⚽', price: 20, options: ['Yes, I can', 'No, I can’t'], correct: 'Yes, I can', success: 'Yes! You have exactly enough. You’d have ₹0 left.', hint: 'The price and your wallet both show ₹20. Is that enough?' },
  { title: 'This kite costs ₹25. How much more do you need?', name: 'Kite', icon: '🪁', price: 25, options: ['₹5 more', '₹15 more'], correct: '₹5 more', success: '₹5 more would give you ₹25.', hint: 'You have ₹20. How much more do you need for the kite?' },
];
const practice = [
  { label: 'The ₹25 kite', wallet: 25, title: 'The kite costs ₹25. Can you afford it now?', name: 'Kite', icon: '🪁', price: 25, options: ['Yes, I can', 'No, I can’t'], correct: 'Yes, I can', success: 'Yes, exactly! You’d have ₹0 left if you bought it.', hint: 'Compare the ₹25 price with the ₹25 in your wallet.' },
  { label: 'Apple or juice?', wallet: 15, title: 'You have ₹15. Which can you afford?', name: 'Apple ₹10 · Juice ₹20', icon: '🍎', price: null, options: ['Apple · ₹10', 'Juice · ₹20'], correct: 'Apple · ₹10', success: 'The apple costs ₹10. You’d still have ₹5.', hint: 'Check each price against the ₹15 in your wallet.' },
  { label: 'Comic and sticker pack', wallet: 20, title: 'A comic and a sticker pack cost ₹10 each. Can you afford both?', name: 'Comic + sticker pack', icon: '📚', price: '₹10 + ₹10', options: ['Yes, I can', 'No, I can’t'], correct: 'Yes, I can', success: 'Yes! ₹10 + ₹10 makes ₹20. You’d have ₹0 left.', hint: 'Add the two ₹10 prices, then compare the total with ₹20.' },
];
const app = document.querySelector('#app');
const help = document.querySelector('#help');
const sounds = { tap: 'assets/sfx-tap.wav', right: 'assets/sfx-word-complete.wav', wrong: 'assets/sfx-wrong-answer.mp3' };
let muted = false;
try { muted = localStorage.getItem('g07-muted') === 'true'; } catch { /* sound setting stays in memory */ }
function playSound(name) {
  if (muted || typeof Audio === 'undefined') return;
  try { const sound = new Audio(sounds[name]); sound.volume = 0.18; sound.play().catch(() => {}); } catch { /* sound is optional */ }
}
let focusBeforeHelp = null;
const state = { screen: 'opening', index: 0, question: null, order: [], selected: new Set(), feedback: null, practiceIndex: null };
const shuffle = items => { const out = [...items]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
const header = tag => `<div class="topline"><div class="stage">${state.screen === 'question' || state.screen === 'multi' ? '' : tag}</div>${state.screen === 'question' || state.screen === 'multi' ? progress(state.index + 1) : '<div></div>'}<div class="top-actions"><button class="help-icon-button" data-action="help" aria-label="What does afford mean?" title="What does afford mean?">?</button></div></div>`;
const wallet = amount => `<div class="wallet" aria-label="My wallet: ₹${amount}"><svg class="wallet-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M4 7V5.5A2.5 2.5 0 0 1 6.5 3H18v4M4 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Zm17 4h-5a2 2 0 1 0 0 4h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16.5" cy="13" r=".9" fill="currentColor"/></svg><span class="wallet-label">My wallet</span><strong>₹${amount}</strong></div>`;
const progress = n => `<div class="progress" style="--progress:${n * 25}%">${n} of 4</div>`;

function startQuestion(index) {
  state.index = index; state.screen = index === 3 ? 'multi' : 'question'; state.question = questions[index] || null;
  state.order = state.question ? shuffle(state.question.options) : []; state.selected = new Set(); state.feedback = null; render();
}
function startPractice(index) {
  state.practiceIndex = index; state.question = practice[index]; state.screen = 'practice'; state.order = shuffle(state.question.options); state.feedback = null; render();
}
function feedbackMarkup() {
  if (!state.feedback) return '';
  const good = state.feedback.good;
  const label = good ? (state.screen === 'practice' ? 'Continue' : 'Next question') : 'Try again';
  return `<section class="feedback ${good ? 'success' : ''}" role="status"><strong>${good ? '✓ &nbsp; That’s right!' : '✦ &nbsp; A little hint from Zayn'}</strong><p>${state.feedback.text}</p><button class="primary" data-action="${good ? 'continue' : 'retry'}">${label} <span aria-hidden="true">→</span></button></section>`;
}
function renderQuestion() {
  const q = state.question, amount = state.screen === 'practice' ? q.wallet : 20;
  const price = q.price === null ? '' : `<span class="price">${typeof q.price === 'number' ? '₹' + q.price : q.price}</span>`;
  app.innerHTML = `${header(state.screen === 'practice' ? 'Practice round' : 'The fair · Question ' + (state.index + 1))}<div class="content">${wallet(amount)}<h1 class="question">${q.title}</h1><div class="product"><div class="product-illustration" aria-hidden="true">${q.icon}</div><div class="product-name">${q.name}</div>${price}</div><div class="bottom-controls">${state.feedback ? feedbackMarkup() : `<div class="choices">${state.order.map((option, i) => `<button class="choice" data-choice="${i}">${option}</button>`).join('')}</div>`}</div></div>`;
}
function renderMulti() {
  const items = [{name:'Comic',icon:'📖',price:10},{name:'Kite',icon:'🪁',price:25},{name:'Ball',icon:'⚽',price:20}];
  app.innerHTML = `${header('The fair · Question 4')}<div class="content">${wallet(20)}<h1 class="question">Which items could you buy?</h1><p class="sub">Check each price on its own.<br>Tap every item you could afford.</p><div class="items">${items.map(item => `<button class="item ${state.selected.has(item.name) ? 'selected' : ''} ${state.feedback?.good && state.selected.has(item.name) ? 'good' : ''}" data-item="${item.name}" aria-pressed="${state.selected.has(item.name)}" ${state.feedback ? 'disabled' : ''}><span class="item-emoji" aria-hidden="true">${item.icon}</span><strong>${item.name}</strong><small>₹${item.price}</small><span class="selection-label">${state.selected.has(item.name) ? '✓ Selected' : '&nbsp;'}</span></button>`).join('')}</div><div class="bottom-controls">${!state.feedback ? `<button class="primary" data-action="check" ${state.selected.size ? '' : 'disabled'}>Check my choices →</button>` : feedbackMarkup()}</div></div>`;
}
function render() {
  app.className = `frame screen-${state.screen} ${state.screen === 'opening' ? 'opening' : ''} ${state.screen === 'finish' ? 'finish' : ''}`;
  if (state.screen === 'opening') app.innerHTML = `${header('Money in your hands · G07')}<div class="content"><div class="opening-art" aria-hidden="true">🎪</div><span class="eyebrow">A little fair adventure <span class="sparkle">✦</span></span><h1>Can I afford it?</h1><p class="intro">You’ve got ₹20 at the fair!<br>Let’s see what you can afford.</p><div class="bottom-controls"><button class="primary start" data-action="start">Visit the stalls &nbsp; →</button></div></div>`;
  else if (state.screen === 'question' || state.screen === 'practice') renderQuestion();
  else if (state.screen === 'multi') renderMulti();
  else if (state.screen === 'finish') app.innerHTML = `${header('Great thinking!')}<div class="content"><div class="finish-icon" aria-hidden="true">✦</div><span class="eyebrow">Fair adventure complete</span><h1>What could you afford?</h1><p>Your ₹20 was enough for the comic or the ball. You’d need ₹5 more for the kite.</p><div class="bottom-controls"><div class="actions"><button class="primary" data-action="practice-menu">Try another way &nbsp; →</button><button class="secondary" data-action="replay">Play again</button></div></div></div>`;
  else if (state.screen === 'menu') app.innerHTML = `${header('Optional practice')}<div class="content"><span class="eyebrow">A fresh round</span><h1 class="question">Try another way</h1><p class="sub">Pick a new situation. Each one has its own wallet.</p><div class="practice-options">${practice.map((p,i) => `<button class="choice" data-practice="${i}">₹${p.wallet} &nbsp; · &nbsp; ${p.label} <span aria-hidden="true">→</span></button>`).join('')}</div><div class="bottom-controls"><button class="secondary" data-action="finish">Finish</button></div></div>`;
}
app.addEventListener('click', event => {
  const button = event.target.closest('button'); if (!button || button.disabled) return;
  if (button.dataset.choice !== undefined) { const answer = state.order[Number(button.dataset.choice)]; const good = answer === state.question.correct; playSound(good ? 'right' : 'wrong'); state.feedback = { good, text: good ? state.question.success : state.question.hint }; render(); return; }
  if (button.dataset.item) { playSound('tap'); state.selected.has(button.dataset.item) ? state.selected.delete(button.dataset.item) : state.selected.add(button.dataset.item); render(); document.querySelector(`[data-item="${button.dataset.item}"]`)?.focus(); return; }
  if (button.dataset.practice !== undefined) { playSound('tap'); startPractice(Number(button.dataset.practice)); return; }
  if (button.dataset.action !== 'sound' && button.dataset.action !== 'check') playSound('tap');
  switch (button.dataset.action) {
    case 'help': focusBeforeHelp = button; help.showModal(); break;
    case 'sound': muted = !muted; try { localStorage.setItem('g07-muted', String(muted)); } catch { /* optional persistence */ } render(); document.querySelector('[data-action="sound"]')?.focus(); break;
    case 'start': case 'replay': startQuestion(0); break;
    case 'retry': state.feedback = null; render(); break;
    case 'check': { const good = state.selected.size === 2 && state.selected.has('Comic') && state.selected.has('Ball'); playSound(good ? 'right' : 'wrong'); state.feedback = { good, text: good ? 'The comic and the ball each cost ₹20 or less. Your wallet still has ₹20.' : state.selected.has('Kite') ? 'The kite costs ₹25. Is that more than the ₹20 in your wallet?' : 'Is there another one you could afford?' }; render(); break; }
    case 'continue': if (state.screen === 'practice') { state.screen = 'menu'; render(); } else if (state.screen === 'multi') { state.screen = 'finish'; render(); } else startQuestion(state.index + 1); break;
    case 'practice-menu': state.screen = 'menu'; render(); break;
    case 'finish': state.screen = 'finish'; render(); break;
  }
});
document.querySelector('#close-help').addEventListener('click', () => help.close());
document.querySelector('#got-it').addEventListener('click', () => help.close());
help.addEventListener('close', () => focusBeforeHelp?.focus());
render();
