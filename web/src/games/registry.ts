import type { GameFactory } from './types';
import { createPlaceholder } from './placeholder';
import { createJigsaw } from './jigsaw/jigsaw';

export const registry: Record<string, GameFactory> = {
  placeholder: createPlaceholder,
  jigsaw: createJigsaw,
};
