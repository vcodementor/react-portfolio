import '@testing-library/jest-dom/vitest';

if (globalThis.Element) Element.prototype.scrollIntoView = () => {}; // jsdom has no layout
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
