import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

// Layer rules: app -> features -> shared.
const noAppImports = {
  regex: '^(@/|(\\.\\./)+)app(/|$)',
  message: 'Only app may import from app.',
}
const noUpwardImports = {
  regex: '^(@/|(\\.\\./)+)(app|features)(/|$)',
  message: 'shared must not import from app or features.',
}
const featureEntryOnly = {
  regex: '^(@/|(\\.\\./)+)features/[^/]+/.+',
  message: "Import a feature through its index: '@/features/<name>'.",
}
// Relative paths that climb out of a feature folder, by depth of the importing file.
const noLeavingFromFeatureRoot = {
  regex: '^\\.\\./',
  message: "Do not reach outside the feature with a relative path; use '@/'.",
}
const noLeavingFromFeatureSubfolder = { ...noLeavingFromFeatureRoot, regex: '^\\.\\./\\.\\./' }

const restrictImports = (...patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
})

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    files: ['*.config.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['src/**/*.{js,jsx}'],
    ignores: ['src/shared/api/**'],
    rules: {
      'no-restricted-globals': ['error', { name: 'fetch', message: "Use httpClient from '@/shared/api'." }],
    },
  },
  {
    files: ['src/app/**/*.{js,jsx}'],
    rules: restrictImports(featureEntryOnly),
  },
  {
    files: ['src/shared/**/*.{js,jsx}'],
    rules: restrictImports(noUpwardImports),
  },
  {
    files: ['src/features/**/*.{js,jsx}'],
    rules: restrictImports(noAppImports, featureEntryOnly),
  },
  {
    files: ['src/features/*/*.{js,jsx}'],
    rules: restrictImports(noAppImports, featureEntryOnly, noLeavingFromFeatureRoot),
  },
  {
    files: ['src/features/*/*/*.{js,jsx}'],
    rules: restrictImports(noAppImports, featureEntryOnly, noLeavingFromFeatureSubfolder),
  },
])
