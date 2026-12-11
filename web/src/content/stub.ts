import type { Entry, EntryId, Motif } from '../games/types';

// Builds a placeholder entry for Phase 2. Every text is marked TODO(content).
export function stubEntry(e: {
  id: EntryId;
  kind: 'chapter' | 'day';
  number: number;
  title: string;
  motif: Motif;
  code?: string;
  boxSize?: Entry['boxSize'];
  slipLine?: string;
  bonus?: string;
  answer?: string;
}): Entry {
  const date = e.kind === 'chapter' ? '2026-12-10' : `2026-12-${e.number}`;
  const tell = e.code
    ? `TODO(content): just tell me. Open the box with the ${e.motif.name.toLowerCase()} on it.`
    : `TODO(content): just tell me. The answer is ${e.answer ?? '…'}.`;
  return {
    id: e.id,
    kind: e.kind,
    number: e.number,
    date,
    title: e.title,
    hostIntro: [`TODO(content): Pip introduces "${e.title}".`],
    gameType: 'placeholder',
    gameConfig: { title: e.title, hasBonus: !!e.bonus },
    hints: [
      { text: 'TODO(content): nudge.' },
      { text: 'TODO(content): strong hint.', easyMode: true },
      { text: tell },
    ],
    revealText: e.code
      ? [`TODO(content): reveal. It's the ${e.motif.name.toLowerCase()}!`]
      : ['TODO(content): reveal. Two candy tokens recovered!'],
    ...(e.bonus ? { bonus: { description: e.bonus } } : {}),
    ...(e.code ? { motif: e.motif, code: e.code, boxSize: e.boxSize, slipLine: e.slipLine } : { motif: e.motif }),
  };
}
