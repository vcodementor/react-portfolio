// @vitest-environment node
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

beforeAll(() => {
  // vitest sets NODE_ENV=test, which would build a development bundle
  execSync('npm run build', { stdio: 'pipe', env: { ...process.env, NODE_ENV: 'production' } });
}, 120000);

test('text is in the delivered HTML', () => {
  const html = readFileSync('dist/client/index.html', 'utf8');
  expect(html).toContain('Vivek Patel</h1>');
  expect(html).toContain('Full Stack AI Developer</p>');
  expect(html).not.toContain('<!--ssr-outlet-->');
  expect(html).not.toContain('adsbygoogle');
});
