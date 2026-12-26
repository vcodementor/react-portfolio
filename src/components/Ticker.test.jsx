import { render, screen, fireEvent } from '@testing-library/react';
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

test('shows real quotes when there are any', () => {
  render(<Ticker darkMode quotes={{ 'BTC-USD': { price: 49098.46, change: -1.6 } }} />);
  expect(screen.getAllByText('$49,098.46')).toHaveLength(2);
  expect(screen.getAllByText('▼ 1.60%')).toHaveLength(2);
});

test('can be paused without a mouse', () => {
  render(<Ticker />);
  const button = screen.getByRole('button', { name: 'Pause ticker' });
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-pressed', 'true');
});
