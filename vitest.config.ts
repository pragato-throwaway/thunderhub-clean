import { defineConfig, type Plugin } from 'vitest/config';
import { resolve } from 'path';
import ts from 'typescript';

/**
 * Transpiles TypeScript with the official TypeScript compiler so that
 * `emitDecoratorMetadata` produces the exact same `design:paramtypes`
 * metadata NestJS relies on at runtime (esbuild/swc do not emit this
 * correctly for union types such as `string | null`).
 */
const tsDecoratorMetadata = (): Plugin => ({
  name: 'ts-decorator-metadata',
  enforce: 'pre',
  transform(code, id) {
    if (!/\.ts$/.test(id) || id.includes('/node_modules/')) return null;

    const output = ts.transpileModule(code, {
      fileName: id,
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2021,
        experimentalDecorators: true,
        emitDecoratorMetadata: true,
        esModuleInterop: true,
        allowSyntheticDefaultImports: true,
        useDefineForClassFields: false,
        importsNotUsedAsValues: ts.ImportsNotUsedAsValues.Remove,
        sourceMap: true,
        inlineSources: true,
      },
    });

    return { code: output.outputText, map: output.sourceMapText ?? null };
  },
});

export default defineConfig({
  plugins: [tsDecoratorMetadata()],
  resolve: {
    alias: {
      src: resolve(__dirname, 'src'),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.spec.ts'],
    testTimeout: 120000,
    hookTimeout: 120000,
    fileParallelism: false,
    pool: 'forks',
  },
});
