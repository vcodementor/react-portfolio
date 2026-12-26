import { render, screen, fireEvent } from '@testing-library/react';
import MarketPanel from './MarketPanel';

const quotes = { 'BTC-USD': { price: 49098.46, change: -1.6 } };

test('shows live price with direction in words and switches symbol', () => {
  const onSelect = jest.fn();
  render(<MarketPanel darkMode symbol="BTC-USD" onSelect={onSelect} status="live" quotes={quotes} />);
  expect(screen.getByText('$49,098.46')).toBeInTheDocument();
  expect(screen.getByText('▼ 1.60% in 24h')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'ETH' }));
  expect(onSelect).toHaveBeenCalledWith('ETH-USD');
});

test('says when prices are unavailable instead of showing numbers', () => {
  const { container } = render(<MarketPanel symbol="BTC-USD" onSelect={() => {}} status="offline" quotes={{}} />);
  expect(screen.getByText('Live prices unavailable')).toBeInTheDocument();
  expect(container.textContent).not.toMatch(/\$\d/);
});
