import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    ignores: ['.next/**', '.next-verify/**', 'out/**', 'node_modules/**', 'next-env.d.ts'],
  },
  {
    rules: {
      // Native <img> is used deliberately with explicit width/height, fetchPriority,
      // and dynamic Firebase Storage/emulator URLs for LCP and raw HTML crawler readability.
      '@next/next/no-img-element': 'off',
    },
  },
];

export default eslintConfig;
