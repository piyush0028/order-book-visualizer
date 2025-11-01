'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { BinanceTradeEvent, BinanceDepthEvent, Trade, OrderBook, ConnectionState } from '@/types';

const BINANCE_WS_URL = 'wss://stream.binance.com:9443/ws';

export const useBinanceSocket = () => {
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const [trades, setTrades] = useState<Trade[]>([]);
  const [orderBook, setOrderBook] = useState<OrderBook>({ bids: [], asks: [] });
  
  const ws = useRef<WebSocket | null>(null);
  const reconnectTimeout = useRef<NodeJS.Timeout | null>(null);

  // WebSocket connection management
  const connect = useCallback(() => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      return;
    }

    setConnectionState('connecting');
    
    try {
      ws.current = new WebSocket(BINANCE_WS_URL);

      ws.current.onopen = () => {
        console.log('✅ Connected to Binance WebSocket');
        setConnectionState('connected');
        
        // Subscribe to BTC/USDT streams
        const subscribeMessage = {
          method: 'SUBSCRIBE',
          params: [
            'btcusdt@aggTrade',
            'btcusdt@depth@100ms'
          ],
          id: 1
        };
        
        ws.current?.send(JSON.stringify(subscribeMessage));
      };

      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          // Handle trade events - with safe access
          if (data.e === 'aggTrade') {
            const tradeEvent = data as BinanceTradeEvent;
            
            // Safe property access with fallbacks
            const tradeId = tradeEvent.t?.toString() || `${Date.now()}-${Math.random()}`;
            const price = parseFloat(tradeEvent.p || '0');
            const quantity = parseFloat(tradeEvent.q || '0');
            
            // Only create trade if we have valid data
            if (price > 0 && quantity > 0) {
              const newTrade: Trade = {
                id: tradeId,
                price: price,
                quantity: quantity,
                timestamp: tradeEvent.T || Date.now(),
                isBuyerMaker: tradeEvent.m || false
              };
              
              // Add new trade to the beginning of the list, keep only last 50
              setTrades(prev => [newTrade, ...prev.slice(0, 49)]);
            }
          }
          
          // Handle order book events - with safe access
          else if (data.e === 'depthUpdate') {
            const depthEvent = data as BinanceDepthEvent;
            
            // Validate we have the required arrays
            if (depthEvent.b && depthEvent.a) {
              handleOrderBookUpdate(depthEvent);
            }
          }
          
        } catch (error) {
          console.error('❌ Error parsing WebSocket message:', error);
        }
      };

      ws.current.onclose = (event) => {
        console.log('🔌 WebSocket connection closed:', event.code, event.reason);
        setConnectionState('disconnected');
        
        // Attempt reconnect after 3 seconds
        reconnectTimeout.current = setTimeout(() => {
          console.log('🔄 Attempting to reconnect...');
          connect();
        }, 3000);
      };

      ws.current.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        setConnectionState('error');
      };

    } catch (error) {
      console.error('❌ Failed to create WebSocket connection:', error);
      setConnectionState('error');
    }
  }, []);

  // Handle order book updates with validation
  const handleOrderBookUpdate = useCallback((depthEvent: BinanceDepthEvent) => {
    setOrderBook(prev => {
      try {
        // Create copies of current bids and asks
        const bids = new Map(prev.bids.map(entry => [entry.price, entry.quantity]));
        const asks = new Map(prev.asks.map(entry => [entry.price, entry.quantity]));

        // Update bids - with validation
        if (depthEvent.b && Array.isArray(depthEvent.b)) {
          depthEvent.b.forEach(([priceStr, quantityStr]) => {
            const price = parseFloat(priceStr);
            const quantity = parseFloat(quantityStr);
            
            if (!isNaN(price) && !isNaN(quantity)) {
              if (quantity === 0) {
                bids.delete(price);
              } else {
                bids.set(price, quantity);
              }
            }
          });
        }

        // Update asks - with validation
        if (depthEvent.a && Array.isArray(depthEvent.a)) {
          depthEvent.a.forEach(([priceStr, quantityStr]) => {
            const price = parseFloat(priceStr);
            const quantity = parseFloat(quantityStr);
            
            if (!isNaN(price) && !isNaN(quantity)) {
              if (quantity === 0) {
                asks.delete(price);
              } else {
                asks.set(price, quantity);
              }
            }
          });
        }

        // Convert maps back to arrays and sort
        const sortedBids = Array.from(bids.entries())
          .map(([price, quantity]) => ({ price, quantity, total: 0 }))
          .sort((a, b) => b.price - a.price) // Descending for bids
          .slice(0, 30); // Top 20 bids

        const sortedAsks = Array.from(asks.entries())
          .map(([price, quantity]) => ({ price, quantity, total: 0 }))
          .sort((a, b) => a.price - b.price) // Ascending for asks
          .slice(0, 30); // Top 20 asks

        // Calculate cumulative totals
        let bidTotal = 0;
        const bidsWithTotals = sortedBids.map(entry => {
          bidTotal += entry.quantity;
          return { ...entry, total: bidTotal };
        });

        let askTotal = 0;
        const asksWithTotals = sortedAsks.map(entry => {
          askTotal += entry.quantity;
          return { ...entry, total: askTotal };
        });

        return {
          bids: bidsWithTotals,
          asks: asksWithTotals
        };
      } catch (error) {
        console.error('❌ Error processing order book update:', error);
        return prev; // Return previous state on error
      }
    });
  }, []);

  // Cleanup function
  const disconnect = useCallback(() => {
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current);
    }
    
    if (ws.current) {
      ws.current.close(1000, 'Component unmounting');
      ws.current = null;
    }
    
    setConnectionState('disconnected');
  }, []);

  // Connect on mount, disconnect on unmount
  useEffect(() => {
    connect();
    
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    connectionState,
    trades,
    orderBook,
    connect,
    disconnect
  };
};