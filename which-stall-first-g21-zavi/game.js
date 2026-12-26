// Which stall first?  CurioTell G21, Unit 6, "Choose" format.
// This file has only what belongs to this game. The screen, the messages and the motion are in template.js.
// Cases A and B are from the build plan (Game Variations). C and D were blank there and are written in the same style.
// Pictures: Google Noto Emoji (Apache 2.0). Money and button icons: Phosphor (MIT). See assets/icons/CREDITS.txt.
const art = {
  wallet: 'assets/icons/wallet.svg', bank: 'assets/icons/bank.svg', card: 'assets/icons/card.svg', bulb: 'assets/icons/bulb.svg',
  snack: 'assets/icons/snack.svg', game: 'assets/icons/game.svg', juice: 'assets/icons/juice.svg', ride: 'assets/icons/wheel.svg', comic: 'assets/icons/comic.svg', show: 'assets/icons/ticket.svg',
};
const places = [
  { key: 'wallet', name: 'Wallet', note: 'Your wallet holds your cash.' },
  { key: 'bank', name: 'Bank', note: 'The bank keeps this money for you. Your card uses it.' },
];
const words = {
  cash: { meaning: 'Money you can hold, like notes and coins.', holds: 'wallet', result: 'Your cash is in your wallet.' },
  card: { meaning: 'A card pays with the money in your bank.', holds: 'bank', result: 'Your card uses this bank money.' },
};

// To add a case, copy one and change the amounts. The game works out every balance, shortfall and answer by itself.
//   start    [wallet, bank]
//   first    the first stall takes cash or a card
//   second   the second stall takes only 'cash' or only 'card'
//   was      how the second stall could be paid before its sign changed
//   why      one more question at the end. It gets the way the child paid at the first stall.
const cases = [
  // day      the words on the "new day" screen
  { id: 'A', day: 'A snack and a game', start: [40, 40], first: ['snack', 30], second: ['game', 25, 'cash'], scene: 'You want a snack and a game.',
    right: ['Great planning!', 'You used your card first, so you had cash for the game.'] },
  { id: 'B', day: 'Same stalls, new sign!', start: [40, 40], first: ['snack', 30], second: ['game', 25, 'card'], was: 'cash', scene: 'New day, same stalls, new sign!',
    right: ['Smart move!', 'You used cash first, so you had bank money for the game.'],
    why: () => ({ scene: 'This time you used cash first.', ask: 'What changed?', options: ['The game takes only cards', 'The snack costs less'], rows: true,
      hint: { text: 'Look at the game. What is new?', marks: ['pay-1'] },
      right: ['Exactly!', 'One sign changed, so your plan changed too.'],
      wrong: ['The snack still costs ₹30. Look at the game.', { marks: ['price-0'] }] }) },
  { id: 'C', day: 'Juice and a ride', start: [60, 35], first: ['juice', 20], second: ['ride', 50, 'cash'], scene: 'Today you want juice and a ride.',
    right: ['Well planned!', 'You used your card first, so you had cash for the ride.'] },
  { id: 'D', day: 'Last day! A comic and a show', start: [50, 40], first: ['comic', 30], second: ['show', 20, 'cash'], scene: 'Last day! A comic and a show.',
    right: ['Nice work!', 'You paid for both the comic and the show.'],
    why: paid => ({ scene: `You paid for the comic ${paid === 'cash' ? 'in cash' : 'by card'}.`, ask: `Would ${paid === 'cash' ? 'your card' : 'cash'} work too?`, options: ['Yes', 'No'],
      hint: { text: 'You started with ₹50 cash and ₹40 in the bank.' },
      right: ['That’s right!', 'Both ways leave enough cash for the show.'],
      wrong: [paid === 'cash' ? 'Your bank has ₹40. The comic costs ₹30.' : '₹30 and ₹20 make ₹50. Did you have that much cash?'] }) },
];

// Steps in a case: 0 how to pay, 1 can you pay at the next stall, 2 what is left, 3 one more question.
let index = 0, step = 0, way = null, order = [];
const now = () => cases[index];
const title = name => name[0].toUpperCase() + name.slice(1);
const side = paid => paid === 'cash' ? 0 : 1;
const spend = (pair, paid, price) => pair.map((amount, i) => i === side(paid) ? amount - price : amount);
const afterFirst = () => way ? spend(now().start, way, now().first[1]) : now().start;
const afterBoth = () => spend(afterFirst(), now().second[2], now().second[1]);
const steps = cases.flatMap((c, i) => [0, 1, 2, ...(c.why ? [3] : [])].map(n => `${i}.${n}`));

// Three endings to choose from: the right one, one that forgets this payment and one that forgets the first payment.
function endings() {
  const { start, first, second } = now();
  return [
    { pair: afterBoth() },
    { pair: afterFirst(), wrong: `That’s what you had before you paid ₹${second[1]}.` },
    { pair: spend(start, second[2], second[1]), wrong: `Don’t forget the ₹${first[1]} you paid for the ${first[0]}.` },
  ];
}
function goTo(next) {
  step = next;
  order = step === 2 ? shuffle(endings()) : step === 3 ? shuffle(now().why(way).options) : [];
  render();
}
function openCase(number) { index = number; way = null; shownMoney = null; store.set('g21-case', String(number)); goTo(0); }
// Every round is a new day at the fair, so it starts with its own screen.
function newDay(number) {
  const { day, first, second } = cases[number];
  chapter({ part: number + 1, parts: cases.length, title: `Day ${number + 1}`, text: day, pictures: [first[0], second[0]], look: number % 4 }, () => openCase(number));
}
const savedCase = () => { const number = Number(store.get('g21-case')); return cases[number] ? number : 0; };

const game = {
  total: steps.length,
  done: () => steps.indexOf(`${index}.${step}`) + (state.message?.kind === 'right' ? 1 : 0),
  opening: () => savedCase()
    ? { pictures: ['snack', 'game'], title: 'Which stall first?', text: 'Welcome back! The stalls are still open.', button: 'Continue', again: 'Start again' }
    : { pictures: ['snack', 'game'], title: 'Which stall first?', text: 'You have cash in your wallet and money in the bank. Can you pay at both stalls?', button: 'Start' },
  finish: 'You checked the next stall before you paid. That’s good planning!',
  tour: {
    '.chip.wallet': 'This is your cash.',
    '.card': 'This is what you are paying for.',
    '.bill:not(.pick)': 'This is what you want to buy, and how you can pay for it.',
  },
  start: again => newDay(again ? 0 : savedCase()),
  view() {
    const c = now(), [first, price1] = c.first, [second, price2, rule] = c.second, place = places[side(rule)], paid = step === 2 && state.message?.kind === 'right';
    const base = { key: `${index}.${step}`, money: step === 3 || paid ? afterBoth() : afterFirst() };
    // The bill shows both stalls while the child plans. When only the payment matters, one plain card is enough.
    const both = () => ({ itemsKey: `${index}.bill.${step === 3}`, items: bill([
      { art: first, name: title(first), price: price1, pay: 'either', paid: step ? way : null, justPaid: step === 1, here: step === 0 },
      { art: second, name: title(second), price: price2, pay: rule, was: step < 3 ? c.was : null, paid: step === 3 ? rule : null, here: step === 1, next: step === 1 },
    ]) });
    if (step === 0) return { ...base, ...both(), scene: c.scene, ask: `How will you pay for the ${first}?`,
      answers: choices([{ value: 'cash', label: 'Cash', art: 'wallet' }, { value: 'card', label: 'Card', art: 'card' }]),
      hint: { text: `Look ahead! How will you pay for the ${second}?`, marks: ['pay-1'] } };
    if (step === 1) return { ...base, ...both(), scene: `The ${second} takes only ${rule === 'cash' ? 'cash' : 'cards'}.`, ask: `Can you pay ₹${price2}?`,
      // The first payment travels to the bill, then the next question appears.
      moves: [{ from: `.chip.${places[side(way)].key} strong`, to: '.row .price', amount: price1, tone: 'down' }], movesFirst: true,
      answers: choices([{ value: 'yes', label: 'Yes, I can' }, { value: 'no', label: 'No, I can’t' }]),
      hint: { text: rule === 'cash' ? 'Cash is in your wallet. Is it enough?' : 'Cards use bank money. Is it enough?', look: place.key, blocks: compareSecond() } };
    if (step === 2) return { ...base, itemsKey: `${index}.card`, items: card({ art: second, name: title(second), price: price2, pay: rule, paid }),
      scene: `You pay ₹${price2} ${rule === 'cash' ? 'in cash' : 'by card'}.`, ask: 'What will you have left?',
      answers: choices(order.map(({ pair }, i) => ({ value: i, label: amounts(pair) })), { rows: true, className: 'both' }),
      hint: { text: `₹${price2} comes out of your ${place.key}. Your ${places[1 - side(rule)].key} stays the same.`, look: place.key } };
    const { scene, ask, rows, hint } = c.why(way);
    return { ...base, ...both(), scene, ask, hint, answers: choices(order.map(value => ({ value, label: value })), { rows }) };
  },
  tap(value) {
    const c = now(), [first] = c.first, [, price, rule] = c.second, place = places[side(rule)], have = afterFirst()[side(rule)];
    // Any way to pay is allowed. The child sees what it does at the next stall before anything is explained.
    if (step === 0) { playSound('tap'); way = value; state.tapped = null; goTo(1); return; }
    if (step === 1) {
      const enough = have >= price, more = `ou need ₹${price - have} more`, retry = `Try paying for the ${first} another way.`;
      if (enough && value === 'yes') { playSound('tap'); state.tapped = null; goTo(2); }
      else if (enough) tell('wrong', 'Not quite', `Your ${place.key} has ₹${have}. Is that less than ₹${price}?`, { look: place.key, blocks: compareSecond() });
      else if (value === 'no') tell('spotted', `Right! Y${more}`, retry, { look: place.key, blocks: compareSecond() });
      else tell('wrong', place.key === 'wallet' ? 'Not enough cash' : 'Not enough in the bank', retry, { look: place.key, blocks: compareSecond(), button: 'Go back', action: 'back' });
      return;
    }
    if (step === 2) {
      const { wrong } = order[value];
      if (wrong) tell('wrong', 'Not quite', wrong);
      else tell('right', ...c.right, { moves: [{ from: `.chip.${place.key} strong`, to: '.card .price', amount: price, tone: 'down' }] });
      return;
    }
    const { options, right, wrong } = c.why(way);
    if (value === options[0]) tell('right', ...right); else tell('wrong', 'Not quite', ...wrong);
  },
  next() {
    if (step === 2 && now().why) chapter({ title: 'One more question!' }, () => goTo(3));
    else if (index < cases.length - 1) newDay(index + 1);
    else { store.set('g21-case', '0'); state.screen = 'finish'; render(); }
  },
  // Back to the first stall with the money put back, so the child can choose again.
  back() { way = null; shownMoney = now().start; goTo(0); },
};
// The money you can use at the second stall, next to its price.
function compareSecond() {
  const [second, price, rule] = now().second, place = side(rule);
  return { have: afterFirst()[place], haveName: places[place].name, cost: price, costName: title(second) };
}
render();
