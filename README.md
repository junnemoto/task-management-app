# タスク管理ツール

複数人で使えるタスク管理アプリケーションです。

## 機能

- ユーザー認証（サインアップ・ログイン）
- タスクの作成・編集・削除
- タスクのステータス管理（未着手・進行中・完了）
- タスクの割り当て（複数ユーザー）
- 期限設定

## 技術スタック

### バックエンド
- Node.js + Express
- TypeScript
- SQLite
- JWT認証
- bcrypt（パスワードハッシュ化）

### フロントエンド
- React
- TypeScript
- Vite
- React Router

## セットアップ

### 1. バックエンド

```bash
cd backend
npm install
npm run dev
```

バックエンドは http://localhost:3000 で起動します。

### 2. フロントエンド

別のターミナルで：

```bash
cd frontend
npm install
npm run dev
```

フロントエンドは http://localhost:5173 で起動します。

## 使い方

1. ブラウザで http://localhost:5173 にアクセス
2. 「新規登録」からアカウントを作成
3. ログイン後、タスクを作成・管理できます

## プロジェクト構造

```
my_project/
├── backend/
│   ├── src/
│   │   ├── controllers/     # ビジネスロジック
│   │   ├── middleware/      # 認証ミドルウェア
│   │   ├── routes/          # APIルート
│   │   ├── types/           # TypeScript型定義
│   │   ├── database.ts      # データベース設定
│   │   └── index.ts         # メインサーバーファイル
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── api/             # API通信
    │   ├── contexts/        # React Context
    │   ├── pages/           # ページコンポーネント
    │   ├── types/           # TypeScript型定義
    │   ├── App.tsx          # メインアプリ
    │   └── main.tsx         # エントリーポイント
    ├── package.json
    └── vite.config.ts

## API エンドポイント

### 認証
- `POST /api/auth/signup` - 新規登録
- `POST /api/auth/login` - ログイン

### タスク（要認証）
- `GET /api/tasks` - タスク一覧取得
- `GET /api/tasks/:id` - タスク詳細取得
- `POST /api/tasks` - タスク作成
- `PUT /api/tasks/:id` - タスク更新
- `DELETE /api/tasks/:id` - タスク削除
- `GET /api/users` - ユーザー一覧取得（タスク割り当て用）

## データベース

SQLiteを使用しています。データベースファイルは `backend/database.sqlite` に自動作成されます。

### テーブル構造

**users**
- id: INTEGER (PRIMARY KEY)
- username: TEXT (UNIQUE)
- email: TEXT (UNIQUE)
- password: TEXT (ハッシュ化済み)
- created_at: DATETIME

**tasks**
- id: INTEGER (PRIMARY KEY)
- title: TEXT
- description: TEXT
- status: TEXT (todo/in_progress/done)
- assigned_to: INTEGER (users.id)
- due_date: DATETIME
- created_by: INTEGER (users.id)
- created_at: DATETIME
- updated_at: DATETIME

## 開発

### バックエンドのビルド

```bash
cd backend
npm run build
npm start
```

### フロントエンドのビルド

```bash
cd frontend
npm run build
```

ビルドされたファイルは `frontend/dist` に出力されます。
