const nextJest = require('next/jest');

module.exports = nextJest({ dir: './' })({
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.jsx'],
  resetMocks: true,
  collectCoverageFrom: ['src/**/*.{js,jsx}'],
  coverageThreshold: { global: { lines: 80 } },
});
