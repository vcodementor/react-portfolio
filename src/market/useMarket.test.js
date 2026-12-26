import { renderHook, waitFor, act } from '@testing-library/react';
import useMarket from './useMarket';

let socket;
beforeEach(() => {
  window.WebSocket = class {
    constructor() { socket = this; this.closed = false; }
    send() {}
    close() { this.closed = true; }
  };
});

test('reports offline when candles cannot be fetched', async () => {
  window.fetch = () => Promise.reject(new Error('blocked'));
  const { result } = renderHook(() => useMarket('BTC-USD'));
  await waitFor(() => expect(result.current.status).toBe('offline'));
  expect(result.current.candles).toEqual([]);
});

test('goes live, applies ticks, and closes the socket on unmount', async () => {
  window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve([[60, 8, 11, 9, 10, 1]]) });
  const { result, unmount } = renderHook(() => useMarket('BTC-USD'));
  await waitFor(() => expect(result.current.candles).toHaveLength(1));
  act(() => {
    socket.onmessage({ data: 'not json' });
    socket.onmessage({ data: JSON.stringify({ type: 'ticker', product_id: 'BTC-USD', price: '12', open_24h: '10', time: '1970-01-01T00:01:30Z' }) });
  });
  expect(result.current.status).toBe('live');
  expect(result.current.quotes['BTC-USD']).toEqual({ price: 12, change: 20 });
  expect(result.current.candles[0].close).toBe(12);
  unmount();
  expect(socket.closed).toBe(true);
});

test('keeps a tick that arrives right after another one', async () => {
  window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve([[60, 8, 11, 9, 10, 1]]) });
  const { result } = renderHook(() => useMarket('BTC-USD'));
  await waitFor(() => expect(result.current.candles).toHaveLength(1));
  const tick = (price) => socket.onmessage({ data: JSON.stringify({ type: 'ticker', product_id: 'BTC-USD', price, open_24h: '10', time: '1970-01-01T00:01:30Z' }) });
  act(() => { tick('12'); tick('13'); });
  await waitFor(() => expect(result.current.candles[0].close).toBe(13));
});

test('is offline without WebSocket support', async () => {
  window.WebSocket = undefined;
  window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
  const { result } = renderHook(() => useMarket('BTC-USD'));
  await waitFor(() => expect(result.current.status).toBe('offline'));
});
