import type { GameFactory } from './types';
import { createPlaceholder } from './placeholder';
import { createJigsaw } from './jigsaw/jigsaw';
import { createHiddenWord } from './adventure/hidden-word';
import { createPipes } from './adventure/pipes';
import { createRiddleLock } from './adventure/riddle-lock';
import { createLiar } from './adventure/liar';
import { createChestLock } from './adventure/chest-lock';

export const registry: Record<string, GameFactory> = {
  placeholder: createPlaceholder,
  jigsaw: createJigsaw,
  'hidden-word': createHiddenWord,
  pipes: createPipes,
  'riddle-lock': createRiddleLock,
  liar: createLiar,
  'chest-lock': createChestLock,
};
