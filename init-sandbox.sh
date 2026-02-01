#!/bin/bash
# Sandbox 資料庫初始化腳本

echo "🔧 初始化 Sandbox 資料庫..."

# 設定環境變數
export SANDBOX_MODE=true
export DATABASE_URL="file:./sandbox.db"

# 執行 Prisma db push
cd packages/db
npx prisma db push --accept-data-loss

echo "✅ Sandbox 資料庫初始化完成！"
echo "📍 位置: packages/db/prisma/sandbox.db"
