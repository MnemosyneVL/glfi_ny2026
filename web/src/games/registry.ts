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
import { createStory } from './story/story';
import { createCipher } from './cipher/cipher';
import { createSpot } from './spot/spot';
import { createSimon } from './simon/simon';
import { createLogic } from './logic/logic-game';
import { createEmojiQuiz } from './emojiquiz/emojiquiz';
import { createSlide } from './slide/slide';
import { createSleigh } from './sleigh/sleigh';
import { createTimeline } from './timeline/timeline';
import { createDots } from './dots/dots';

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
  story: createStory,
  cipher: createCipher,
  spot: createSpot,
  simon: createSimon,
  logic: createLogic,
  'emoji-quiz': createEmojiQuiz,
  slide: createSlide,
  sleigh: createSleigh,
  timeline: createTimeline,
  dots: createDots,
};
