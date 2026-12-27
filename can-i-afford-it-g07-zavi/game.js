// Can I afford it?  CurioTell G07.
// This file has only what belongs to this game. The screen, the messages and the motion are in template.js.
// Pictures: Google Noto Emoji (Apache 2.0). Wallet and button icons: Phosphor (MIT). See assets/icons/CREDITS.txt.
const art = {
  popcorn: 'assets/icons/popcorn.svg', ball: 'assets/icons/ball.svg', kite: 'assets/icons/kite.svg', apple: 'assets/icons/apple.svg',
  juice: 'assets/icons/juice.svg', comic: 'assets/icons/comic.svg', stickers: 'assets/icons/stickers.svg', ride: 'assets/icons/wheel.svg',
  bulb: 'assets/icons/bulb.svg', wallet: 'assets/icons/wallet.svg',
};
const places = [{ key: 'wallet', name: 'Wallet', note: 'This is your money.' }];
const words = {
  afford: { meaning: 'To have enough money for it.', example: [['You have', '₹10'], ['Toy car', '₹8']], result: 'You can afford it!' },
};

// Few words: the wallet and the prices are on the screen, so the question is one short line.
// What happens to the money is told on the screen before it, and then seen in the wallet.
//   day      starts a new day: { text, pictures }
//   banner   a quick banner before the question
//   story    money that comes in (+) or goes out (−) before the question
//   pick     the child taps every item that fits, then Check
//   add      the bill gets a total to work out
//   marks    the numbers a message points at, one after the other
const yes = 'Yes', no = 'No';
const questions = [
  { day: { text: 'You have ₹20', pictures: ['popcorn', 'ball'] },
    money: 20, ask: 'Can you afford the popcorn?', items: { popcorn: 15 }, options: [yes, no], answer: yes,
    hint: 'Is ₹20 enough for ₹15?', right: ['Nice!', '<b class="left">₹5</b> left over.'], wrong: 'Which is more, ₹20 or ₹15?' },
  { money: 20, ask: 'Can you afford the ball?', items: { ball: 20 }, options: [yes, no], answer: yes,
    hint: 'Is ₹20 enough for ₹20?', right: ['Great job!', 'It’s just enough.'], wrong: 'Do you need more than ₹20?' },
  { money: 20, ask: 'How much more do you need?', items: { kite: 25 }, options: ['₹5', '₹15'], answer: '₹5',
    hint: 'Count up from ₹20 to ₹25.', right: ['You got it!', '₹20 + <b class="left">₹5</b> = ₹25'], wrong: 'What turns ₹20 into ₹25?' },
  { day: { text: 'More to see!', pictures: ['comic', 'kite'] },
    money: 20, ask: 'Tap each one you can afford.', items: { comic: 10, kite: 25, ball: 20 }, pick: true, answer: ['comic', 'ball'],
    hint: 'Check one price at a time.', marks: ['price-0', 'price-1', 'price-2'],
    right: ['Well done!', 'Each one is ₹20 or less.'], wrong: 'Is each one ₹20 or less?', more: 'You can afford one more.' },
  { banner: 'You get ₹5!', money: 25, story: 5, ask: 'Can you afford the kite now?', items: { kite: 25 }, options: [yes, no], answer: yes,
    hint: 'Is ₹25 enough for ₹25?', right: ['Hooray!', 'Now it’s just enough.'], wrong: 'Look at your wallet again.' },
  { day: { text: 'A ride for ₹10!', pictures: ['ride', 'juice'] },
    money: 15, story: -10, ask: 'What can you afford now?', items: { apple: 10, juice: 20 }, options: ['apple', 'juice'], answer: 'apple',
    hint: 'Which price fits in ₹15?', marks: ['price-0', 'price-1'], right: ['That’s right!', '<b class="left">₹5</b> left over.'], wrong: 'Is ₹20 more than ₹15?', wrongMarks: ['price-1'] },
  { banner: 'You get ₹5!', money: 20, story: 5, ask: 'Can you afford both?', items: { comic: 10, stickers: 10 }, add: true, options: [yes, no], answer: yes,
    hint: 'Add the two prices.', marks: ['price-0', 'price-1'], right: ['Perfect!', '₹10 + ₹10 = ₹20'], wrong: 'Is the total more than ₹20?', wrongMarks: ['total'] },
];

let index = 0, order = [], picked = new Set(), justPicked = null, added = false;
const now = () => questions[index], days = questions.filter(q => q.day);
const items = () => Object.entries(now().items);
const title = name => name[0].toUpperCase() + name.slice(1);
function open(number) {
  index = number; picked = new Set(); justPicked = null; added = false;
  order = now().options ?? []; // Yes and No, and the order of the bill, always stay the same
  render();
}
// Tells what is new, then opens the question.
function goTo(number) {
  const { day, banner } = questions[number], part = days.indexOf(questions[number]);
  if (day) chapter({ part: part + 1, parts: days.length, title: `Day ${part + 1}`, ...day, look: part }, () => open(number));
  else if (banner) chapter({ title: banner }, () => open(number));
  else open(number);
}
// The two rows of blocks, for questions about one item.
const blocks = solved => items().length > 1 ? null : { have: now().money, cost: items()[0][1], costName: title(items()[0][0]), solved };

const game = {
  total: questions.length,
  done: () => index + (state.message?.kind === 'right' ? 1 : 0),
  opening: () => ({ pictures: ['popcorn', 'kite'], title: 'Can I afford it?', text: 'You have ₹20. What can you buy?', button: 'Start' }),
  finish: 'You know when you have enough money.',
  tour: { '.chip.wallet': 'This is your money.', '.card': 'This is the price.', '.bill:not(.pick)': 'These are the prices.', '.bill.pick': 'Tap what you can afford.' },
  start: () => goTo(0),
  view() {
    const q = now(), list = items(), right = state.message?.kind === 'right';
    const lines = list.map(([name, price]) => ({ art: name, name: title(name), price, on: picked.has(name), just: justPicked === name, good: right }));
    return {
      key: index, itemsKey: index, money: [q.money], scene: '', ask: q.ask,
      // The amount flies into the wallet, or out of it. Then the question appears.
      moves: q.story ? [q.story > 0 ? { from: '.middle', to: '.chip strong', amount: q.story, tone: 'up' } : { from: '.chip strong', to: '.middle', amount: -q.story, tone: 'down' }] : null,
      movesFirst: true,
      items: list.length === 1 ? card(lines[0]) : bill(lines, { pick: q.pick, total: q.add ? (added ? list.reduce((sum, [, price]) => sum + price, 0) : '?') : undefined }),
      answers: q.pick ? checkButton(picked.size) : choices(order.map(value => ({ value, label: title(value), art: art[value] && value }))),
      hint: { text: q.hint, blocks: blocks(), marks: q.marks },
    };
  },
  tap(value) {
    const q = now(), good = value === q.answer;
    if (q.add) added = true;
    if (good) tell('right', ...q.right, { blocks: blocks(true), marks: q.add ? ['total'] : null });
    else tell('wrong', 'Not quite', q.wrong, { blocks: blocks(), marks: q.wrongMarks });
  },
  pick(name) {
    const key = name.toLowerCase();
    justPicked = picked.has(key) ? null : key;
    picked.has(key) ? picked.delete(key) : picked.add(key);
  },
  check() {
    const q = now(), extra = [...picked].find(name => !q.answer.includes(name));
    if (extra) tell('wrong', 'Not quite', q.wrong, { marks: Object.keys(q.items).flatMap((name, i) => picked.has(name) ? [`price-${i}`] : []) });
    else if (picked.size < q.answer.length) tell('wrong', 'Almost!', q.more);
    else tell('right', ...q.right);
  },
  next() {
    if (index < questions.length - 1) { goTo(index + 1); return; }
    state.screen = 'finish'; render();
  },
};
render();
