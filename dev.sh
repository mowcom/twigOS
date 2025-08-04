#!/bin/bash

# TwigOS Desktop App Development Script
echo "🐕 Starting TwigOS Desktop App in development mode..."

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install Node.js first."
    exit 1
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Start in development mode with DevTools
echo "🚀 Starting development server..."
npm run dev

echo "🐕 Development mode started! DevTools will open automatically." 