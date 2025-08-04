#!/bin/bash

# TwigOS Desktop App Build Script
echo "🐕 Building TwigOS Desktop App..."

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

# Build for current platform
echo "🔨 Building for current platform..."
npm run build

echo "✅ Build complete! Check the 'dist' folder for your app."
echo "🐕 Woof! Your TwigOS desktop app is ready!" 