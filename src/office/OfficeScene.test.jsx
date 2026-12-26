import { render } from '@testing-library/react';
import OfficeScene from './OfficeScene';

let mockFail = false;
let mockRenderer;
jest.mock('three', () => {
  class Obj {
    constructor() {
      this.position = { set() {} };
      this.color = { set() {} };
    }
    add() {} lookAt() {} updateProjectionMatrix() {} dispose() {}
  }
  return {
    Scene: Obj, PerspectiveCamera: Obj, HemisphereLight: Obj, DirectionalLight: Obj, MeshBasicMaterial: Obj, CanvasTexture: Obj,
    WebGLRenderer: class {
      constructor() {
        if (mockFail) throw new Error('no webgl');
        this.domElement = global.document.createElement('canvas');
        for (const k of ['setSize', 'setPixelRatio', 'render', 'dispose', 'forceContextLoss']) this[k] = jest.fn();
        mockRenderer = this;
      }
    },
  };
});
jest.mock('three/examples/jsm/loaders/GLTFLoader.js', () => ({ GLTFLoader: class { load() {} } }));

const media = (matches) => () => ({ matches, addEventListener() {}, removeEventListener() {} });
beforeEach(() => {
  mockFail = false;
  window.matchMedia = media(false);
  window.requestAnimationFrame = jest.fn(() => 7);
  window.cancelAnimationFrame = jest.fn();
});

test('renders when WebGL is unavailable', () => {
  mockFail = true;
  expect(() => render(<OfficeScene darkMode />)).not.toThrow();
});
test('releases the loop and the WebGL context on unmount', () => {
  render(<OfficeScene />).unmount();
  expect(window.cancelAnimationFrame).toHaveBeenCalledWith(7);
  expect(mockRenderer.forceContextLoss).toHaveBeenCalled();
});
test('theme change keeps the same renderer', () => {
  const { rerender } = render(<OfficeScene />);
  const first = mockRenderer;
  rerender(<OfficeScene darkMode />);
  expect(mockRenderer).toBe(first);
});
test('no animation loop with reduced motion', () => {
  window.matchMedia = media(true);
  render(<OfficeScene />);
  expect(window.requestAnimationFrame).not.toHaveBeenCalled();
  expect(mockRenderer.render).toHaveBeenCalled();
});
