'use client';

import { OrderBookProps } from '@/types';
import { formatNumber } from '@/utils/format';

const OrderBook: React.FC<OrderBookProps> = ({ bids, asks, connectionState }) => {
  // Calculate spread
  const spread = bids.length > 0 && asks.length > 0 
    ? asks[0].price - bids[0].price 
    : 0;
  
  const spreadPercentage = bids.length > 0 && bids[0].price > 0
    ? (spread / bids[0].price) * 100 
    : 0;

  // Find max total for depth visualization
  const maxBidTotal = bids.length > 0 ? Math.max(...bids.map(bid => bid.total)) : 1;
  const maxAskTotal = asks.length > 0 ? Math.max(...asks.map(ask => ask.total)) : 1;

  if (connectionState !== 'connected') {
    return (
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 h-[650px] shadow-2xl">
        <h2 className="text-xl font-semibold text-white mb-4">Order Book - BTC/USDT</h2>
        <div className="text-center text-gray-500 py-8">
          <div className="animate-pulse">
            {connectionState === 'connecting' ? '🔗 Connecting to Binance...' : '🔌 Disconnected'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 h-[650px] flex flex-col shadow-2xl">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-3">
        <h2 className="text-xl font-semibold text-white">Order Book - BTC/USDT</h2>
        <div className="text-base bg-gray-800 px-4 py-2 rounded-lg border border-gray-700">
          <div className="text-gray-400 text-sm">Spread</div>
          <div className="text-yellow-400 font-mono text-sm">
            {formatNumber(spread)} ({spreadPercentage.toFixed(4)}%)
          </div>
        </div>
      </div>

      {/* Order Book Header */}
      <div className="grid grid-cols-12 gap-2 text-sm text-gray-500 mb-4 px-2 font-medium">
        <div className="col-span-5 text-left">Price (USDT)</div>
        <div className="col-span-3 text-right">Size (BTC)</div>
        <div className="col-span-4 text-right">Total</div>
      </div>

      {/* Order Book Content */}
      <div className="flex-1 flex flex-col min-h-0 space-y-6">
        {/* Asks Section */}
        <div className="flex-1 min-h-0">
          <div className="text-red-400 text-sm font-semibold mb-3 px-2">ASKS ({asks.length})</div>
          <div className="space-y-1 h-full overflow-y-auto pr-1">
            {asks.slice(0, 30).map((ask, index) => (
              <OrderBookRow
                key={`ask-${ask.price}-${index}`}
                entry={ask}
                type="ask"
                maxTotal={maxAskTotal}
              />
            ))}
            {asks.length === 0 && (
              <div className="text-center text-gray-600 text-sm py-8">No ask data</div>
            )}
          </div>
        </div>

        {/* Spread Separator - Fixed Position */}
        {(bids.length > 0 || asks.length > 0) && (
          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-700"></div>
            </div>
            <div className="relative flex justify-center">
              <div className="bg-gray-900 px-4 py-2 border border-gray-700 rounded-lg">
                <span className="text-yellow-400 font-mono text-sm font-medium">
                  Spread: {formatNumber(spread)} ({spreadPercentage.toFixed(4)}%)
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Bids Section */}
        <div className="flex-1 min-h-0">
          <div className="text-green-400 text-sm font-semibold mb-3 px-2">BIDS ({bids.length})</div>
          <div className="space-y-1 h-full overflow-y-auto pr-1">
            {bids.slice(0, 30).map((bid, index) => (
              <OrderBookRow
                key={`bid-${bid.price}-${index}`}
                entry={bid}
                type="bid"
                maxTotal={maxBidTotal}
              />
            ))}
            {bids.length === 0 && (
              <div className="text-center text-gray-600 text-sm py-8">No bid data</div>
            )}
          </div>
        </div>
      </div>

      {/* Summary - Fixed Position */}
      <div className="relative pt-6 mt-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-800"></div>
        </div>
        <div className="relative flex justify-center">
          <div className="bg-gray-900 px-4 py-2">
            <span className="text-gray-600 text-xs font-medium">
              Showing top 30 levels • Total: {bids.length + asks.length} orders
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Separate component for order book row
const OrderBookRow: React.FC<{
  entry: { price: number; quantity: number; total: number };
  type: 'bid' | 'ask';
  maxTotal: number;
}> = ({ entry, type, maxTotal }) => {
  const isAsk = type === 'ask';
  const textColor = isAsk ? 'text-red-400' : 'text-green-400';
  const depthColor = isAsk ? 'bg-red-500/20' : 'bg-green-500/20';
  const depthPosition = isAsk ? 'right-0' : 'left-0';

  return (
    <div className="grid grid-cols-12 gap-2 text-sm px-3 py-2 hover:bg-gray-800/50 rounded-lg relative group transition-colors duration-150">
      {/* Depth Bar */}
      <div 
        className={`absolute top-0 h-full ${depthColor} transition-all duration-300 ${depthPosition} rounded-lg`}
        style={{ width: `${Math.min((entry.total / maxTotal) * 100, 100)}%` }}
      />
      
      {/* Price */}
      <div className={`col-span-5 font-mono ${textColor} text-left z-10 font-medium`}>
        {formatNumber(entry.price, 2)}
      </div>
      
      {/* Size */}
      <div className="col-span-3 text-gray-400 font-mono text-right z-10">
        {formatNumber(entry.quantity, 4)}
      </div>
      
      {/* Total */}
      <div className="col-span-4 text-gray-400 font-mono text-right z-10">
        {formatNumber(entry.total, 2)}
      </div>
    </div>
  );
};

export default OrderBook;