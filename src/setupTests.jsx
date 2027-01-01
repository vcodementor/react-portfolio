// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';
import '@testing-library/jest-dom/extend-expect';
// jsdom has no matchMedia, and GSAP asks for it as soon as it loads. Nothing matches: no scroll animations in tests.
if (typeof window !== 'undefined') window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
