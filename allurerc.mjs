export default {
  name: 'Toolshop API and UI tests (TypeScript)',
  output: 'allure-report',
  // Trend of the last runs. CI keeps this file between runs.
  historyPath: '.allure/history.jsonl',
  plugins: {
    awesome: {
      options: {
        // One HTML file: it opens with a double click, also when downloaded from GitHub.
        singleFile: true,
        groupBy: ['parentSuite', 'subSuite'],
      },
    },
  },
};
