#!/bin/bash

echo "========================================="
echo "启动 LiveChat 项目"
echo "========================================="
echo ""

echo "停止旧的服务进程..."
pkill -f "npm run dev" 2>/dev/null || true
pkill -f "node src/index.js" 2>/dev/null || true
sleep 2

echo ""
echo "启动后端服务..."
cd /Users/pengmaobo/Desktop/livechat/server
npm run dev &
BACKEND_PID=$!
echo "后端服务 PID: $BACKEND_PID"

sleep 3

echo ""
echo "启动前端服务..."
cd /Users/pengmaobo/Desktop/livechat/client
npm run dev &
FRONTEND_PID=$!
echo "前端服务 PID: $FRONTEND_PID"

echo ""
echo "========================================="
echo "服务启动完成！"
echo "========================================="
echo ""
echo "前端服务: http://localhost:5174/"
echo "后端服务: http://localhost:3000/"
echo ""
echo "按 Ctrl+C 停止所有服务"
echo "========================================="

wait $BACKEND_PID $FRONTEND_PID
