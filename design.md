# Telegram 骰子快三遊戲系統 - 專案架構

## 整體架構圖

```mermaid
graph TB
    subgraph "使用者介面層"
        TG[Telegram 群組]
        ADMIN[管理後台 React + Vite]
    end

    subgraph "應用層 Apps"
        BOT[Bot App<br/>grammy + TypeScript]
        API[API Server<br/>Express + TypeScript]
        SANDBOX[Sandbox App<br/>測試環境]
    end

    subgraph "核心層 Packages"
        CORE[Core Package<br/>業務邏輯]
        DB[DB Package<br/>Prisma + SQLite]
        CONFIG[Config Package<br/>環境設定]
    end

    subgraph "核心服務 Core Services"
        MS[MemberService<br/>會員管理]
        WS[WalletService<br/>錢包管理]
        GS[GameService<br/>遊戲邏輯]
        BS[BetService<br/>下注服務]
        SS[SettlementService<br/>結算服務]
        PS[PoolService<br/>彩池管理]
        CS[ConfigService<br/>設定管理]
        SM[GameStateMachine<br/>遊戲狀態機]
    end

    subgraph "資料庫 Database"
        SQLITE[(SQLite Database)]
        
        subgraph "資料表 Tables"
            T_MEMBER[Member<br/>會員]
            T_WALLET[Wallet<br/>錢包]
            T_TRANS[Transaction<br/>交易記錄]
            T_GAME[GameRound<br/>遊戲回合]
            T_BET[Bet<br/>下注記錄]
            T_POOL[Pool<br/>彩池]
            T_CONFIG[Config<br/>系統設定]
            T_COMM[CommissionRecord<br/>水錢記錄]
        end
    end

    %% 使用者互動
    TG -->|Telegram Bot API| BOT
    ADMIN -->|HTTP REST API| API

    %% 應用層依賴
    BOT --> CORE
    BOT --> DB
    BOT --> CONFIG
    API --> CORE
    API --> DB
    API --> CONFIG
    SANDBOX --> CORE
    SANDBOX --> DB

    %% 核心層依賴
    CORE --> DB
    CONFIG --> DB

    %% 核心服務
    CORE -.-> MS
    CORE -.-> WS
    CORE -.-> GS
    CORE -.-> BS
    CORE -.-> SS
    CORE -.-> PS
    CORE -.-> CS
    CORE -.-> SM

    %% 資料庫連接
    DB --> SQLITE
    SQLITE --> T_MEMBER
    SQLITE --> T_WALLET
    SQLITE --> T_TRANS
    SQLITE --> T_GAME
    SQLITE --> T_BET
    SQLITE --> T_POOL
    SQLITE --> T_CONFIG
    SQLITE --> T_COMM

    %% 資料表關聯
    T_MEMBER -.->|1:1| T_WALLET
    T_MEMBER -.->|1:N| T_TRANS
    T_MEMBER -.->|1:N| T_BET
    T_MEMBER -.->|1:N| T_COMM
    T_GAME -.->|1:N| T_BET

    style TG fill:#0088cc
    style ADMIN fill:#ff6b6b
    style BOT fill:#4ecdc4
    style API fill:#95e1d3
    style SANDBOX fill:#f9ca24
    style CORE fill:#6c5ce7
    style DB fill:#a29bfe
    style CONFIG fill:#fd79a8
    style SQLITE fill:#74b9ff
```

## Bot 應用架構

```mermaid
graph LR
    subgraph "Bot App"
        MAIN[index.ts<br/>主程式]
        
        subgraph "Handlers 指令處理"
            H_INDEX[index.ts]
            H_START[startHandler<br/>註冊會員]
            H_BALANCE[balanceHandler<br/>查詢餘額]
            H_BET[betHandler<br/>下注]
        end
        
        subgraph "Scheduler 排程"
            SCHED[GameScheduler<br/>遊戲排程器]
        end
        
        subgraph "Services 服務"
            B_MSG[MessageService<br/>訊息服務]
        end
    end

    MAIN --> H_INDEX
    MAIN --> SCHED
    H_INDEX --> H_START
    H_INDEX --> H_BALANCE
    H_INDEX --> H_BET
    SCHED --> B_MSG
    
    style MAIN fill:#4ecdc4
    style SCHED fill:#f9ca24
```

## API 服務架構

```mermaid
graph TB
    subgraph "API Server"
        API_MAIN[index.ts<br/>Express App]
        
        subgraph "Middleware 中介層"
            MW_AUTH[authMiddleware<br/>API Key 驗證]
            MW_ERROR[errorHandler<br/>錯誤處理]
        end
        
        subgraph "Routes API 路由"
            R_AUTH[authRoutes<br/>POST /login]
            R_MEMBER[memberRoutes<br/>會員管理]
            R_WALLET[walletRoutes<br/>錢包管理]
            R_GAME[gameRoutes<br/>遊戲查詢]
            R_BET[betRoutes<br/>下注記錄]
            R_POOL[poolRoutes<br/>彩池管理]
            R_CONFIG[configRoutes<br/>系統設定]
            R_SANDBOX[sandboxRoutes<br/>測試環境]
        end
    end

    API_MAIN --> MW_AUTH
    API_MAIN --> MW_ERROR
    API_MAIN --> R_AUTH
    MW_AUTH --> R_MEMBER
    MW_AUTH --> R_WALLET
    MW_AUTH --> R_GAME
    MW_AUTH --> R_BET
    MW_AUTH --> R_POOL
    MW_AUTH --> R_CONFIG
    MW_AUTH --> R_SANDBOX

    style API_MAIN fill:#95e1d3
    style MW_AUTH fill:#f9ca24
```

## 管理後台架構

```mermaid
graph TB
    subgraph "Admin Frontend"
        ADMIN_MAIN[main.tsx]
        ADMIN_APP[App.tsx<br/>路由設定]
        
        subgraph "Pages 頁面"
            P_LOGIN[LoginPage<br/>登入]
            P_MEMBER[MembersPage<br/>會員管理]
            P_WALLET[WalletsPage<br/>錢包管理]
            P_GAME[GamesPage<br/>遊戲監控]
            P_POOL[PoolPage<br/>彩池管理]
            P_CONFIG[ConfigPage<br/>系統設定]
            P_SANDBOX[SandboxPage<br/>測試環境]
        end
        
        subgraph "API Client"
            API_CLIENT[api/client.ts<br/>HTTP 請求]
        end
        
        subgraph "Components 元件"
            LAYOUT[Layout<br/>佈局元件]
        end
    end

    ADMIN_MAIN --> ADMIN_APP
    ADMIN_APP --> P_LOGIN
    ADMIN_APP --> P_MEMBER
    ADMIN_APP --> P_WALLET
    ADMIN_APP --> P_GAME
    ADMIN_APP --> P_POOL
    ADMIN_APP --> P_CONFIG
    ADMIN_APP --> P_SANDBOX
    ADMIN_APP --> LAYOUT
    
    P_LOGIN --> API_CLIENT
    P_MEMBER --> API_CLIENT
    P_WALLET --> API_CLIENT
    P_GAME --> API_CLIENT
    P_POOL --> API_CLIENT
    P_CONFIG --> API_CLIENT
    P_SANDBOX --> API_CLIENT

    style ADMIN_APP fill:#ff6b6b
    style API_CLIENT fill:#95e1d3
```

## 資料庫架構

```mermaid
erDiagram
    Member ||--o| Wallet : "has"
    Member ||--o{ Transaction : "makes"
    Member ||--o{ Bet : "places"
    Member ||--o{ CommissionRecord : "earns"
    GameRound ||--o{ Bet : "contains"
    
    Member {
        string telegramId PK
        string username
        string status
        datetime createdAt
        datetime updatedAt
    }
    
    Wallet {
        string telegramId PK-FK
        float balance
        float frozenBalance
        datetime updatedAt
    }
    
    Transaction {
        string id PK
        string telegramId FK
        string type
        float amount
        float balanceAfter
        string refId
        string note
        datetime createdAt
    }
    
    GameRound {
        string id PK
        string status
        float poolAmount
        int dice1
        int dice2
        int dice3
        int sum
        datetime startedAt
        datetime endedAt
    }
    
    Bet {
        string id PK
        string gameId FK
        string telegramId FK
        string betType
        float amount
        string result
        float winAmount
        datetime createdAt
    }
    
    Pool {
        int id PK
        float balance
        float totalCommission
        datetime updatedAt
    }
    
    Config {
        string key PK
        string value
        datetime updatedAt
    }
    
    CommissionRecord {
        string id PK
        string gameId
        string betId
        string telegramId FK
        float amount
        datetime createdAt
    }
```

## 遊戲狀態機

```mermaid
stateDiagram-v2
    [*] --> BETTING_OPEN: 開始新回合
    
    BETTING_OPEN --> BETTING_CLOSING: 倒數 10 秒
    BETTING_CLOSING --> BETTING_CLOSED: 封盤
    BETTING_CLOSED --> ROLLING: 開始擲骰
    ROLLING --> SETTLING: 擲骰完成<br/>計算結果
    SETTLING --> REST: 結算完成
    REST --> BETTING_OPEN: 休息結束
    
    note right of BETTING_OPEN
        接受下注
        玩家可以使用 /bet 指令
    end note
    
    note right of BETTING_CLOSING
        最後 10 秒警告
        仍可下注
    end note
    
    note right of BETTING_CLOSED
        停止下注
        準備擲骰
    end note
    
    note right of ROLLING
        發送 3 次 Telegram Dice
        取得骰子結果
    end note
    
    note right of SETTLING
        計算所有下注輸贏
        更新會員餘額
        更新彩池
    end note
    
    note right of REST
        短暫休息
        顯示下一局倒數
    end note
```

## 技術棧總覽

```mermaid
mindmap
  root((Telegram<br/>骰子快三))
    Backend
      Node.js + TypeScript
      grammy [Telegram Bot]
      Express [API Server]
      Prisma [ORM]
      SQLite [Database]
    Frontend
      React 18
      TypeScript
      Vite [Build Tool]
      Ant Design [UI]
      React Router
      Axios [HTTP Client]
    Monorepo
      pnpm workspaces
      3 Apps
        bot
        api
        admin
      3 Packages
        core
        db
        config
    Features
      會員管理
        註冊審核
        狀態管理
      錢包系統
        餘額管理
        凍結機制
        交易記錄
      遊戲機制
        自動排程
        狀態機
        擲骰結算
      彩池系統
        資金池
        水錢計算
```

