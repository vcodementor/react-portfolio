import { act, fireEvent, render, screen, within } from '@testing-library/react';
import Portfolio from './Portfolio';
import { projects } from '../data/projects';
import { team } from '../data/team';
import { architectures } from '../data/architectures';
import { aiSkills, trending } from '../data/ai';
import { languages, layers, extras } from '../data/stack';
import { logos, logoShape } from '../data/logos';
import { rooms } from '../office/path';

jest.mock('@astryxdesign/core/theme', () => ({ Theme: ({ children }) => children, defineTheme: (t) => t }), { virtual: true });
jest.mock('@astryxdesign/core/Button', () => ({ Button: ({ label, onClick }) => <button onClick={onClick}>{label}</button> }), { virtual: true });
let mockScene;
jest.mock('../office/OfficeScene', () => (props) => {
  mockScene = props;
  return null;
});
jest.mock('axios', () => ({ get: () => Promise.reject(new Error('down')) }));
// jsdom has no layout: say which room is being visited
let mockRoom = 0;
jest.mock('../office/path', () => ({ ...jest.requireActual('../office/path'), currentRoom: () => mockRoom }));
const visit = (id) => {
  mockRoom = rooms.findIndex(([room]) => room === id);
  fireEvent.scroll(window);
};
window.scrollTo = () => {};
beforeEach(() => { mockRoom = 0; });

test('without 3D the page has all content and a menu of exactly five rooms, introduction first', async () => {
  const { container } = render(<Portfolio />);
  expect([...container.querySelectorAll('nav a')].map((a) => a.textContent)).toEqual(['About me', 'Team', 'Contact', 'Project Lab', 'AI Skills']);
  for (const [id] of rooms) expect(container.querySelectorAll(`section#${id}`)).toHaveLength(1);
  for (const { name } of team) expect(screen.getByRole('heading', { name })).toBeInTheDocument();
  for (const { title } of projects) {
    fireEvent.click(screen.getByRole('button', { name: (name) => name.includes(title) }));
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'All projects' }));
  }
  for (const [name, , , points] of trending) {
    fireEvent.click(screen.getByRole('button', { name }));
    expect(screen.getByText(points[0])).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /All concepts/ }));
  }
  fireEvent.click(screen.getByRole('button', { name: 'AI systems' }));
  for (const { title, steps } of architectures) {
    fireEvent.click(screen.getByRole('button', { name: title }));
    expect(screen.getByRole('img', { name: `${title}: ${steps.map(([name]) => name).join(', ')}` })).toBeInTheDocument();
  }
  fireEvent.click(screen.getByRole('button', { name: 'All skills' }));
  expect(screen.getByRole('heading', { name: 'Retrieval (RAG)' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Languages' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Blogs' }));
  expect(screen.queryByRole('link', { name: /resume/i })).toBeNull();
  expect(container.textContent).not.toMatch(/invoice|40%|the manager/i);
  expect(await screen.findByText(/Posts are unavailable/)).toBeInTheDocument();
});

test('in the 3D office the details of the visited room sit in the side panel', () => {
  const { container } = render(<Portfolio />);
  act(() => mockScene.onReady());
  expect(container.querySelector('main').textContent).toBe('');
  const panel = () => within(container.querySelector('aside'));
  expect(panel().getByRole('heading', { name: 'Vivek Patel' })).toBeInTheDocument(); // the introduction is open first

  visit('team');
  act(() => mockScene.onPick({ member: 'claude' }));
  expect(panel().getByRole('heading', { name: 'Claude' })).toBeInTheDocument();
  expect(panel().queryByRole('heading', { name: 'Codex' })).toBeNull();
  fireEvent.click(panel().getByRole('button', { name: 'Whole team' }));
  expect(panel().getByRole('heading', { name: 'Codex' })).toBeInTheDocument();

  visit('projects');
  fireEvent.click(screen.getByRole('button', { name: 'Hide details' }));
  expect(container.querySelector('aside')).toBeNull();
  act(() => mockScene.onPick({ project: 1 })); // a screen on the wall opens the panel again
  expect(panel().getByRole('heading', { name: projects[1].title })).toBeInTheDocument();
});

test('a visit starts at the introduction, even with a room in the address', () => {
  window.history.replaceState(null, '', '/#ai');
  render(<Portfolio />);
  expect(window.location.hash).toBe('');
});

test('every logo belongs to a listed skill and can be painted, every AI system links to real ones', () => {
  const skills = [languages, ...aiSkills, ...layers, ...extras].flatMap((group) => group.skills);
  for (const name of Object.keys(logos)) {
    expect(skills).toContain(name);
    expect(logoShape(name).paths.length).toBeGreaterThan(0);
    expect(logoShape(name).width).toBeGreaterThan(0);
  }
  const ids = architectures.map(({ id }) => id);
  for (const { links } of architectures) for (const id of links) expect(ids).toContain(id);
});
