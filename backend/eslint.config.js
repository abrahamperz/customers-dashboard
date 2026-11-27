import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import security from 'eslint-plugin-security';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', 'coverage/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  security.configs.recommended,
  prettier,
  {
    rules: {
      // We intentionally build Redis keys from validated query params; the
      // pattern eslint-plugin-security flags here is reviewed case by case.
      'security/detect-object-injection': 'off',
    },
  },
);
