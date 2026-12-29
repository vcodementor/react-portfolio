import { render } from '@testing-library/react';
import OfficeScene from './OfficeScene';

let mockFail = false;
let mockModel;
let mockHit;
let mockRenderer;
jest.mock('three', () => {
  class Obj {
    constructor() {
      this.position = { set() {} };
      this.color = { set() {} };
    }
    add() {} setViewOffset() {} lookAt() {} updateProjectionMatrix() {} dispose() {}
  }
  return {
    Vector2: class {},
    Raycaster: class {
      setFromCamera() {}
      intersectObject() { return mockHit ? [mockHit] : []; }
      intersectObjects() { return []; }
    },
    SRGBColorSpace: 'srgb',
    PMREMGenerator: class { fromScene() { return { texture: {}, dispose() {} }; } dispose() {} },
    Scene: Obj, PerspectiveCamera: Obj, HemisphereLight: Obj, DirectionalLight: Obj, PointLight: Obj, PlaneGeometry: Obj, SphereGeometry: Obj, Mesh: Obj, Color: Obj, MeshBasicMaterial: Obj, CanvasTexture: Obj,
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
jest.mock('three/examples/jsm/environments/RoomEnvironment.js', () => ({ RoomEnvironment: class {} }));
jest.mock('three/examples/jsm/objects/Reflector.js', () => ({
  Reflector: class { rotation = {}; position = {}; geometry = { dispose() {} }; material = { uniforms: { strength: {} } }; dispose() {} },
}));
jest.mock('three/examples/jsm/loaders/DRACOLoader.js', () => ({ DRACOLoader: class { setDecoderPath() { return this; } dispose() {} } }));
jest.mock('three/examples/jsm/loaders/GLTFLoader.js', () => ({ GLTFLoader: class { setDRACOLoader() { return this; } load(url, done) { if (mockModel) done({ scene: mockModel }); } } }));

const media = (matches) => () => ({ matches, addEventListener() {}, removeEventListener() {} });
beforeEach(() => {
  mockFail = false;
  mockModel = null;
  mockHit = null;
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

const node = (name, isMesh = true) => ({
  name, isMesh,
  position: { y: 0, set() {} }, rotation: {}, scale: { setScalar() {} },
  material: { color: { set() {} }, dispose() {}, clone() { return { ...this }; } },
});
const fakeOffice = () => {
  const parts = ['floor', 'screen_a0', 'screen_blog', 'screen_p0', 'screen_manager', 'screen_n_claude', 'glass_all', 'led_1', 'node_00', 'ring']
    .map((name) => node(name));
  parts.push(node('agent', false), node('bot_claude', false));
  const shared = node('rug').material;
  parts.find((p) => p.name === 'glass_all').material = shared;
  return { parts, shared, traverse: (fn) => parts.forEach(fn) };
};

test('paints the signs, sees through glass and walks to a clicked room', () => {
  const fillText = jest.fn();
  const ctx = { canvas: { width: 512, height: 360 }, fillRect() {}, strokeRect() {}, beginPath() {}, arc() {}, createLinearGradient: () => ({ addColorStop() {} }), fill() {}, fillText, measureText: () => ({ width: 10 }) };
  const spy = jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);
  mockModel = fakeOffice();
  document.body.innerHTML = '';
  const section = document.body.appendChild(document.createElement('section'));
  section.id = 'contact';
  section.scrollIntoView = jest.fn();
  const onPick = jest.fn();
  const view = render(<OfficeScene onPick={onPick} />);

  expect(fillText).toHaveBeenCalledWith('Claude', 240, 152, 240);
  expect(mockModel.parts.find((p) => p.name === 'glass_all').material.transparent).toBe(true);
  expect(mockModel.shared.transparent).toBeUndefined(); // rugs stay solid
  document.body.click();
  expect(section.scrollIntoView).not.toHaveBeenCalled(); // nothing under the pointer
  mockHit = { point: { x: -12, z: 10 } }; // the contact room
  document.body.click();
  expect(section.scrollIntoView).toHaveBeenCalledTimes(1);
  document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, clientX: 0 }));
  document.body.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientX: 90 }));
  document.body.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
  document.body.click(); // the end of a look-around is not a click
  expect(section.scrollIntoView).toHaveBeenCalledTimes(1);
  view.unmount();
  document.body.click();
  expect(section.scrollIntoView).toHaveBeenCalledTimes(1);
  spy.mockRestore();
});
