# 🎲 Telegram 骰子快三遊戲系統

一個完整的 Telegram Bot 骰子快三遊戲系統，包含遊戲 Bot、API 後端、以及管理後台。

## 📋 系統特色

- ✅ **完整的遊戲流程** - 自動化的開盤、下注、擲骰、結算循環
- ✅ **會員管理** - 審核制度、狀態管理
- ✅ **錢包系統** - 交易記錄追蹤、餘額管理
- ✅ **彩池機制** - 自動計算輸贏、資金流動
- ✅ **管理後台** - React + Ant Design 現代化介面
- ✅ **Monorepo 架構** - 程式碼共用、易於維護

## 🏗️ 專案結構

```
telegram-ks-game/
├─ apps/
│  ├─ bot/          # Telegram Bot (grammY)
│  ├─ api/          # API Server (Express)
│  └─ admin/        # Admin Dashboard (React + Vite)
├─ packages/
│  ├─ core/         # 核心業務邏輯
│  ├─ db/           # Prisma + SQLite
│  └─ config/       # 設定管理
```

## 🚀 快速開始

### 1. 環境需求

- Node.js 18+
- pnpm (推薦) 或 npm

### 2. 安裝依賴

```bash
# 安裝 pnpm (如果尚未安裝)
npm install -g pnpm

# 安裝所有依賴
pnpm install
```

### 3. 設定環境變數

複製 `.env.example` 為 `.env` 並填入您的設定：

```bash
cp .env.example .env
```

編輯 `.env` 檔案：

```env
# Telegram Bot Configuration
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_GAME_GROUP_ID=your_group_id_here

# API Configuration
API_PORT=3000
API_KEY=your_api_key_here

# Admin Dashboard
VITE_API_URL=http://localhost:3000
VITE_API_KEY=your_api_key_here

# Database
DATABASE_URL=file:./dev.db

# Game Settings
BETTING_DURATION_SEC=60
REST_DURATION_SEC=10
INITIAL_POOL_AMOUNT=10000
```

### 4. 初始化資料庫

```bash
# 生成 Prisma Client
pnpm db:generate

# 執行 migration
pnpm db:migrate
```

### 5. 啟動服務

```bash
# 啟動 Bot
pnpm dev:bot

# 啟動 API (另一個終端)
pnpm dev:api

# 啟動 Admin Dashboard (另一個終端)
pnpm dev:admin
```

## 📱 如何取得 Telegram Bot Token

1. 在 Telegram 搜尋 `@BotFather`
2. 發送 `/newbot` 建立新 Bot
3. 依照指示設定 Bot 名稱
4. 複製取得的 Token 到 `.env` 檔案

## 🎮 遊戲玩法

### 下注類型

- **大** - 點數 11-17（不含豹子）賠率 1:1
- **小** - 點數 4-10（不含豹子）賠率 1:1
- **豹子** - 三個骰子相同，賠率 1:10
- **和值** - 指定點數總和（3-18），賠率依照點數不同

### 遊戲流程

1. **開盤** - Bot 發送開盤通知，開始接受下注
2. **下注** - 玩家使用 `/bet <類型> <金額>` 下注
3. **封盤** - 倒數 10 秒提醒，之後停止接受下注
4. **擲骰** - Bot 發送 3 次 Telegram Dice
5. **結算** - 自動計算輸贏，更新餘額
6. **休息** - 短暫休息後開始下一局

## 🎯 Bot 指令

- `/start` - 註冊成為會員（需等待審核）
- `/balance` - 查詢餘額
- `/bet <類型> <金額>` - 下注

範例：
```
/bet 大 100
/bet 小 50
/bet 豹子 20
/bet 和值10 30
```

## 🖥️ 管理後台功能

訪問 `http://localhost:5173` 進入管理後台

### 會員管理
- 查看待審核會員
- 審核通過/停權會員
- 查看會員餘額

### 錢包管理
- 調整會員餘額
- 查看交易記錄
- 手動增加/扣除餘額

### 遊戲監控
- 即時查看當前遊戲狀態
- 查看當前下注清單
- 查看遊戲歷史記錄
- 監控彩池餘額

### 系統設定
- 調整彩池金額
- 設定遊戲參數
- 配置 Bot Token 和群組 ID

## 🔧 開發指令

```bash
# 安裝依賴
pnpm install

# 開發模式
pnpm dev:bot      # 啟動 Bot
pnpm dev:api      # 啟動 API
pnpm dev:admin    # 啟動 Admin

# 資料庫
pnpm db:generate  # 生成 Prisma Client
pnpm db:migrate   # 執行 migration
pnpm db:studio    # 開啟 Prisma Studio

# 建置
pnpm build        # 建置所有專案
```

## 📦 技術棧

### Backend
- **Node.js** + **TypeScript**
- **Prisma** - ORM
- **SQLite** - 資料庫
- **grammY** - Telegram Bot 框架
- **Express** - API 伺服器

### Frontend
- **React 18** + **TypeScript**
- **Vite** - 建置工具
- **Ant Design** - UI 框架
- **React Router** - 路由
- **Axios** - HTTP 客戶端

### Monorepo
- **pnpm workspaces** - 套件管理

## 🗄️ 資料庫結構

- **Member** - 會員資料
- **Wallet** - 錢包餘額
- **Transaction** - 交易記錄（所有金額變動）
- **GameRound** - 遊戲回合
- **Bet** - 下注記錄
- **Pool** - 彩池
- **Config** - 系統設定

## 🔐 安全性

- ✅ 所有金額變動透過 Transaction 記錄
- ✅ 使用資料庫 Transaction 確保 ACID
- ✅ API Key 認證
- ✅ 會員審核機制
- ✅ Telegram Dice 官方 API（無法作弊）

## 📝 注意事項

1. **首次使用** - 需要先初始化彩池，在管理後台的「系統設定」頁面進行
2. **群組設定** - Bot 需要加入遊戲群組，並取得群組 ID
3. **權限設定** - Bot 需要有發送訊息和發送骰子的權限
4. **資料備份** - SQLite 資料庫檔案建議定期備份

## 🚀 部署建議

### 開發環境
- 使用 `pnpm dev:*` 指令
- SQLite 檔案在專案目錄
- Bot 使用 long polling

### 生產環境
- 使用 PM2 管理 process
- 定期備份 SQLite 檔案
- Bot 使用 webhook
- Nginx reverse proxy
- 環境變數使用 `.env.production`

## 📄 授權

MIT License

## 🤝 貢獻

歡迎提交 Issue 和 Pull Request！

---

**祝您遊戲愉快！🎲**
