'use client';

import { useEffect, useRef, useState } from 'react';

interface QuoteState {
  price: number;
  direction: 'up' | 'down' | 'neutral';
  updatedAt: number;
}

export function useLiveQuotes(tickers: string[]) {
  const [quotes, setQuotes] = useState<Record<string, QuoteState>>({});
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const latestBufferRef = useRef<Record<string, QuoteState>>({});

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_FINNHUB_API_KEY;
    if (!apiKey || tickers.length === 0) return;

    // Finnhub free tier supports up to 50 simultaneous WebSocket symbols
    const activeTickers = tickers.slice(0, 50);
    const ws = new WebSocket(`wss://ws.finnhub.io?token=${apiKey}`);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      activeTickers.forEach((symbol) => {
        ws.send(JSON.stringify({ type: 'subscribe', symbol }));
      });
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'trade' && Array.isArray(message.data)) {
        for (const trade of message.data) {
          const symbol = trade.s;
          const newPrice = trade.p;
          const prev = latestBufferRef.current[symbol]?.price;

          latestBufferRef.current[symbol] = {
            price: newPrice,
            direction:
              prev === undefined || newPrice === prev
                ? 'neutral'
                : newPrice > prev
                ? 'up'
                : 'down',
            updatedAt: trade.t,
          };
        }
      }
    };

    ws.onclose = () => setIsConnected(false);
    ws.onerror = () => setIsConnected(false);

    // Flush buffered ticks to React state every 500ms to keep UI smooth
    const flushInterval = setInterval(() => {
      if (Object.keys(latestBufferRef.current).length > 0) {
        setQuotes((prev) => ({
          ...prev,
          ...latestBufferRef.current,
        }));
      }
    }, 500);

    return () => {
      clearInterval(flushInterval);
      if (ws.readyState === WebSocket.OPEN) {
        activeTickers.forEach((symbol) => {
          ws.send(JSON.stringify({ type: 'unsubscribe', symbol }));
        });
      }
      ws.close();
    };
  }, [tickers.join(',')]);

  return { quotes, isConnected };
}
