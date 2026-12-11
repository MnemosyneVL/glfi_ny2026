// Personal details. Fill these in before the calendar goes live.
export const personal = {
  herName: 'Player One', // TODO(personal): her name, as Pip should say it
  myName: 'your favourite person', // TODO(personal): your name, used in the bonus-bag line
  closingMessage: [
    // TODO(personal): the closing message shown at the end of the results ceremony
    'TODO(personal): closing message, line 1',
    '...',
  ],
};

export interface QuizQuestion {
  question: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3; // index into options
  comment?: string; // Pip's line after the right answer
}

// Day 13 "How Well Do You Know Us?": eight questions about the two of you.
// {me} is myName, {name} is herName. The game shuffles the options for display.
export const quiz13: QuizQuestion[] = [
  // TODO(personal): question 1
  { question: 'Where did we first meet?', options: ["At a friend's party", 'In a queue for coffee', 'At work', 'On a train'], answer: 0 },
  // TODO(personal): question 2
  { question: 'What did we eat on our first date?', options: ['Pizza', 'Sushi', 'Ice cream only', 'Nothing, we forgot'], answer: 0 },
  // TODO(personal): question 3
  { question: 'Who said "I love you" first?', options: ['{me}', '{name}', 'Both at once', 'Pip'], answer: 0 },
  // TODO(personal): question 4
  { question: "What is {me}'s most-used excuse for being late?", options: ['"Five more minutes"', '"Traffic"', '"The cat"', '"I was early in spirit"'], answer: 0 },
  // TODO(personal): question 5
  { question: 'Which film have we watched together the most?', options: ['The one we always pick', 'The one {name} always picks', 'The one {me} always picks', 'We never finish films'], answer: 0 },
  // TODO(personal): question 6
  { question: 'Where was our first trip together?', options: ['The seaside', 'The mountains', 'A city break', 'The supermarket'], answer: 0 },
  // TODO(personal): question 7
  { question: 'What does {me} always order?', options: ['The same thing as last time', 'Whatever {name} orders', 'The spiciest thing', 'Dessert first'], answer: 0 },
  // TODO(personal): question 8
  { question: 'What is our song?', options: ['The one from the car', 'The one from the party', 'We have three', "We're still arguing about it"], answer: 0 },
];

export interface Moment {
  title: string;
  when: string;
  note: string; // a line from {me}
}

// Day 24 "This Is Us": six moments, in true chronological order (the game shuffles them).
export const timeline24: Moment[] = [
  // TODO(personal): moment 1
  { title: 'The day we met', when: 'Spring, year one', note: 'I knew within about four minutes.' },
  // TODO(personal): moment 2
  { title: 'Our first date', when: 'A week later', note: 'I changed my shirt three times.' },
  // TODO(personal): moment 3
  { title: 'Our first trip', when: 'That summer', note: 'We got lost and it was the best part.' },
  // TODO(personal): moment 4
  { title: 'The great kitchen disaster', when: 'The first winter', note: 'We do not speak of the lasagne.' },
  // TODO(personal): moment 5
  { title: 'The best surprise', when: 'Last year', note: "Your face. I'd do it again every day." },
  // TODO(personal): moment 6
  { title: 'This Christmas', when: 'Right now', note: 'And you solved a whole advent calendar.' },
];

// Day 24: the note that appears when the timeline has become a heart. {me} is myName.
export const day24Note: string[] = [
  'TODO(personal): a few lines for the very end.',
  'Thank you for playing along with a penguin for two weeks.',
  'Merry Christmas. — {me}',
];
