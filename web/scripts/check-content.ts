// Content validator (engine spec 9). Run: npm run check
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { entries } from '../src/content/entries';
import { motifSprites } from '../src/art/motifs';
import { registry } from '../src/games/registry';
import { stopSprites } from '../src/art/stops';
import { hiddenWord, normaliseAnswer } from '../src/games/adventure/logic';
import { quiz13, timeline25, day25Note } from '../src/content/personal';
import { NUMBER_WORDS } from '../src/games/cipher/logic';

const errors: string[] = [];
const fail = (m: string) => errors.push(m);

// engine spec 11: A1–A5, then D11–D25
const ORDER = ['A1', 'A2', 'A3', 'A4', 'A5', ...Array.from({ length: 15 }, (_, i) => `D${11 + i}`)];

if (entries.length !== ORDER.length) fail(`expected ${ORDER.length} entries, found ${entries.length}`);
entries.forEach((e, i) => {
  if (e.id !== ORDER[i]) fail(`entry ${i} should be ${ORDER[i]}, found ${e.id}`);
});

const ids = new Set<string>();
for (const e of entries) {
  if (ids.has(e.id)) fail(`duplicate id ${e.id}`);
  ids.add(e.id);
}

const boxEntries = entries.filter((e) => e.kind === 'day' || e.id === 'A5');
const codes = new Map<string, string>();
const motifs = new Map<string, string>();
const sizes: Record<string, number> = { S: 0, M: 0, L: 0, XL: 0 };
for (const e of boxEntries) {
  if (!e.code) fail(`${e.id}: missing code`);
  else {
    if (!/^[A-Z]{5,7}$/.test(e.code)) fail(`${e.id}: code "${e.code}" must be 5 to 7 letters A–Z`);
    if (codes.has(e.code)) fail(`${e.id}: code ${e.code} duplicates ${codes.get(e.code)}`);
    codes.set(e.code, e.id);
  }
  if (!e.motif) fail(`${e.id}: missing motif`);
  else {
    if (motifs.has(e.motif.id)) fail(`${e.id}: motif ${e.motif.id} duplicates ${motifs.get(e.motif.id)}`);
    motifs.set(e.motif.id, e.id);
  }
  if (!e.boxSize) fail(`${e.id}: missing box size`);
  else sizes[e.boxSize]++;
  if (!e.slipLine || !e.slipLine.trim()) fail(`${e.id}: missing slip line`);
}
for (const e of entries) {
  if (!boxEntries.includes(e) && e.code) fail(`${e.id}: only A5 and days carry a code`);
  if (!Array.isArray(e.hints) || e.hints.length < 3) fail(`${e.id}: needs three hints`);
  else e.hints.forEach((h, i) => { if (!h || !h.text || !h.text.trim()) fail(`${e.id}: hint ${i + 1} is empty`); });
  if (!e.hostIntro?.length || e.hostIntro.some((t) => !t.trim())) fail(`${e.id}: empty hostIntro`);
  if (e.hostIntro?.length > 3) fail(`${e.id}: hostIntro has more than 3 lines`);
  if (!e.revealText?.length || e.revealText.some((t) => !t.trim())) fail(`${e.id}: empty revealText`);
  if (!registry[e.gameType]) fail(`${e.id}: gameType "${e.gameType}" is not in the registry`);
  if (e.motif && !motifSprites[e.motif.id]) fail(`${e.id}: motif "${e.motif.id}" has no icon in art/motifs.ts`);
  const expectedDate = e.kind === 'chapter' ? '2026-12-10' : `2026-12-${e.number}`;
  if (e.date !== expectedDate) fail(`${e.id}: date ${e.date}, expected ${expectedDate}`);
}
// The treasure hunt (adventure spec 7): stops, and the clues must agree across chapters.
for (const e of entries.filter((x) => x.kind === 'chapter')) {
  if (!e.stop?.name) fail(`${e.id}: missing treasure-trail stop`);
  else if (!stopSprites[e.stop.icon]) fail(`${e.id}: stop icon "${e.stop.icon}" has no sprite in art/stops.ts`);
}
{
  const cfg = (id: string) => entries.find((e) => e.id === id)?.gameConfig as Record<string, unknown> | undefined;
  const a1 = cfg('A1') as { lines?: string[]; answer?: string } | undefined;
  const a3 = cfg('A3') as { riddles?: { answer: number }[] } | undefined;
  const a4 = cfg('A4') as { answer?: string } | undefined;
  const a5 = cfg('A5') as { number?: string; word?: string } | undefined;
  if (a1?.lines && normaliseAnswer(hiddenWord(a1.lines)) !== normaliseAnswer(a1.answer ?? '')) {
    fail(`A1: the bracketed letters spell ${hiddenWord(a1.lines)}, not ${a1.answer}`);
  }
  const combo = a3?.riddles?.map((r) => r.answer).join('');
  if (a5 && combo !== undefined && a5.number !== combo) fail(`A5: number ${a5.number} differs from A3's combination ${combo}`);
  if (a5 && a4?.answer && normaliseAnswer(a5.word ?? '') !== normaliseAnswer(a4.answer)) fail(`A5: word ${a5.word} differs from A4's answer ${a4.answer}`);
}

// Day 13 quiz (days12-15 spec): 8 questions, 4 non-empty options, answer in range.
if (quiz13.length !== 8) fail(`quiz13: expected 8 questions, found ${quiz13.length}`);
quiz13.forEach((q, i) => {
  if (!q.question?.trim()) fail(`quiz13[${i + 1}]: empty question`);
  if (q.options?.length !== 4 || q.options.some((o) => !o?.trim())) fail(`quiz13[${i + 1}]: needs 4 non-empty options`);
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) fail(`quiz13[${i + 1}]: answer must be 0 to 3`);
});

// Day 17 cipher: line 1 must name line 2's setting (SEVEN for 7).
{
  const c = entries.find((e) => e.id === 'D17')?.gameConfig as { lines?: { text: string; shift: number }[] } | undefined;
  if (c?.lines && c.lines.length >= 2) {
    const word = NUMBER_WORDS[c.lines[1].shift];
    if (!c.lines[0].text.split(/\s+/).includes(word)) fail(`D17: line 1 must contain ${word} (line 2's shift is ${c.lines[1].shift})`);
  }
}

// Day 25 timeline: six moments with title, when and note; a closing note.
if (timeline25.length !== 6) fail(`timeline25: expected 6 moments, found ${timeline25.length}`);
timeline25.forEach((m, i) => {
  if (!m.title?.trim() || !m.when?.trim() || !m.note?.trim()) fail(`timeline25[${i + 1}]: title, when and note must all be filled in`);
});
if (!day25Note.length || day25Note.every((l) => !l.trim())) fail('day25Note is empty');

for (let i = 1; i < entries.length; i++) {
  if (entries[i].date < entries[i - 1].date) fail(`dates out of sequence at ${entries[i].id}`);
}
const want = { S: 5, M: 7, L: 3, XL: 1 }; // engine spec 11: 16 boxes
for (const k of Object.keys(want) as (keyof typeof want)[]) {
  if (sizes[k] !== want[k]) fail(`box sizes: expected ${want[k]} × ${k}, found ${sizes[k]}`);
}

// Warnings: TODO(content) / TODO(personal) markers in the content folder.
const contentDir = fileURLToPath(new URL('../src/content/', import.meta.url));
const todos: string[] = [];
const walk = (dir: string) => {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith('.ts') && f.name !== 'stub.ts') {
      readFileSync(p, 'utf8').split('\n').forEach((l, n) => {
        if (/TODO\((content|personal)\)/.test(l)) todos.push(`${p.slice(contentDir.length)}:${n + 1}`);
      });
    }
  }
};
walk(contentDir);
// Stub entries are generated by stub.ts, so count their TODO texts from the data too.
const stubTodos = entries.reduce(
  (n, e) => n + [...e.hostIntro, ...e.hints.map((h) => h.text), ...e.revealText, e.bonus?.description ?? ''].filter((t) => t.includes('TODO(content)')).length,
  0,
);

if (todos.length || stubTodos) {
  console.warn(`warning: ${todos.length} TODO markers in content files, ${stubTodos} TODO(content) texts in entries`);
  for (const t of todos) console.warn(`  ${t}`);
}

if (errors.length) {
  console.error(`\ncontent check FAILED (${errors.length}):`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
if (boxEntries.length !== 16) fail(`expected 16 boxes, found ${boxEntries.length}`);
if (errors.length) {
  console.error(`\ncontent check FAILED (${errors.length}):`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(`content check passed: ${entries.length} entries, ${boxEntries.length} boxes, sizes ${JSON.stringify(sizes)}`);
