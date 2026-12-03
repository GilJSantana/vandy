import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import astro from 'eslint-plugin-astro';
import tseslint from 'typescript-eslint';

export default defineConfig(
  { ignores: ['dist/', '.astro/', 'node_modules/'] },
  js.configs.recommended,
  tseslint.configs.strict,
  astro.configs.recommended,
  {
    // `const { campo, ...resto } = x` para descartar um campo é intencional.
    rules: { '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }] },
  },
  {
    // O domínio não importa nada de fora de src/dominio (ADR 0005).
    files: ['src/dominio/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^(?!\\./|vitest$)',
              message: 'O domínio só importa de src/dominio (testes podem usar vitest).',
            },
          ],
        },
      ],
    },
  },
  prettier,
);
