import { render, screen } from '@testing-library/react';
import Ticker from './Ticker';

test('shows skills twice for a seamless loop, one copy hidden from readers', () => {
  const { container } = render(<Ticker darkMode />);
  const items = screen.getAllByText('REACT');
  expect(items).toHaveLength(2);
  expect(items.filter((el) => el.closest('[aria-hidden="true"]:not([data-arrow])'))).toHaveLength(1);
  expect(container.firstChild.className).toContain('overflow-hidden');
  expect(container.firstChild.firstChild.className).toContain('motion-reduce:animate-none');
  expect(container.textContent).not.toMatch(/[$%]/);
});
