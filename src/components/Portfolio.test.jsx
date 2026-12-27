import { fireEvent, render, screen } from '@testing-library/react';
import Portfolio from './Portfolio';
import { projects } from '../data/projects';
import { rooms } from '../office/path';
import { team } from '../data/team';

jest.mock('@astryxdesign/core/theme', () => ({ Theme: ({ children }) => children, defineTheme: (t) => t }), { virtual: true });
jest.mock('@astryxdesign/core/Button', () => ({ Button: ({ label, onClick }) => <button onClick={onClick}>{label}</button> }), { virtual: true });
jest.mock('../office/OfficeScene', () => () => null);
jest.mock('axios', () => ({ get: () => Promise.reject(new Error('down')) }));

test('one page, one section per office room, linked from the nav', async () => {
  const { container } = render(<Portfolio />);
  const sections = [...container.querySelectorAll('main > section')].map((s) => s.id);
  expect(sections).toEqual(rooms.map(([id]) => id));
  expect(rooms.map(([id]) => id)).toEqual(['home', 'contact', 'ai', 'stack', 'projects', 'perplexity', 'claude', 'muse', 'antigravity', 'codex', 'grok', 'reviews', 'blogs']);
  for (const [id] of rooms) expect(container.querySelector(`a[href="#${id}"]`)).not.toBeNull();
  for (const { name } of team) expect(screen.getByRole('heading', { name })).toBeInTheDocument();
  expect(screen.getByText('AI tools I work with')).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /resume/i })).toBeNull();
  expect(container.textContent).not.toMatch(/invoice|40%/i);
  expect(container.textContent).not.toMatch(/Live demo|Coinbase|BTC/);
  expect(screen.getByRole('heading', { name: 'Retrieval (RAG)' })).toBeInTheDocument();
  for (const { title } of projects) {
    fireEvent.click(screen.getByRole('button', { name: new RegExp(title) }));
    expect(container.querySelector('dialog h2')).toHaveTextContent(title);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(container.querySelector('dialog')).toBeNull();
  }
  expect(await screen.findByText(/Posts are unavailable/)).toBeInTheDocument();
});
