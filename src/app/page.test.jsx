/** @jest-environment node */
import { renderToString } from 'react-dom/server';
import Layout from './layout';
import Page from './page';
import { projects } from '../data/projects';
import { team } from '../data/team';
import { rooms } from '../office/path';

jest.mock('@astryxdesign/core/theme', () => ({ Theme: ({ children }) => children, defineTheme: (t) => t }), { virtual: true });
jest.mock('@astryxdesign/core/Button', () => ({ Button: ({ label }) => <button>{label}</button> }), { virtual: true });
jest.mock('../office/OfficeScene', () => () => null);

test('the HTML has all content before any script runs', () => {
  const html = renderToString(<Layout><Page /></Layout>);
  for (const [id] of rooms) expect(html).toContain(`id="${id}"`);
  for (const { title } of projects) expect(html).toContain(title.replace('&', '&amp;'));
  for (const { name } of team) expect(html).toContain(name);
});
