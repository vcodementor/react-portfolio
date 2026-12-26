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
    // ticks are collected here and painted twice a second, so none are lost
    let live = [];
    let latest = {};
    let dirty = false;
    let painted = false;
    const paint = () => {
      if (!dirty) return;
      dirty = false;
      setStatus('live');
      setQuotes(latest);
      setCandles(live);
    };
    const timer = setInterval(paint, 500);
    setCandles([]);

    Promise.resolve()
      .then(() => window.fetch(candlesUrl(symbol)))
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.status))))
      .then((rows) => {
        if (gone) return;
        live = toCandles(rows).slice(-40);
        setCandles(live);
      })
      .catch(() => !gone && setStatus('offline'));

    const connect = () => {
      if (gone) return;
      if (!window.WebSocket) {
        setStatus('offline');
        return;
      }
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
        latest = { ...latest, [msg.product_id]: { price, change: percentChange(Number(msg.open_24h), price) } };
        if (msg.product_id === symbol) live = applyTick(live, price, Date.parse(msg.time));
        dirty = true;
        if (!painted) {
          painted = true;
          paint();
        }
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
      clearInterval(timer);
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
