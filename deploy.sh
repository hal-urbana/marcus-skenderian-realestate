#!/bin/bash

echo "🚀 Starting Marcus Skendarian Real Estate..."

# Start API server in background
echo "📦 Starting API server on port 3001..."
cd api-server
npm install --silent
node index.js &
API_PID=$!

# Start Next.js app
echo "🎨 Starting Next.js app on port 3000..."
cd ..
npm install --silent
npm run dev &
NEXT_PID=$!

echo "✅ Servers running!"
echo ""
echo "  API: http://localhost:3001"
echo "  App: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop all servers"

trap "kill $API_PID $NEXT_PID 2>/dev/null" EXIT

wait