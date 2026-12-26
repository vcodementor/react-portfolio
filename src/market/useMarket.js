import { useEffect, useState } from 'react';
import { PRODUCTS, FEED_URL, candlesUrl, toCandles, applyTick, percentChange } from './coinbase';

const useMarket = (symbol) => {
  const [candles, setCandles] = useState([]);
  const [quotes, setQuotes] = useState({});
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let gone = false;
    let socket;
    let retry;
    const seen = {};
    setCandles([]);

    Promise.resolve()
      .then(() => window.fetch(candlesUrl(symbol)))
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.status))))
      .then((rows) => !gone && setCandles(toCandles(rows).slice(-40)))
      .catch(() => !gone && setStatus('offline'));

    const connect = () => {
      if (gone || !window.WebSocket) return;
      socket = new window.WebSocket(FEED_URL);
      socket.onopen = () =>
        socket.send(JSON.stringify({ type: 'subscribe', product_ids: PRODUCTS, channels: ['ticker'] }));
      socket.onmessage = ({ data }) => {
        let msg;
        try {
          msg = JSON.parse(data);
        } catch {
          return;
        }
        const price = Number(msg.price);
        if (msg.type !== 'ticker' || !PRODUCTS.includes(msg.product_id) || !(price > 0)) return;
        // at most two repaints a second per product
        const now = Date.now();
        if (now - (seen[msg.product_id] || 0) < 500) return;
        seen[msg.product_id] = now;
        setStatus('live');
        setQuotes((q) => ({ ...q, [msg.product_id]: { price, change: percentChange(Number(msg.open_24h), price) } }));
        if (msg.product_id === symbol) setCandles((c) => applyTick(c, price, Date.parse(msg.time)));
      };
      socket.onclose = () => {
        setStatus('offline');
        retry = setTimeout(connect, 3000);
      };
    };
    connect();

    return () => {
      gone = true;
      clearTimeout(retry);
      if (socket) {
        socket.onclose = null;
        socket.close();
      }
    };
  }, [symbol]);

  // stale prices are not shown once the feed drops
  return { candles, quotes: status === 'offline' ? {} : quotes, status };
};

export default useMarket;
