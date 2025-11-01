// Trade data types
export interface Trade {
  id: string;
  price: number;
  quantity: number;
  timestamp: number;
  isBuyerMaker: boolean;
}

// Order Book types
export interface OrderBookEntry {
  price: number;
  quantity: number;
  total: number;
}

export interface OrderBook {
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
}

// WebSocket types for Binance API
export interface BinanceTradeEvent {
  e: string; // Event type
  E: number; // Event time
  s: string; // Symbol
  t: number; // Trade ID
  p: string; // Price
  q: string; // Quantity
  b: number; // Buyer order ID
  a: number; // Seller order ID
  T: number; // Trade time
  m: boolean; // Is the buyer the market maker?
  M: boolean; // Ignore
}

export interface BinanceDepthEvent {
  e: string; // Event type
  E: number; // Event time
  s: string; // Symbol
  U: number; // First update ID in event
  u: number; // Final update ID in event
  b: [string, string][]; // Bids to update [price, quantity]
  a: [string, string][]; // Asks to update [price, quantity]
}

// WebSocket connection state
export type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error';

// Component Props types
export interface OrderBookProps {
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
  connectionState: ConnectionState;
}

export interface RecentTradesProps {
  trades: Trade[];
  connectionState: ConnectionState;
}

// Utility types
export interface DepthLevel {
  price: number;
  quantity: number;
  total: number;
  percentage: number;
}

export interface SpreadData {
  value: number;
  percentage: number;
}