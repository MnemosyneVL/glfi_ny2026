import { defineConfig } from 'vitest/config';

// base './' + hash routing: the build works under any GitHub Pages path.
export default defineConfig({
  base: './',
  build: { target: 'es2020' },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
});
