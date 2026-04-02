import js from '@eslint/js'
import tsParser from '@typescript-eslint/parser'
import tsPlugin from '@typescript-eslint/eslint-plugin'
import reactPlugin from 'eslint-plugin-react'
import reactHooksPlugin from 'eslint-plugin-react-hooks'
import globals from 'globals'

const sharedRules = {
  ...tsPlugin.configs.recommended.rules,
  ...reactPlugin.configs.recommended.rules,
  ...reactHooksPlugin.configs.recommended.rules,
  'react/react-in-jsx-scope': 'off',
  'react/prop-types': 'off',
  '@typescript-eslint/no-explicit-any': 'error',
}

const sharedPlugins = {
  '@typescript-eslint': tsPlugin,
  react: reactPlugin,
  'react-hooks': reactHooksPlugin,
}

export default [
  js.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: globals.browser,
    },
    plugins: sharedPlugins,
    rules: sharedRules,
    settings: {
      react: { version: 'detect' },
    },
  },
  {
    files: ['src/__tests__/**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: {
        ...globals.browser,
        ...globals.jest,
        vi: 'readonly'
      },
    },
    plugins: sharedPlugins,
    rules: sharedRules,
    settings: {
      react: { version: 'detect' },
    },
  },
  {
    ignores: ['dist/**'],
  },
]
