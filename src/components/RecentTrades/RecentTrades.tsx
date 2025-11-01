'use client';

import { RecentTradesProps, Trade } from '@/types';
import { useEffect, useState } from 'react';
import { formatNumber, formatTime } from '@/utils/format';

const RecentTrades: React.FC<RecentTradesProps> = ({ trades, connectionState }) => {
  const [localTrades, setLocalTrades] = useState<Trade[]>(trades);

  // Update local trades when new trades come in
  useEffect(() => {
    setLocalTrades(trades);
  }, [trades]);

  if (connectionState !== 'connected') {
    return (
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 h-[650px] shadow-2xl">
        <h2 className="text-xl font-semibold text-white mb-4">Recent Trades</h2>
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
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-white">Recent Trades</h2>
        <div className="text-sm text-gray-500 bg-gray-800 px-3 py-1 rounded-lg border border-gray-700">
          {trades.length} total
        </div>
      </div>
      
      {/* Trades Header */}
      <div className="grid grid-cols-12 gap-3 text-sm text-gray-500 mb-4 px-3 font-medium">
        <div className="col-span-5">Price (USDT)</div>
        <div className="col-span-4 text-right">Amount (BTC)</div>
        <div className="col-span-3 text-right">Time</div>
      </div>

      {/* Trades List */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {localTrades.slice(0, 50).map((trade) => (
          <TradeRow 
            key={trade.id} 
            trade={trade}
          />
        ))}
        
        {localTrades.length === 0 && (
          <div className="text-center text-gray-600 py-8 text-lg">
            Waiting for trade data...
          </div>
        )}
      </div>

      {/* Summary */}
      {localTrades.length > 0 && (
        <div className="mt-4 text-xs text-gray-600 text-center pt-3 border-t border-gray-800">
          Showing {Math.min(localTrades.length, 50)} most recent trades
        </div>
      )}
    </div>
  );
};

// Separate component for trade row with flash animation
const TradeRow: React.FC<{ 
  trade: Trade;
}> = ({ trade }) => {
  const [isNew, setIsNew] = useState(true);

  useEffect(() => {
    setIsNew(true);
    const timer = setTimeout(() => setIsNew(false), 500);
    return () => clearTimeout(timer);
  }, [trade.id]);

  const bgColor = trade.isBuyerMaker 
    ? 'bg-red-500/10 border-l-4 border-red-500' 
    : 'bg-green-500/10 border-l-4 border-green-500';

  const textColor = trade.isBuyerMaker ? 'text-red-400' : 'text-green-400';

  return (
    <div className={`grid grid-cols-12 gap-3 text-sm px-4 py-3 rounded-r-xl transition-all duration-300 ${
      isNew ? 'scale-[1.02] brightness-125 shadow-lg' : ''
    } ${bgColor}`}>
      <div className={`col-span-5 font-mono ${textColor} font-medium`}>
        {formatNumber(trade.price, 2)}
      </div>
      <div className="col-span-4 text-gray-400 font-mono text-right">
        {formatNumber(trade.quantity, 4)}
      </div>
      <div className="col-span-3 text-gray-500 font-mono text-right text-sm">
        {formatTime(trade.timestamp)}
      </div>
    </div>
  );
};

export default RecentTrades;