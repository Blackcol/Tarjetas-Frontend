import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/api/services.ts', 'src/types/index.ts'],
  format: ['esm', 'cjs'],
  dts: false,
  clean: true,
  minify: true,
  outDir: 'dist-lib',
});
