// import js from '@eslint/js';
// import globals from 'globals';
// import reactHooks from 'eslint-plugin-react-hooks';

// export default [
//   { ignores: ['dist', 'node_modules', '.vercel'] },
//   js.configs.recommended,
//   {
//     files: ['src/**/*.{js,jsx}'],
//     languageOptions: {
//       ecmaVersion: 2022,
//       sourceType: 'module',
//       globals: globals.browser,
//       parserOptions: { ecmaFeatures: { jsx: true } },
//     },
//     plugins: { 'react-hooks': reactHooks },
//     rules: { ...reactHooks.configs.recommended.rules },
//   },
//   {
//     files: ['api/**/*.js', 'scripts/**/*.js', 'server/**/*.js', '*.config.js'],
//     languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: globals.node },
//   },
// ];

import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';

export default [
  { ignores: ['dist', 'node_modules', '.vercel'] },
  js.configs.recommended,
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // JSX components count as used (no eslint-plugin-react needed)
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^[A-Z_]' }],
    },
  },
  {
    files: ['api/**/*.js', 'scripts/**/*.js', 'server/**/*.js', '*.config.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: globals.node },
  },
];
