import { render, screen } from '@testing-library/react';
import Portfolio from './Portfolio';
import { projects } from '../data/projects';

jest.mock('@astryxdesign/core/theme', () => ({ Theme: ({ children }) => children, defineTheme: (t) => t }), { virtual: true });
jest.mock('@astryxdesign/core/Button', () => ({ Button: ({ label, onClick }) => <button onClick={onClick}>{label}</button> }), { virtual: true });
jest.mock('../office/OfficeScene', () => () => null);
jest.mock('../market/useMarket', () => () => ({ candles: [], quotes: {}, status: 'offline' }));
jest.mock('axios', () => ({ get: () => Promise.reject(new Error('down')) }));

test('one page with every section, linked from the nav', async () => {
  const { container } = render(<Portfolio />);
  for (const id of ['home', 'stack', 'projects', 'market', 'reviews', 'blogs', 'contact']) {
    expect(container.querySelector(`section#${id}`)).not.toBeNull();
  }
  for (const id of ['stack', 'projects', 'blogs', 'contact']) {
    expect(container.querySelector(`nav a[href="#${id}"]`)).not.toBeNull();
  }
  for (const { title, link } of projects) {
    expect(screen.getByRole('link', { name: new RegExp(title) })).toHaveAttribute('href', link);
  }
  expect(await screen.findByText(/Posts are unavailable/)).toBeInTheDocument();
  expect(projects[0].category).toBe('AI/ML');
});
