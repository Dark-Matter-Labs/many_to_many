import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  { ignores: ['.next/**', '.claude/**', '.claire/**', 'public/**'] },
  // ESLint skips .jsx unless a config entry names it
  { files: ['**/*.{js,jsx,mjs}'] },
  ...compat.extends('next/core-web-vitals'),
  {
    rules: {
      'no-undef': 'error',
      'react/jsx-no-undef': 'error',
      'react/jsx-uses-vars': 'error',
      'no-unused-vars': 'warn',
    },
  },
];

export default eslintConfig;
