const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', 'src/engine/engineAssets.generated.ts'] },
  // Os testes carregam o Stockfish (pacote Node/CommonJS) com require.
  { files: ['**/*.test.ts'], rules: { '@typescript-eslint/no-require-imports': 'off' } },
]);
