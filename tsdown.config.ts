import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    client: 'src/client/index.ts',
  },
  format: ['esm'],
  outDir: 'lib',
  dts: false,
  // Keep the declaration files emitted by `tsc -b` in lib/types.
  clean: false,
  sourcemap: true,
  // DSH's package loader resolves the conventional `.js` entry points used
  // by existing Web plugins (the package itself is already ESM).
  fixedExtension: false,
  deps: {
    neverBundle: [
      '@deepseek-ai/cordis',
      '@deepseek-ai/dsh-client-runtime',
    ],
  },
})
