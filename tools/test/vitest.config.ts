import { defineConfig } from 'vitest/config';

export default defineConfig({
    // The repo-root tsconfig extends Cocos' generated temp/ config, which only
    // exists where the editor has run; give esbuild its options directly.
    esbuild: { tsconfigRaw: '{"compilerOptions":{"target":"es2020","strict":true}}' },
    test: { include: ['./**/*.test.ts'] },
});
