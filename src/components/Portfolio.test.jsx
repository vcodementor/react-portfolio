import { act, fireEvent, render, screen, within } from '@testing-library/react';
import Portfolio from './Portfolio';
import { projects } from '../data/projects';
import { team } from '../data/team';
import { architectures } from '../data/architectures';
import { aiSkills, trending } from '../data/ai';
import { languages, layers, extras } from '../data/stack';
import { logos, logoShape } from '../data/logos';
import { rooms, tours } from '../office/path';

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
let mockWalk = 1;
jest.mock('../office/path', () => ({ ...jest.requireActual('../office/path'), currentRoom: () => mockRoom, walkedIn: () => mockWalk }));
const visit = (id) => {
  mockRoom = rooms.findIndex(([room]) => room === id);
  fireEvent.scroll(window);
};
window.scrollTo = () => {};
beforeEach(() => { mockRoom = 0; mockWalk = 1; });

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
  fireEvent.click(screen.getByRole('button', { name: 'Concepts' }));
  for (const [name, , , points] of trending) {
    fireEvent.click(screen.getByRole('button', { name }));
    expect(screen.getByText(points[0])).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /All concepts/ }));
  }
  fireEvent.click(screen.getByRole('button', { name: 'AI systems' }));
  for (const { title, steps } of architectures) {
    fireEvent.click(screen.getByRole('button', { name: title }));
    for (const [name] of steps) expect(screen.getByRole('heading', { name, level: 4 })).toBeInTheDocument();
  }
  fireEvent.click(screen.getByRole('button', { name: 'Skills' }));
  expect(screen.getByRole('heading', { name: 'Retrieval (RAG)' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Languages' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Blog' }));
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
  expect(panel().getByText('4')).toBeInTheDocument(); // its number on the wall
  expect(panel().getByText(team[2].gives)).toBeInTheDocument(); // starts from what the design step hands over
  fireEvent.click(panel().getByRole('button', { name: 'Next: Gemini' }));
  expect(panel().getByRole('heading', { name: 'Gemini' })).toBeInTheDocument();
  fireEvent.click(panel().getByRole('button', { name: 'Whole team' }));
  for (const { step, gives } of team) {
    expect(panel().getByText(step)).toBeInTheDocument();
    expect(panel().getByText(gives)).toBeInTheDocument();
  }
  expect(panel().getByRole('heading', { name: 'I ship it' })).toBeInTheDocument();
  expect(panel().getByRole('heading', { name: 'Codex' })).toBeInTheDocument();

  visit('projects');
  fireEvent.click(screen.getByRole('button', { name: 'Hide details' }));
  expect(container.querySelector('aside')).toBeNull();
  act(() => mockScene.onPick({ project: 1 })); // a screen on the wall opens the panel again
  expect(panel().getByRole('heading', { name: projects[1].title })).toBeInTheDocument();
});

test('details open at an object, close on the way, stay closed when hidden, and count what was found', () => {
  const { container } = render(<Portfolio />);
  act(() => mockScene.onReady());
  visit('ai');
  act(() => mockScene.onFocus('thing_memory'));
  expect(within(container.querySelector('aside')).getByRole('heading', { name: 'Memory' })).toBeInTheDocument();
  expect(screen.getByText('In this office')).toBeInTheDocument();
  expect(screen.getByText((_, el) => el.tagName === 'P' && el.textContent === '1 of 28 discovered')).toBeInTheDocument();
  act(() => mockScene.onFocus(null));
  expect(container.querySelector('aside')).toBeNull();
  act(() => mockScene.onFocus('thing_memory'));
  expect(screen.getByText((_, el) => el.tagName === 'P' && el.textContent === '1 of 28 discovered')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Hide details' }));
  act(() => mockScene.onFocus('thing_evals'));
  expect(container.querySelector('aside')).toBeNull();
  act(() => mockScene.onPick({ concept: 0 }));
  expect(container.querySelector('aside')).not.toBeNull();
  for (const names of Object.values(tours)) names.forEach((name) => act(() => mockScene.onFocus(name)));
  expect(screen.getByRole('link', { name: "Let's talk" })).toHaveAttribute('href', expect.stringMatching(/^mailto:/));
});

test('the street shows who this is and a way in; the panel waits inside', () => {
  mockWalk = 0;
  const { container } = render(<Portfolio />);
  act(() => mockScene.onReady());
  expect(screen.getByRole('heading', { level: 1, name: 'Vivek Patel' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Walk in' })).toHaveAttribute('href', '#home');
  expect(screen.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', expect.stringMatching(/^mailto:/));
  expect(container.querySelector('aside')).toBeNull();
  mockWalk = 1;
  fireEvent.scroll(window);
  expect(container.querySelector('aside')).not.toBeNull();
  expect(screen.queryByRole('link', { name: 'Walk in' })).toBeNull();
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

test('the theme button switches to dark and back', () => {
  render(<Portfolio />);
  fireEvent.click(screen.getByRole('button', { name: 'Use dark theme' }));
  expect(mockScene.darkMode).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Use light theme' }));
  expect(mockScene.darkMode).toBe(false);
});
