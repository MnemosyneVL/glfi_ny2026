export type EntryId =
  | 'A1' | 'A2' | 'A3' | 'A4' | 'A5'
  | 'D11' | 'D12' | 'D13' | 'D14' | 'D15' | 'D16' | 'D17'
  | 'D18' | 'D19' | 'D20' | 'D21' | 'D22' | 'D23' | 'D24';

export interface Hint {
  text: string;
  easyMode?: boolean; // only meaningful on hint 2
}

export interface Motif {
  id: string;
  name: string;
  emoji: string;
}

export interface Entry {
  id: EntryId;
  kind: 'chapter' | 'day';
  number: number;
  date: string;
  title: string;
  hostIntro: string[];
  gameType: string;
  gameConfig: unknown;
  hints: [Hint, Hint, Hint];
  revealText: string[];
  bonus?: { description: string };
  motif?: Motif;
  code?: string;
  boxSize?: 'S' | 'M' | 'L' | 'XL';
  slipLine?: string;
}

export type SfxName =
  | 'tap' | 'good' | 'bad' | 'hint' | 'snap' | 'solve' | 'tick' | 'drumroll' | 'slam';

export interface Sfx {
  play(name: SfxName): void;
}

export interface GameContext {
  root: HTMLElement;
  config: unknown;
  easyMode: boolean;
  sfx: Sfx;
  reducedMotion: boolean;
  complete(result?: { bonus?: boolean }): void;
}

export interface GameInstance {
  setEasyMode?(on: boolean): void;
  finishNow?(): void;
  destroy(): void;
}

export type GameFactory = (ctx: GameContext) => GameInstance;
