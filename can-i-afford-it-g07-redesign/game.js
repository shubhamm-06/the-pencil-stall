// Can I afford it?  CurioTell G07.
// This file has only what belongs to this game. The screen, the messages and the motion are in template.js.
// Pictures: Google Noto Emoji (Apache 2.0). Wallet and button icons: Phosphor (MIT). See assets/icons/CREDITS.txt.
const art = {
  popcorn: 'assets/icons/popcorn.svg', ball: 'assets/icons/ball.svg', kite: 'assets/icons/kite.svg', apple: 'assets/icons/apple.svg',
  juice: 'assets/icons/juice.svg', comic: 'assets/icons/comic.svg', stickers: 'assets/icons/stickers.svg',
  bulb: 'assets/icons/bulb.svg', wallet: 'assets/icons/wallet.svg',
};
const places = [{ key: 'wallet', name: 'Wallet', note: 'Your wallet holds your money.' }];
const words = {
  afford: { meaning: 'You can afford something when you have enough money for it.', example: [['You have', '₹10'], ['Toy car', '₹8']], result: '₹10 is enough. You can afford it!' },
  separately: { meaning: 'One at a time, not all together.', example: [['Pen', '₹6'], ['Book', '₹8']], result: 'Look at ₹6. Then look at ₹8. Don’t add them.' },
};

// Each question: the money you have, two short lines, the items and their prices, and the answers.
// One item is shown as a plain card with ₹5 blocks in the help. Two or more items are shown as a bill.
//   story    money that comes in (+) or goes out (−) before the question. Put the same amount in the first line as [₹5].
//   pick     the child taps every item that fits, then Check
//   add      the bill gets a total to work out
//   marks    the numbers a hint points at, one after the other
const yes = 'Yes, I can', no = 'No, I can’t';
const questions = [
  { money: 20, lines: ['You want some popcorn.', 'Can you afford it?'], items: { popcorn: 15 }, options: [yes, no], answer: yes,
    hint: 'Each block is ₹5. Do you have enough?',
    right: ['Nice!', 'You have enough, with <b class="left">₹5</b> left over.'],
    wrong: '₹20 is more than ₹15. You have enough!' },
  { money: 20, lines: ['You want a ball instead.', 'Can you afford it?'], items: { ball: 20 }, options: [yes, no], answer: yes,
    hint: 'Both rows are the same. Is that enough?',
    right: ['Great job!', '₹20 is just enough. Nothing is left.'],
    wrong: 'You have exactly ₹20. That’s enough!' },
  { money: 20, lines: ['Now you want a kite.', 'How much more do you need?'], items: { kite: 25 }, options: ['₹5', '₹15'], answer: '₹5',
    hint: 'Each block is ₹5. How much is missing?',
    right: ['You got it!', '₹20 and <b class="left">₹5</b> more makes ₹25.'],
    wrong: '₹20 and ₹15 make ₹35. Too much!' },
  { money: 20, lines: ['Look at each price separately.', 'Which ones can you afford?'], items: { comic: 10, kite: 25, ball: 20 }, pick: true, answer: ['comic', 'ball'],
    hint: 'Is each price ₹20 or less?', marks: ['price-0', 'price-1', 'price-2'],
    right: ['Well done!', 'Each one costs ₹20 or less.'],
    wrong: '₹25 is more than you have.', more: 'You can afford one more thing.' },
  { money: 25, story: 5, lines: ['Grandpa gives you [₹5].', 'Can you afford the kite now?'], items: { kite: 25 }, options: [yes, no], answer: yes,
    hint: 'Now you have ₹25. Is that enough?',
    right: ['Hooray!', '₹25 is just enough for the kite.'],
    wrong: 'Now you have ₹25. That’s enough!' },
  { money: 15, story: -10, lines: ['You spend [₹10] on a ride.', 'What can you afford now?'], items: { apple: 10, juice: 20 }, options: ['apple', 'juice'], answer: 'apple',
    hint: 'You have ₹15. Is ₹10 too much? Is ₹20?', marks: ['price-0', 'price-1'],
    right: ['That’s right!', 'The apple costs ₹10, so ₹5 is left.'],
    wrong: '₹20 is more than you have.', wrongMarks: ['price-1'] },
  { money: 20, story: 5, lines: ['Grandma gives you [₹5].', 'Can you afford both together?'], items: { comic: 10, stickers: 10 }, add: true, options: [yes, no], answer: yes,
    hint: 'What do the two prices add up to?', marks: ['price-0', 'price-1'],
    right: ['Perfect!', '₹10 + ₹10 = ₹20. Just enough!'],
    wrong: 'The total is ₹20. You have enough!', wrongMarks: ['total'] },
];

let index = 0, order = [], picked = new Set(), justPicked = null, added = false;
const now = () => questions[index];
const items = () => Object.entries(now().items);
const title = name => name[0].toUpperCase() + name.slice(1);
function open(number) {
  index = number; picked = new Set(); justPicked = null; added = false;
  const { options = [] } = now();
  order = options.includes('apple') ? options : shuffle(options); // apple and juice stay in the order of the bill
  render();
}
// The two rows of blocks, for questions about one item.
const blocks = solved => items().length > 1 ? null : { have: now().money, cost: items()[0][1], costName: title(items()[0][0]), solved };

const game = {
  total: questions.length,
  done: () => index + (state.message?.kind === 'right' ? 1 : 0),
  opening: () => ({ pictures: ['popcorn', 'kite'], title: 'Can I afford it?', text: 'You have ₹20 to spend at the fair. What can you buy?', button: 'Start' }),
  finish: 'You can afford something when you have enough money for it.',
  tour: {
    '.chip.wallet': 'This is how much money you have.',
    '.bill:not(.pick)': 'Here are the prices.',
    '.bill.pick': 'Here are the prices. Tap everything you can afford.',
  },
  start: () => open(0),
  view() {
    const q = now(), list = items(), right = state.message?.kind === 'right';
    const [scene, ask] = q.lines;
    const lines = list.map(([name, price]) => ({ art: name, name: title(name), price, pay: 'cash', on: picked.has(name), just: justPicked === name, good: right }));
    return {
      key: index, itemsKey: index, money: [q.money],
      scene: scene.replace(/\[(.+)\]/, '<span class="amount">$1</span>'), ask,
      // The amount flies out of the first line into the wallet, or out of the wallet. Then the question appears.
      moves: q.story ? [q.story > 0 ? { from: '.amount', to: '.chip strong', amount: q.story, tone: 'up' } : { from: '.chip strong', to: '.amount', amount: -q.story, tone: 'down' }] : null,
      items: list.length === 1 ? card({ ...lines[0], pay: null }) : bill(lines, { pick: q.pick, total: q.add ? (added ? list.reduce((sum, [, price]) => sum + price, 0) : '?') : undefined }),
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
    if (extra) tell('wrong', 'Not quite', q.wrong, { marks: [`price-${Object.keys(q.items).indexOf(extra)}`] });
    else if (picked.size < q.answer.length) tell('wrong', 'Almost!', q.more);
    else tell('right', ...q.right);
  },
  next() {
    if (index < questions.length - 1) { open(index + 1); return; }
    state.screen = 'finish'; render();
  },
};
render();
