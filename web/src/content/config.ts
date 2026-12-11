// All scoring numbers and switches. See design/web-engine-spec.md, section 2.3.
export const config = {
  points: { day: 100, chapter: 60 },
  hintCost: [10, 10, 20] as [number, number, number], // nudge, strong, tell (cumulative)
  wrongBoxCost: 50,
  wrongBoxCap: 3,
  solvedFloor: 10,
  bonusPoints: 10,
  rank: { S: 0.85, A: 0.65 }, // share of the base maximum; otherwise B
  bags: { B: 1, A: 2, S: 3 },
  gmPin: '2412',
  rescueCode: 'MAYDAY', // engine spec 12.3: skips a broken puzzle, no points lost
  strictDates: false,
};
