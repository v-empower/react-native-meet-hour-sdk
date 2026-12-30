// ESLint 9 flat config: React Native's own flat config, plus Prettier with the formatting the repo already uses.
const reactNative = require('@react-native/eslint-config/flat');
const prettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = [
  { ignores: ['node_modules/', 'lib/', 'android/', 'ios/', 'example/', 'coverage/'] },
  ...(Array.isArray(reactNative) ? reactNative : [reactNative]),
  prettierRecommended,
  {
    rules: {
      'prettier/prettier': [
        'error',
        {
          quoteProps: 'consistent',
          singleQuote: true,
          tabWidth: 2,
          trailingComma: 'es5',
          useTabs: false,
        },
      ],
    },
  },
];
