'use client';

import { useBinanceSocket } from '@/hooks/useBinanceSocket';
import OrderBook from '@/components/OrderBook';
import RecentTrades from '@/components/RecentTrades';

export default function Home() {
  const { connectionState, trades, orderBook } = useBinanceSocket();

  // Format connection status
  const getStatusColor = () => {
    switch (connectionState) {
      case 'connected': return 'bg-green-500';
      case 'connecting': return 'bg-yellow-500 animate-pulse';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-600';
    }
  };

  const getStatusText = () => {
    switch (connectionState) {
      case 'connected': return `Connected to Binance • ${trades.length} trades • ${orderBook.bids.length} bids • ${orderBook.asks.length} asks`;
      case 'connecting': return 'Connecting to Binance...';
      case 'error': return 'Connection Error - Reconnecting...';
      default: return 'Disconnected';
    }
  };

  return (
    <main className="min-h-screen bg-black p-3 sm:p-6">
      <div className="max-w-8xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2 sm:mb-3">
            Real-Time Order Book Visualizer
          </h1>
          <p className="text-gray-500 text-sm sm:text-base">Live BTC/USDT market data from Binance</p>
        </div>
        
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 sm:gap-6">
          {/* Order Book - Takes 3/5 on large screens */}
          <div className="xl:col-span-3">
            <OrderBook 
              bids={orderBook.bids}
              asks={orderBook.asks}
              connectionState={connectionState}
            />
          </div>
          
          {/* Recent Trades - Takes 2/5 on large screens (wider!) */}
          <div className="xl:col-span-2">
            <RecentTrades 
              trades={trades}
              connectionState={connectionState}
            />
          </div>
        </div>

        {/* Connection Status */}
        <div className="mt-4 sm:mt-6 text-center">
          <div className="inline-flex items-center px-4 py-2 sm:px-6 sm:py-3 rounded-full bg-gray-900 text-gray-400 border border-gray-800 text-sm sm:text-base shadow-lg">
            <div className={`w-3 h-3 rounded-full mr-3 flex-shrink-0 ${getStatusColor()}`}></div>
            <span>{getStatusText()}</span>
          </div>
        </div>
      </div>
    </main>
  );
}