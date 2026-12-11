import type { GameFactory } from './types';
import { createPlaceholder } from './placeholder';
import { createJigsaw } from './jigsaw/jigsaw';
import { createHiddenWord } from './adventure/hidden-word';
import { createPipes } from './adventure/pipes';
import { createRiddleLock } from './adventure/riddle-lock';
import { createLiar } from './adventure/liar';
import { createChestLock } from './adventure/chest-lock';
import { createDetective } from './detective/detective';
import { createQuiz } from './quiz/quiz';
import { createCatch } from './catch/catch';
import { createMemory } from './memory/memory';

export const registry: Record<string, GameFactory> = {
  placeholder: createPlaceholder,
  jigsaw: createJigsaw,
  'hidden-word': createHiddenWord,
  pipes: createPipes,
  'riddle-lock': createRiddleLock,
  liar: createLiar,
  'chest-lock': createChestLock,
  detective: createDetective,
  quiz: createQuiz,
  catch: createCatch,
  memory: createMemory,
};
