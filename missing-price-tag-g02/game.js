// The missing price tag.  CurioTell G02, Unit 1, "Sort" format.
// This is the only file that changes from game to game. Content: build plan Excel, "Game Scripts" and "Game Variations", row 02.
//   skin     'box' or 'basket'. Games and rounds take turns
//   places   2 or 3. sign is an icon name, or short text such as ₹0
//   cards    3 to 8. in = which place is right (0, 1, 2). under = a price or a very short note
//   news     only if something changed since the last round: a full screen shows it. Leave it out and the round just starts
//   *word*   makes a word bold in why, hint and done
//   words    hard words in a question: meaning, two small examples that are not cards in this game, and a result
//   why      shown when the card goes to the wrong place.  hint = shown from the bulb
const GAME = {
  id: 'g02-missing-price-tag',
  title: 'The missing price tag',
  intro: 'You’re going to the park. What costs money?',
  icons: ['park', 'directions-bus'],
  words: {
    cost: { meaning: 'The money you pay to get something.', example: [['A pencil', '₹10'], ['A hug', '₹0']], result: 'The pencil costs money. The hug is free.' },
  },
  rounds: [
    {
      skin: 'box',
      ask: 'Does it cost money?',
      places: [{ name: 'Free', sign: '₹0' }, { name: 'Costs money', sign: '₹' }],
      cards: [
        { icon: 'directions-bus', name: 'Bus', under: '₹15', in: 1, why: 'The bus costs *₹15*.', hint: 'The park is free. Is the ride free too?' },
        { icon: 'park', name: 'Park', under: 'No ticket', in: 0, why: 'Anyone can walk in. You don’t need a *ticket*.', hint: 'Do you need a ticket to walk in?' },
        { icon: 'image', name: 'Poster', under: '₹20', in: 1, why: 'The poster costs *₹20*.', hint: 'Look for a price.' },
      ],
      done: 'The *bus* and the *poster* cost money. The *park* is free.',
    },
    {
      news: { icon: 'directions-bus', text: 'Today the school pays for the bus!' }, skin: 'basket',
      ask: 'Do you pay for it?',
      places: [{ name: 'Free for you', sign: '₹0' }, { name: 'You pay', sign: '₹' }],
      cards: [
        { icon: 'image', name: 'Poster', under: '₹20', in: 1, why: 'The school pays only for the *bus*.', hint: 'What does the school pay for today?' },
        { icon: 'directions-bus', name: 'Bus', under: 'School pays', in: 0, why: 'The *school* pays for the bus today.', hint: 'Who pays for the bus today?' },
        { icon: 'park', name: 'Park', under: 'No ticket', in: 0, why: 'Anyone can walk in. You don’t need a *ticket*.', hint: 'Do you need a ticket to walk in?' },
      ],
      done: 'The school pays *₹15* for the bus. You pay *₹20* for the poster.',
    },
  ],
  end: ['You did it!', 'Now you can spot what costs you money.'],
};
