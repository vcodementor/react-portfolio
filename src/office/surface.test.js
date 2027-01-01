import { readFileSync } from 'fs';
import { GRID, isFar, kindOf, reliefOf, toGrid } from './surface';

test('wood and paint get their own finish, the rest stays as it is', () => {
  expect(kindOf('F1D9B5_0.0')).toBe('wood');
  expect(kindOf('EDE8DF_0.0')).toBe('paint');
  expect(kindOf('55585C_0.0')).toBe('asphalt');
  expect(kindOf('3A424C_0.3')).toBe('city');
  expect(isFar('3A424C_0.3')).toBe(true);
  expect(isFar('F1D9B5_0.0')).toBe(false);
  expect(kindOf('BFD3E8_0.25')).toBe('towers');
  expect(kindOf('skin_claude')).toBe('plain');
  expect(kindOf('')).toBe('plain');
});
test('keeps one value per pixel', () => {
  expect([...toGrid([9, 9, 9, 255, 40, 40, 40, 255])]).toEqual([9, 40]);
});
test('the baked picture fits the grid', () => {
  const png = readFileSync('public/models/office-ao.png');
  const [x, y, z] = GRID.size;
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([x, y * z]);
});
test('only wood and paint have relief', () => {
  expect(reliefOf('wood')).toBe('/textures/wood_nor.jpg');
  expect(reliefOf('paint')).toBe('/textures/plaster_nor.jpg');
  for (const kind of ['plain', 'city', 'towers']) expect(reliefOf(kind)).toBeNull();
});
