# Real-Time Order Book Visualizer

A high-performance, real-time cryptocurrency order book built with Next.js, TypeScript, and Tailwind CSS. Connects directly to Binance WebSocket API for live BTC/USDT market data.

![Order Book Demo](https://img.shields.io/badge/Live-Demo-brightgreen)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38B2AC)

## 🚀 Live Demo

[https://order-book-visualizer-i3ibrmsd6-mr-xyzs-projects-aa87437d.vercel.app](https://order-book-visualizer-i3ibrmsd6-mr-xyzs-projects-aa87437d.vercel.app)

## 📋 Assignment Requirements Met

### ✅ Core Requirements
- **Real-time WebSocket Connection** to Binance API
- **Order Book Visualization** with bids/asks and depth charts
- **Recent Trades** with directional highlighting
- **High-performance** UI with no lag on high-frequency data

### ✅ Technical Implementation
- **Next.js 14** with App Router and TypeScript
- **Custom WebSocket Hook** with reconnection logic
- **Efficient State Management** using React hooks
- **Professional UI** with Tailwind CSS
- **Mobile-responsive** design

## 🛠 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Hooks + Zustand patterns
- **Real-time Data**: Binance WebSocket API
- **Deployment**: Vercel

## 📦 Installation & Setup

```bash
# Clone the repository
git clone https://github.com/piyush0028/order-book-visualizer.git
cd order-book-visualizer

# Install dependencies
npm install

# Run development server
npm run dev