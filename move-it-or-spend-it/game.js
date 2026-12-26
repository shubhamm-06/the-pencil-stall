// Move it or spend it?  CurioTell Module 1, Topic 03 (games 25 to 36 in the build plan).
// Pictures: Google Noto Emoji (Apache 2.0). Button icons: Phosphor (MIT). See assets/icons/CREDITS.txt.
const art = {
  wallet: 'assets/icons/wallet.svg', bank: 'assets/icons/bank.svg', card: 'assets/icons/card.svg', juice: 'assets/icons/juice.svg',
  wheel: 'assets/icons/wheel.svg', comic: 'assets/icons/comic.svg', popcorn: 'assets/icons/popcorn.svg', drawing: 'assets/icons/drawing.svg',
  gift: 'assets/icons/gift.svg', bus: 'assets/icons/bus.svg', ticket: 'assets/icons/ticket.svg', envelope: 'assets/icons/envelope.svg',
  snack: 'assets/icons/snack.svg', bulb: 'assets/icons/bulb.svg', trophy: 'assets/icons/trophy.svg', coin: 'assets/icons/coin5.svg',
};
// Balances are always [wallet, bank]. "now" is what the child has when the question appears, "after" is what they
// have once it is answered. Money never changes without a reason: each "now" follows from the round before it.
// Types: move (choose an amount), choice, pick (all that fit), slip (open the clue first), pad (set both balances).
const lastSteps = [['bank', 'Take out ₹20'], ['comic', 'Pay ₹30 cash'], ['popcorn', 'Tap card for ₹10']];
const days = [
  {
    start: [80, 40],
    rounds: [
      { game: 25, type: 'move', dir: 'in', amount: 20, now: [80, 40], after: [60, 60], title: 'Deposit ₹20 from your wallet into the bank.',
        success: 'Your wallet gave ₹20 and your bank got ₹20.', hint: 'Tap + until it says ₹20.', low: 'That is less than ₹20. Tap + to add more.', high: 'That is more than ₹20. Tap − to take some off.' },
      { game: 25, type: 'choice', now: [60, 60], title: 'You moved ₹20. What happened to your money altogether?', stage: { route: ['wallet', 'bank'] }, options: ['Less', 'The same', 'More'], keep: true, correct: 'The same',
        success: 'You had ₹80 + ₹40 = ₹120. Now ₹60 + ₹60 = ₹120. It only changed places.', hint: 'Add your wallet and your bank. You had ₹120 before.', wrong: 'Add your wallet and your bank. You had ₹120 before.' },
      { game: 29, type: 'choice', now: [60, 60], after: [60, 30], title: 'This stall takes cards only. Where will the ₹30 come from?', stage: { items: [['juice', 'Juice', 30]] }, options: ['Wallet', 'Bank'], keep: true, correct: 'Bank',
        success: 'Your card uses the money in your bank. You spent ₹30, so now you have ₹90 altogether.', hint: 'A bank card has no cash inside it. Whose money does it use?', wrong: 'Your wallet holds cash. The card is joined to your bank.' },
      { game: 30, type: 'slip', now: [40, 50], title: 'Your bank went up by ₹20! Did you earn it?', slip: [['From', 'Your own wallet'], ['Put in by', 'Dad, for you']], options: ['I earned it', 'It just moved'], keep: true, correct: 'It just moved',
        success: 'It was already yours. Your wallet went down by the same ₹20.', hint: 'Look at your wallet too. Did it change?', wrong: 'Read where it came from. Was that money already yours?' },
      { game: 27, type: 'move', dir: 'out', amount: 10, need: 50, now: [40, 50], after: [50, 40], title: 'The ride takes cash only. Withdraw just enough.', stage: { items: [['wheel', 'Ride', 50]] }, next: 'Pay for the ride',
        success: 'Your wallet has ₹50 for the ride. You still have ₹90 until you pay.', hint: 'You already have ₹40 in your wallet. How much more makes ₹50?' },
      { game: 26, type: 'pick', now: [0, 40], title: 'Look back at your day. Which ones left you with less money?', cards: [['bank', '₹20 into the bank', false], ['juice', '₹30 for juice', true], ['wallet', '₹10 out of the bank', false], ['wheel', '₹50 for the ride', true]],
        success: 'You paid ₹30 and ₹50 to someone else. The other two only moved.', hint: 'Who has the money now, you or someone else?', wrong: 'One of these only moved. Is that money still yours?', missing: 'There is one more. When did you pay someone?' },
      { game: 30, type: 'slip', now: [30, 40], title: 'Now your wallet went up by ₹30! Did you earn it?', slip: [['From', 'Meera'], ['For', 'Your drawing']], options: ['I earned it', 'It just moved'], keep: true, correct: 'I earned it',
        success: 'Meera paid you for your drawing. Now you have ₹70 altogether.', hint: 'Look at your bank too. Did it go down?', wrong: 'Your bank did not go down. The money came from Meera.' },
      { game: 28, type: 'pad', hide: true, now: [30, 40], after: [20, 50], begin: [20, 40], before: [30, 40], title: 'You put ₹10 in the bank. Can you fix Zavi’s notes?', labels: ['Before', 'Now'],
        success: 'Your wallet gave ₹10, so your bank must get ₹10. You still have ₹70.', hint: 'Your wallet lost ₹10. Where did it go?', wrong: 'Before, you had ₹70 altogether. Nothing was spent, so it should still make ₹70.', wrongPlace: 'That makes ₹70, but only ₹10 left your wallet.' },
      { game: 36, type: 'pad', now: [20, 50], after: [10, 20], begin: [20, 50], steps: lastSteps, title: 'You do these three things. What will be left?',
        success: 'You did it in order. ₹10 in your wallet and ₹20 in the bank.', hint: 'Do one step at a time. After step 1 your wallet has ₹40.', wrongWallet: 'Check your wallet. It gets ₹20, then pays ₹30.', wrongBank: 'Check your bank. Two of the steps use it.' },
      { game: 36, type: 'choice', now: [10, 20], title: 'How much did you spend in those three steps?', stage: { steps: lastSteps }, options: ['₹30', '₹40', '₹60'], keep: true, correct: '₹40',
        success: '₹30 for the comic and ₹10 for popcorn. The first step only moved money.', hint: 'Which steps gave money to someone else?', wrong: { '₹60': 'Taking ₹20 out was a move. Count only what you paid.', '₹30': 'You paid two times. One was cash and one was a tap.' } },
    ],
    end: [10, 20], recap: [['You started with', '₹120'], ['You earned', '+₹30'], ['You spent', '−₹120'], ['You have left', '₹30']],
    note: 'Your money moved between your wallet and bank 5 times. That never changed how much you had.',
  },
  {
    start: [10, 90],
    rounds: [
      { game: 27, type: 'choice', now: [10, 90], after: [10, 50], title: 'New day! This stall takes cards only. How will you pay ₹40?', stage: { items: [['comic', 'Comic', 40]] }, options: ['Tap my card', 'Get cash first'], correct: 'Tap my card',
        success: 'The card used ₹40 from your bank. You did not need cash this time.', hint: 'Check what this stall takes.', wrong: 'This stall can’t take cash. What can pay straight from the bank?' },
      { game: 35, type: 'choice', now: [40, 20], title: 'One thing happened. What was it?', stage: { table: [[10, 50], [40, 20]] }, options: ['I took out ₹30', 'I put in ₹30', 'I spent ₹30'], stack: true, correct: 'I took out ₹30',
        success: 'The bank gave ₹30 and your wallet got ₹30. You still have ₹60.', hint: 'Which one went up? Which one went down?', wrong: { 'I put in ₹30': 'Then the bank would go up. Did it?', 'I spent ₹30': 'Then you would have less altogether. Add them up.' } },
      { game: 34, type: 'choice', now: [30, 20], title: 'You had ₹60. Now you have ₹50. Which one happened?', stage: { table: [[40, 20], [30, 20]] }, options: ['₹10 snack', '₹10 to the bank'], correct: '₹10 snack',
        success: 'You paid for a snack, so your total went down by ₹10.', hint: 'Would putting money in the bank make your total smaller?', wrong: 'Then your bank would go up by ₹10. It is still ₹20.' },
      { game: 31, type: 'choice', now: [30, 20], after: [50, 20], title: 'Grandma gives you ₹20. What happens to your money altogether?', stage: { items: [['gift', 'From Grandma']] }, options: ['Less', 'The same', 'More'], keep: true, correct: 'More',
        success: 'It came from Grandma, not your bank. Now you have ₹70 altogether.', hint: 'Whose money was it before?', wrong: 'It was Grandma’s money before. Now it is yours too.' },
      { game: 32, type: 'move', dir: 'out', amount: 10, need: 60, now: [50, 20], after: [60, 10], title: 'You need cash for both. Withdraw just enough.', stage: { items: [['ticket', 'Show', 40], ['bus', 'Bus home', 20]] }, next: 'Pay and go home',
        success: 'You have ₹60 cash for the show and the bus. You planned ahead!', hint: 'Add ₹40 and ₹20 first. Then look at your wallet.' },
    ],
    end: [0, 10], recap: [['You started with', '₹100'], ['A gift gave you', '+₹20'], ['You spent', '−₹110'], ['You have left', '₹10']],
    note: 'Ask at home: did this money come from someone else, or did it just move between our own places?',
  },
];
// New words. Add an entry here and the word becomes tappable in every question that uses it.
const words = {
  deposit: { meaning: 'Put money into the bank.', example: [['Wallet', '−₹10'], ['Bank', '+₹10']], result: 'It is still your money.' },
  withdraw: { meaning: 'Take money out of the bank.', example: [['Bank', '−₹10'], ['Wallet', '+₹10']], result: 'It is still your money.' },
  altogether: { meaning: 'Your wallet and your bank added up.', example: [['Wallet', '₹5'], ['Bank', '₹10']], result: 'You have ₹15 altogether.' },
};
const places = [
  { key: 'wallet', name: 'Wallet', tip: 'This is cash you carry with you.' },
  { key: 'bank', name: 'Bank', tip: 'The bank keeps this money for you. Your card uses it.' },
];
const picture = (name, className) => `<img class="${className}" src="${art[name]}" alt="" draggable="false">`;
const app = document.querySelector('#app');
const wordBox = document.querySelector('#word-box');
const help = document.querySelector('#help');
const sounds = { tap: 'assets/sfx-tap.wav', right: 'assets/sfx-correct.mp3', wrong: 'assets/sfx-wrong-answer.mp3' };
const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(key) { try { return localStorage.getItem(key); } catch { return null; } }, set(key, value) { try { localStorage.setItem(key, value); } catch { /* optional */ } } };
let muted = store.get('curiotell-muted') === 'true';
function playSound(name) {
  if (muted || typeof Audio === 'undefined') return;
  try { const sound = new Audio(sounds[name]); sound.volume = name === 'right' ? 0.08 : 0.18; sound.play().catch(() => {}); } catch { /* sound is optional */ }
}
// Zavi's voice. Only his two short reactions are recorded so far. To voice a hint or a new word,
// add the words on screen here, followed by the path of the clip.
const clips = { praise: 'assets/voice/en-IN/common/common_praise_01.mp3', help: 'assets/voice/en-IN/common/common_help_01.mp3' };
const spoken = {};
let speaker = null, speakTimer = null;
function stopVoice() { clearTimeout(speakTimer); if (speaker) { speaker.onended = speaker.onerror = null; speaker.pause(); } }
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
const state = { screen: 'opening', day: 0, index: 0, order: [], picked: new Set(), amount: 0, pad: [0, 0], opened: false, feedback: null };
const day = () => days[state.day];
const round = () => day().rounds[state.index];
const total = pair => pair[0] + pair[1];
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const shuffle = items => { const out = [...items]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
const faces = { happy: 'assets/zavi-happy.svg', helping: 'assets/zavi-helping.svg' };
const avatar = mood => `<span class="guide-avatar" data-mood="${mood}" role="img" aria-label="Zavi ${mood}"><img src="${faces[mood]}" alt=""></span>`;
const inPlay = () => state.screen === 'round';
const phosphor = path => `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;
const soundIcon = () => phosphor(muted ? 'M213.92,210.62a8,8,0,1,1-11.84,10.76L160,175.09v48.6a8.29,8.29,0,0,1-3.91,7.18,8,8,0,0,1-9-.56l-65.55-51A4,4,0,0,1,80,176.18V87.09L42.08,45.38A8,8,0,1,1,53.92,34.62Zm-27.21-55.46a8,8,0,0,0,11.29-.7,40,40,0,0,0,0-52.88,8,8,0,1,0-12,10.57,24,24,0,0,1,0,31.72A8,8,0,0,0,186.71,155.16Zm40.92-80.49a8,8,0,1,0-11.92,10.66,64,64,0,0,1,0,85.34,8,8,0,1,0,11.92,10.66,80,80,0,0,0,0-106.66ZM153,119.87a4,4,0,0,0,7-2.7V32.25a8.27,8.27,0,0,0-2.88-6.4,8,8,0,0,0-10-.16L103.83,59.33a4,4,0,0,0-.5,5.85ZM60,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H60a4,4,0,0,0,4-4V84A4,4,0,0,0,60,80Z' : 'M160,32.25V223.69a8.29,8.29,0,0,1-3.91,7.18,8,8,0,0,1-9-.56l-65.57-51A4,4,0,0,1,80,176.16V79.84a4,4,0,0,1,1.55-3.15l65.57-51a8,8,0,0,1,10,.16A8.27,8.27,0,0,1,160,32.25ZM60,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H60a4,4,0,0,0,4-4V84A4,4,0,0,0,60,80Zm126.77,20.84a8,8,0,0,0-.72,11.3,24,24,0,0,1,0,31.72,8,8,0,1,0,12,10.58,40,40,0,0,0,0-52.88A8,8,0,0,0,186.74,100.84Zm40.89-26.17a8,8,0,1,0-11.92,10.66,64,64,0,0,1,0,85.34,8,8,0,1,0,11.92,10.66,80,80,0,0,0,0-106.66Z');
const helpIcon = phosphor('M144,180a16,16,0,1,1-16-16A16,16,0,0,1,144,180Zm92-52A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128ZM128,64c-24.26,0-44,17.94-44,40v4a12,12,0,0,0,24,0v-4c0-8.82,9-16,20-16s20,7.18,20,16-9,16-20,16a12,12,0,0,0-12,12v8a12,12,0,0,0,23.73,2.56C158.31,137.88,172,122.37,172,104,172,81.94,152.26,64,128,64Z');
const header = () => `<div class="topline"><button class="sound-setting" data-action="sound" aria-label="${muted ? 'Unmute sound' : 'Mute sound'}" data-tip="${muted ? 'Turn sound on' : 'Turn sound off'}" aria-pressed="${muted}">${soundIcon()}</button>${inPlay() ? progress(state.index + (state.feedback?.good ? 1 : 0)) : '<div class="bar-spacer"></div>'}<button class="help-icon-button" data-action="help" aria-label="Show me how to play" data-tip="How to play">${helpIcon}</button></div>`;
let shownProgress = 0;
const progress = n => { const all = day().rounds.length, from = Math.min(shownProgress, n); shownProgress = n; return `<div class="progress" role="progressbar" aria-label="Questions completed" aria-valuemin="0" aria-valuemax="${all}" aria-valuenow="${n}" style="--progress:${n / all * 100}%"><span class="${from < n ? 'filling' : ''}" style="--from:${from / all * 100}%"></span></div>`; };

// Wallet and bank. Each amount counts up or down and a badge shows the change. A move has two blue badges,
// because nothing was gained or lost. Money that leaves is orange and money that arrives is green.
let shown = null, countTimers = [], pending = null;
const balances = () => (state.feedback?.good && round().after) || round().now;
function moneyRow() {
  const amounts = balances(), hidden = round().hide && !state.feedback?.good;
  const from = shown ?? [0, 0], change = hidden ? [0, 0] : amounts.map((amount, i) => amount - from[i]);
  const kind = !shown || same(change, [0, 0]) ? '' : change[0] === -change[1] ? 'moved' : 'changed';
  pending = kind ? { change, kind } : null;
  if (!hidden) shown = amounts;
  return `<div class="money-row two">${places.map((place, i) => {
    const amount = amounts[i], step = change[i];
    const figure = hidden ? '<strong class="unknown">?</strong>' : `<strong data-from="${from[i]}" data-to="${amount}">₹${from[i]}</strong>`;
    const badge = kind && step ? `<span class="wallet-change ${kind === 'moved' ? 'moved' : step > 0 ? 'up' : 'down'}" aria-hidden="true">${step > 0 ? '+' : '−'}₹${Math.abs(step)}</span>` : '';
    return `<button type="button" class="wallet ${place.key} ${step ? 'changed' : ''}" data-action="place" data-place="${place.key}" aria-label="${place.name}: ${hidden ? 'not known yet' : '₹' + amount}. What is this?" aria-expanded="false" aria-describedby="${place.key}-tip">${picture(place.key, 'wallet-art')}<span class="wallet-label">${place.name}</span>${figure}${badge}<span class="wallet-note wallet-tip" id="${place.key}-tip" role="tooltip">${place.tip}</span></button>`;
  }).join('')}</div>`;
}
function togglePlace(button) { const open = !button.classList.contains('open'); closePlaces(); button.classList.toggle('open', open); button.setAttribute('aria-expanded', String(open)); }
function closePlaces() { app.querySelectorAll?.('.wallet.open').forEach(chip => { chip.classList.remove('open'); chip.setAttribute('aria-expanded', 'false'); }); }
function countMoney() {
  countTimers.forEach(clearTimeout); countTimers = [];
  (app.querySelectorAll?.('.wallet strong[data-to]') ?? []).forEach((figure, i) => {
    let value = Number(figure.dataset.from); const to = Number(figure.dataset.to);
    if (value === to) return;
    if (calm()) { figure.textContent = '₹' + to; return; }
    const pace = Math.max(40, Math.min(110, 1100 / Math.abs(to - value)));
    const tick = () => { value += Math.sign(to - value); figure.textContent = '₹' + value; if (value !== to) countTimers[i] = setTimeout(tick, pace); };
    countTimers[i] = setTimeout(tick, 450);
  });
}
// Coins travel between the two places for a move, out of a place when paying, and into a place when money arrives.
function flyCoins() {
  const move = pending; pending = null;
  if (!move || calm() || !app.animate) return;
  const middle = element => { const r = element.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const chips = places.map(place => middle(app.querySelector('.wallet.' + place.key + ' .wallet-art')));
  const frame = app.getBoundingClientRect(), away = [frame.left + frame.width / 2, frame.top + Math.min(frame.height * .42, 320)];
  const trips = move.kind === 'moved' ? [move.change[0] < 0 ? [chips[0], chips[1]] : [chips[1], chips[0]]] : move.change.map((step, i) => step && (step < 0 ? [chips[i], away] : [away, chips[i]])).filter(Boolean);
  trips.forEach(([a, b]) => [0, 1, 2].forEach(n => {
    const coin = document.createElement('img'); coin.src = art.coin; coin.alt = ''; coin.className = 'fly-coin'; document.body.append(coin);
    const at = ([x, y], lift = 0) => `translate(${x - 14}px,${y - 14 - lift}px)`, half = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    coin.animate([{ transform: at(a) + ' scale(.5)', opacity: 0 }, { transform: at(a) + ' scale(1)', opacity: 1, offset: .12 }, { transform: at(half, move.kind === 'moved' ? 34 : 0), offset: .55 }, { transform: at(b), opacity: 1, offset: .9 }, { transform: at(b) + ' scale(.4)', opacity: 0 }], { duration: 900, delay: 350 + n * 170, easing: 'ease-in-out', fill: 'both' }).onfinish = () => coin.remove();
  }));
}

function startRound(index) {
  const next = day().rounds[index];
  Object.assign(state, { screen: 'round', index, picked: new Set(), amount: 0, pad: [...(next.begin ?? [0, 0])], opened: false, feedback: null, order: next.options ? (next.keep ? next.options : shuffle(next.options)) : [] });
  store.set('g25-place', JSON.stringify([state.day, index]));
  render();
}
function startDay(which) { state.day = which; shown = null; shownProgress = 0; startRound(0); }
// Come back to the same round after closing the game. Balances belong to the round, so nothing is paid twice.
function savedPlace() { try { const [d, i] = JSON.parse(store.get('g25-place')); return days[d]?.rounds[i] && (d || i) ? [d, i] : null; } catch { return null; } }

// The middle of the screen: things to buy, a route, a table, a list of steps, a slip or the notebook.
const itemMarkup = ([name, label, price]) => `<div><div class="product-illustration" aria-hidden="true">${picture(name, 'product-art')}</div><div class="product-name">${label}</div>${price ? `<span class="price">₹${price}</span>` : ''}</div>`;
const stepList = steps => `<ol class="steps">${steps.map(([name, text]) => `<li>${picture(name, 'step-art')}<span>${text}</span></li>`).join('')}</ol>`;
const headRow = `<span></span>${places.map(place => `<b>${picture(place.key, 'mini-art')}${place.name}</b>`).join('')}`;
function stageMarkup(q) {
  const stage = q.stage ?? {};
  if (q.type === 'pad') return `<div class="product">${q.steps ? stepList(q.steps) : ''}${padMarkup(q)}</div>`;
  if (q.type === 'slip') return `<div class="product">${state.opened ? `<dl class="slip">${q.slip.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>` : `<button class="open-slip" data-action="open">${picture('envelope', 'product-art')}<span>Tap to open the clue</span></button>`}</div>`;
  if (q.type === 'pick') return `<div class="items four">${q.cards.map(([name, text], i) => `<button class="item ${state.picked.has(i) ? 'selected' : ''} ${state.feedback?.good && state.picked.has(i) ? 'good' : ''}" data-item="${i}" aria-pressed="${state.picked.has(i)}" ${state.feedback ? 'disabled' : ''}><span class="item-emoji" aria-hidden="true">${picture(name, 'product-art')}</span><strong>${text}</strong><span class="picked" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>`).join('')}</div>`;
  if (stage.steps) return `<div class="product">${stepList(stage.steps)}</div>`;
  if (stage.table) return `<div class="product"><div class="table">${headRow}<em>Before</em><span>₹${stage.table[0][0]}</span><span>₹${stage.table[0][1]}</span><em>Now</em><span>₹${stage.table[1][0]}</span><span>₹${stage.table[1][1]}</span></div></div>`;
  if (stage.items?.length > 1) return `<div class="product"><div class="pair">${stage.items.map(itemMarkup).join('')}</div></div>`;
  if (stage.items) return `<div class="product one">${itemMarkup(stage.items[0])}</div>`;
  const route = stage.route ?? (q.dir === 'in' ? ['wallet', 'bank'] : ['bank', 'wallet']);
  return `<div class="product"><div class="route" aria-hidden="true">${picture(route[0], 'product-art')}<svg viewBox="0 0 48 24" class="route-arrow"><path d="M3 12h38m-9-8 9 8-9 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>${picture(route[1], 'product-art')}</div></div>`;
}
const stepper = (value, data, name) => `<div class="stepper"><button type="button" ${data} data-by="-10" aria-label="₹10 less ${name}">−</button><output>₹${value}</output><button type="button" ${data} data-by="10" aria-label="₹10 more ${name}">+</button></div>`;
const padMarkup = q => `<div class="pad ${q.before ? 'notes' : ''}">${places.map((place, i) => `<div class="pad-side"><b>${picture(place.key, 'mini-art')}${place.name}</b>${q.before ? `<small>Before ₹${q.before[i]}</small>` : ''}${stepper(state.pad[i], `data-pad="${i}"`, 'in the ' + place.name.toLowerCase())}</div>`).join('')}</div>`;
const moveLabel = q => state.amount ? `${q.dir === 'in' ? 'Put in' : 'Take out'} ₹${state.amount}` : 'Choose how much';
function controls(q) {
  const off = state.feedback ? 'inert' : '';
  if (q.type === 'move') return `<div ${off}>${stepper(state.amount, 'data-move', q.dir === 'in' ? 'into the bank' : 'out of the bank')}<button class="primary check" data-action="move" ${state.amount ? '' : 'disabled'}>${moveLabel(q)}</button></div>`;
  if (q.type === 'pad') return `<button class="primary check" data-action="pad" ${off}>Check my answer</button>`;
  if (q.type === 'pick') return `<button class="primary check" data-action="pick" ${state.picked.size && !state.feedback ? '' : 'disabled'}>Check my choices</button>`;
  const closed = q.type === 'slip' && !state.opened;
  return `<div class="choices ${q.stack ? 'stack' : state.order.length === 3 ? 'three' : ''}" ${off}>${state.order.map((option, i) => `<button class="choice" data-choice="${i}" ${closed ? 'disabled' : ''}>${option}</button>`).join('')}</div>`;
}
const bulbIcon = picture('bulb', 'bulb-art');
const seenWords = new Set();
const markWords = title => title.replace(new RegExp(`\\b(${Object.keys(words).join('|')})\\b`, 'gi'), match => `<button class="word ${seenWords.has(match.toLowerCase()) ? '' : 'new'}" data-word="${match.toLowerCase()}" aria-label="${match}: tap to see what it means">${match}</button>`);
function feedbackMarkup() {
  if (!state.feedback) return '';
  const { good, hint, text } = state.feedback, last = state.index === day().rounds.length - 1;
  const label = hint ? 'Got it' : good ? round().next ?? (last ? 'See my day' : 'Next question') : 'Try again';
  const lines = good ? text : text.split(' ').map((word, i) => `<span style="--i:${i}">${word}</span>`).join(' ');
  return `<section class="feedback ${good ? 'success' : hint ? 'helping' : 'helping wrong'} ${fresh ? 'enter' : ''}" role="status"><div class="feedback-title"><div class="helper">${avatar(good ? 'happy' : 'helping')}${good ? '' : `<span class="helper-bulb">${bulbIcon}</span>`}</div><strong>${good ? 'Nice work!' : 'Let me help!'}</strong></div><p>${lines}</p><button class="primary" data-action="${good ? 'continue' : 'close'}">${label}</button></section>`;
}
let shownFeedback = null, fresh = false, leaving = false, shownScreen = '';
function render() {
  // Same question again (a box opened or closed): keep everything still, with no entrance animation.
  const showing = [state.screen, state.day, state.index].join(), settled = showing === shownScreen; shownScreen = showing;
  fresh = Boolean(state.feedback) && state.feedback !== shownFeedback; shownFeedback = state.feedback;
  const type = inPlay() ? 'type-' + round().type : '';
  app.className = `frame screen-${inPlay() ? 'question' : state.screen} ${type} ${settled ? 'settled' : ''} ${state.screen === 'opening' ? 'opening' : ''} ${state.screen === 'finish' ? 'finish' : ''}`;
  if (state.screen === 'opening') {
    const saved = savedPlace();
    app.innerHTML = `${header()}<div class="content"><div class="hero route" aria-hidden="true">${picture('wallet', 'hero-place')}<svg viewBox="0 0 48 24" class="route-arrow"><path d="M12 4 4 12l8 8M4 12h40m-8-8 8 8-8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>${picture('bank', 'hero-place')}</div><h1 tabindex="-1">Move it or spend it?</h1><p class="intro">${saved ? 'Welcome back! Your money is just as you left it.' : 'You have ₹80 in your wallet and ₹40 in the bank. Can you follow your money?'}</p><div class="bottom-controls"><button class="primary start" data-action="${saved ? 'resume' : 'start'}">${saved ? 'Carry on' : 'Go to the fair'}</button>${saved ? '<button class="quiet" data-action="start">Start again</button>' : ''}</div></div>`;
  } else if (state.screen === 'finish') {
    const { recap, note } = day(), more = state.day === 0;
    app.innerHTML = `${header()}<div class="content"><div class="hero" aria-hidden="true">${picture('trophy', 'hero-trophy')}</div><h1 tabindex="-1">${more ? 'You did it!' : 'Money detective!'}</h1><dl class="recap">${recap.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl><p>${note}</p><div class="bottom-controls"><button class="primary" data-action="${more ? 'day2' : 'start'}">${more ? 'Play a trickier day' : 'Play again'}</button>${more ? '<button class="quiet" data-action="start">Play this day again</button>' : ''}</div></div>`;
  } else {
    const q = round();
    app.innerHTML = `${header()}<div class="content">${moneyRow()}<h1 tabindex="-1" class="question"><span>${markWords(q.title)}</span>${q.type === 'pick' ? '<small>Pick all that fit</small>' : ''}</h1>${stageMarkup(q)}<div class="bottom-controls"><button type="button" class="hint-link" data-action="hint">${bulbIcon}<span>Hint</span></button>${controls(q)}${feedbackMarkup()}</div></div>`;
    countMoney(); flyCoins(); limitSteppers();
  }
  document.querySelector(state.feedback ? '.feedback button' : 'h1')?.focus?.({ preventScroll: true });
}
// Steppers stop at zero and at what the child really has.
const moveMax = () => round().now[round().dir === 'in' ? 0 : 1];
function limitSteppers() {
  app.querySelectorAll?.('.stepper').forEach(box => {
    const less = box.children[0], more = box.children[2], pad = less.dataset.pad;
    const value = pad === undefined ? state.amount : state.pad[pad], max = pad === undefined ? moveMax() : 100;
    less.disabled = value <= 0; more.disabled = value >= max;
  });
}
function step(button) {
  const by = Number(button.dataset.by), { pad } = button.dataset;
  const value = Math.max(0, Math.min(pad === undefined ? moveMax() : 100, (pad === undefined ? state.amount : state.pad[pad]) + by));
  if (pad === undefined) state.amount = value; else state.pad[pad] = value;
  const figure = button.parentElement?.querySelector('output');
  if (!figure) return;
  figure.textContent = '₹' + value; limitSteppers();
  const check = pad === undefined && app.querySelector('.check');
  if (check) { check.disabled = !value; check.textContent = moveLabel(round()); }
  if (button.disabled) button.parentElement.querySelector('button:not(:disabled)')?.focus();
}
function answer(good, text) {
  playSound(good ? 'right' : 'wrong');
  state.feedback = { good, text }; render();
  say(good ? [clips.praise] : [clips.help, spoken[text]], good ? 950 : 450);
}
const checks = {
  move(q) {
    if (state.amount === q.amount) return answer(true, q.success);
    if (!q.need) return answer(false, state.amount < q.amount ? q.low : q.high);
    const cash = q.now[0] + state.amount;
    answer(false, cash < q.need ? `You would have ₹${cash} cash. You need ₹${q.need}.` : `You would have ₹${cash} cash. That works, but ₹${q.need} is just enough.`);
  },
  pad(q) {
    if (same(state.pad, q.after)) return answer(true, q.success);
    if (q.steps) return answer(false, state.pad[0] !== q.after[0] ? q.wrongWallet : q.wrongBank);
    answer(false, total(state.pad) === total(q.after) ? q.wrongPlace : q.wrong);
  },
  pick(q) {
    const wrong = [...state.picked].some(i => !q.cards[i][2]), missing = q.cards.some((card, i) => card[2] && !state.picked.has(i));
    answer(!wrong && !missing, wrong ? q.wrong : missing ? q.missing : q.success);
  },
};
// Play the exit animation, then move on. Skips straight ahead when there is nothing to animate.
function leave(next) {
  const box = app.querySelector?.('.feedback');
  if (!box || calm()) { next(); return; }
  leaving = true; box.classList.remove('enter'); box.classList.add('leave');
  setTimeout(() => { leaving = false; next(); }, 280);
}
// Only one box at a time: close an open help box first, then open the new one. A correct answer stays.
function openAlone(button, selector, open) {
  closePlaces();
  if (!state.feedback || state.feedback.good) { open(button); return; }
  leave(() => { state.feedback = null; render(); open(app.querySelector?.(selector) ?? button); });
}
let focusBeforeHelp = null;
// The "?" tour: light up one part of the screen at a time and point at it.
const tourSteps = [
  ['.wallet.wallet:not(.bank)', 'This is your wallet. It holds your cash.'],
  ['.wallet.bank', 'This is your money in the bank. Your card uses it.'],
  ['.word', 'Tap a yellow word to see what it means.'],
  ['.open-slip', 'Open this clue before you answer.'],
  ['.steps', 'Do these steps in order.'],
  ['.pad', 'Tap − and + to set each amount.'],
  ['.bottom-controls .stepper', 'Tap − and + to choose how much.'],
  ['.items', 'Tap every one that fits.'],
  ['.choices', 'Tap your answer here.'],
  ['.check', 'Then tap here to check.'],
  ['.hint-link', 'Stuck? Tap Hint and I will help.'],
  ['.feedback .primary', 'Tap here to go on.'],
  ['.start', 'Tap here to go to the fair.'],
  ['.finish .primary', 'Tap here to play again.'],
  ['.sound-setting', 'Turn the sounds on or off here.'],
];
let tour = null;
function startTour(button) {
  focusBeforeHelp = button; closePlaces();
  const steps = tourSteps.filter(([selector]) => !(inPlay() && selector === '.sound-setting'))
    .map(([selector, text]) => ({ element: selector.startsWith('.finish') ? (state.screen === 'finish' ? app.querySelector('.primary') : null) : app.querySelector?.(selector), text }))
    .filter(({ element }) => element && getComputedStyle(element).visibility !== 'hidden');
  if (!steps.length) return;
  tour = { steps, index: 0 };
  help.innerHTML = `<div class="tour-spot"></div><div class="tour-arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2 3 12h5v10h8V12h5Z"/></svg></div><div class="tour-card">${avatar('helping')}<p class="tour-text" aria-live="polite"></p><div class="tour-row"><span class="tour-count"></span><button class="tour-skip" data-tour="skip">Skip</button><button class="primary" data-tour="next">Next</button></div></div>`;
  help.classList.remove('moving'); help.showModal(); showStep();
}
function showStep() {
  const { steps, index } = tour, next = help.querySelector('[data-tour="next"]');
  help.querySelector('.tour-text').textContent = steps[index].text;
  help.querySelector('.tour-count').textContent = `${index + 1} of ${steps.length}`;
  next.textContent = index === steps.length - 1 ? 'Got it!' : 'Next';
  help.querySelector('.tour-skip').hidden = index === steps.length - 1;
  placeTour(); next.focus({ preventScroll: true });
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
  wordBox.showModal(); say([spoken[meaning]]);
}
app.addEventListener('click', event => {
  const button = event.target.closest('button'); if (!button || button.disabled || leaving) return;
  const { action, word, choice, item, by } = button.dataset, q = inPlay() ? round() : null;
  if (action !== 'sound') stopVoice();
  if (choice !== undefined) {
    const picked = state.order[Number(choice)], good = picked === q.correct;
    answer(good, good ? q.success : typeof q.wrong === 'string' ? q.wrong : q.wrong[picked]); return;
  }
  if (checks[action]) { checks[action](q); return; }
  if (action !== 'sound') playSound('tap');
  if (word) { openAlone(button, `[data-word="${word}"]`, target => openWord(word, target)); return; }
  if (by) { step(button); return; }
  if (item) { const i = Number(item); state.picked.has(i) ? state.picked.delete(i) : state.picked.add(i); render(); document.querySelector(`[data-item="${i}"]`)?.focus(); return; }
  switch (action) {
    case 'place': { const wasOpen = button.classList.contains('open'); if (wasOpen) closePlaces(); else openAlone(button, `[data-place="${button.dataset.place}"]`, togglePlace); break; }
    case 'help': openAlone(button, '[data-action="help"]', startTour); break;
    case 'sound': muted = !muted; if (muted) stopVoice(); store.set('curiotell-muted', String(muted)); render(); document.querySelector('[data-action="sound"]')?.focus(); break;
    case 'start': startDay(0); break;
    case 'day2': startDay(1); break;
    case 'resume': { const [d, i] = savedPlace(); state.day = d; shown = null; shownProgress = 0; startRound(i); break; }
    case 'open': state.opened = true; render(); document.querySelector('.choice')?.focus?.({ preventScroll: true }); break;
    case 'hint': state.feedback = { good: false, hint: true, text: q.hint }; render(); say([clips.help, spoken[q.hint]], 150); break;
    case 'close': leave(() => { const { hint } = state.feedback; state.feedback = null; render(); if (hint) document.querySelector('.hint-link')?.focus?.({ preventScroll: true }); }); break;
    case 'continue': leave(() => {
      if (state.index < day().rounds.length - 1) startRound(state.index + 1);
      else { state.screen = 'finish'; state.feedback = null; store.set('g25-place', state.day === 0 ? '[1,0]' : ''); render(); }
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
help.addEventListener('click', event => {
  if (!tour) return;
  playSound('tap');
  if (event.target.closest?.('[data-tour="skip"]') || tour.index === tour.steps.length - 1) return endTour();
  tour.index++; showStep();
});
help.addEventListener('cancel', event => { event.preventDefault(); endTour(); });
help.addEventListener('close', () => focusBeforeHelp?.focus());
wordBox.addEventListener('click', event => {
  if (event.target.closest('button')) { playSound('tap'); closeBox(wordBox); return; }
  if (event.target !== wordBox) return;
  const r = wordBox.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeBox(wordBox);
});
wordBox.addEventListener('cancel', event => { event.preventDefault(); closeBox(wordBox); });
wordBox.addEventListener('close', () => focusBeforeHelp?.focus());
// Phones only let sound start from a tap, so wake the voice on the first one.
document.addEventListener?.('click', () => {
  if (speaker || typeof Audio === 'undefined') return;
  speaker = new Audio('data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==');
  speaker.play()?.catch(() => {});
}, { once: true, capture: true });
// A tap anywhere else, or Escape, puts a wallet or bank note away.
document.addEventListener?.('pointerdown', event => { if (!event.target.closest?.('.wallet')) closePlaces(); });
document.addEventListener?.('keydown', event => { if (event.key === 'Escape') closePlaces(); });
if (typeof window !== 'undefined') window.addEventListener('resize', () => placeTour());
render();
