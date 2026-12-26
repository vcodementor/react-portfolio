import { render } from '@testing-library/react';
import TradingBackground from './TradingBackground';

// CRA Jest cannot load three's .cjs build. resetMocks is on, so jest.fn is created per instance.
let mockFail = false;
let mockRenderer;
jest.mock('three', () => {
  class Obj {
    constructor() {
      this.position = { set() {} };
      this.scale = { set() {} };
      this.rotation = { x: 0, y: 0 };
      this.geometry = { dispose() {} };
      this.material = { dispose() {} };
    }
    add() {}
    lookAt() {}
    updateProjectionMatrix() {}
    dispose() {}
  }
  return {
    Scene: Obj, PerspectiveCamera: Obj, Group: Obj, Mesh: Obj,
    BoxGeometry: Obj, MeshBasicMaterial: Obj, GridHelper: Obj,
    AmbientLight: Obj, DirectionalLight: Obj,
    WebGLRenderer: class {
      constructor() {
        if (mockFail) throw new Error('no webgl');
        this.domElement = global.document.createElement('canvas');
        this.setSize = jest.fn();
        this.setClearColor = jest.fn();
        this.render = jest.fn();
        this.dispose = jest.fn();
        mockRenderer = this;
      }
    },
  };
});

const mockLoads = [];
jest.mock('three/examples/jsm/loaders/GLTFLoader.js', () => ({
  GLTFLoader: class {
    load(url, onLoad, onProgress, onError) {
      mockLoads.push(url);
      onError(new Error('404'));
    }
  },
}));

const media = (matches) => () => ({ matches, addEventListener() {}, removeEventListener() {} });

beforeEach(() => {
  mockFail = false;
  window.matchMedia = media(false);
  window.requestAnimationFrame = jest.fn(() => 7);
  window.cancelAnimationFrame = jest.fn();
});

test('renders when WebGL is unavailable', () => {
  mockFail = true;
  expect(() => render(<TradingBackground darkMode />)).not.toThrow();
});

test('releases loop and renderer on unmount', () => {
  const { unmount } = render(<TradingBackground darkMode />);
  unmount();
  expect(window.cancelAnimationFrame).toHaveBeenCalledWith(7);
  expect(mockRenderer.dispose).toHaveBeenCalled();
});

test('no animation loop with reduced motion', () => {
  window.matchMedia = media(true);
  render(<TradingBackground darkMode />);
  expect(window.requestAnimationFrame).not.toHaveBeenCalled();
  expect(mockRenderer.render).toHaveBeenCalledTimes(1);
});

test('page renders when model load fails', () => {
  expect(() => render(<TradingBackground darkMode />)).not.toThrow();
  expect(mockLoads).toEqual(expect.arrayContaining(['/models/trading-prop.glb', '/models/bear.glb', '/models/coin.glb']));
});
