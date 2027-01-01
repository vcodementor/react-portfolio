import { existsSync, readdirSync, statSync } from 'fs';

const bytesIn = (folders) => folders.filter(existsSync)
  .flatMap((folder) => readdirSync(folder).map((file) => statSync(`${folder}/${file}`).size))
  .reduce((sum, size) => sum + size, 0);

test('3D downloads stay under 10 MB', () => {
  expect(bytesIn(['public/models', 'public/textures'])).toBeLessThan(10_000_000); // a missing folder counts as 0
});
