# Minimal ChatGPT Widget App

OpenAI Apps SDKを使用した最小構成のChatGPTウィジェットアプリケーションです。

このアプリケーションは、MCPサーバーとReactベースのUIコンポーネントを組み合わせて、ChatGPT内で動作するインタラクティブなウィジェットを提供します。

## アーキテクチャ

```
User Prompt → ChatGPT → MCP Server (/mcp) → Widget HTML Template → React Component
                                                      ↑                      ↓
                                                      └── window.openai.callTool
```

## 前提条件

- Node.js 18以上
- npm または yarn

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. ウィジェットのビルド

Reactコンポーネントをビルドして、MCPサーバーが読み込める形式にします：

```bash
npm run build:web
```

開発中は、ファイル変更を監視して自動ビルドするwatchモードを使用できます：

```bash
npm run dev:web
```

## 実行方法

### ローカルでのテスト

#### 1. MCPサーバーの起動

```bash
npm run dev:server
```

サーバーは `http://localhost:8787/mcp` で起動します。

#### 2. Smoke Testの実行（オプション）

別のターミナルで、MCPサーバーが正しく動作しているか確認できます：

```bash
npm run smoke
```

このテストは以下を確認します：
- ツールの一覧取得
- `hello_widget` ツールの呼び出し
- リソースの一覧取得
- ウィジェットHTMLテンプレートの読み込み

### ChatGPTへの接続

#### 1. Developer Modeの有効化

ChatGPTの設定でDeveloper Modeを有効にします：
- **Settings → Apps & Connectors → Advanced settings** でDeveloper modeをON

#### 2. ローカルサーバーを公開する

ローカルサーバーをChatGPTからアクセスできるようにするため、ngrokまたはCloudflare Tunnelを使用します：

**ngrokの場合：**
```bash
ngrok http 8787
```

**Cloudflare Tunnelの場合：**
```bash
cloudflared tunnel --url http://localhost:8787
```

公開されたURL（例: `https://xxxx.ngrok.app`）をメモします。

#### 3. Connectorの作成

ChatGPTで以下の手順を実行：
1. **Settings → Connectors → Create** を開く
2. 以下の情報を入力：
   - **Connector name**: `Hello Widget`（任意の名前）
   - **Description**: `A simple hello widget demonstration`（任意の説明）
   - **Connector URL**: `https://xxxx.ngrok.app/mcp`（ngrokで取得したURL + `/mcp`）
3. **Create** をクリック

接続が成功すると、利用可能なツールの一覧が表示されます。

## 使用方法

### ChatGPTでのテスト

新しい会話を開始し、以下のようなプロンプトを試してください：

```
hello_widgetを呼んで
```

または、名前を指定して：

```
hello_widgetにnameとして"Alice"を渡して表示して
```

ウィジェットが会話内に表示され、以下の機能が利用できます：

- **Refreshボタン**: ウィジェットから直接 `hello_widget` ツールを再呼び出ししてデータを更新
- **Closeボタン**: ウィジェットを閉じる（利用可能な場合）

## プロジェクト構造

```
.
├── app/
│   ├── server/
│   │   └── src/
│   │       ├── index.ts              # MCPサーバーのメインエントリーポイント
│   │       └── widget-template.ts    # ウィジェットHTMLテンプレート生成
│   └── web/
│       ├── src/
│       │   ├── component.tsx          # Reactコンポーネント
│       │   └── openai.ts              # window.openai API用のReact hooks
│       └── dist/
│           └── component.js          # ビルド済みJavaScript（生成物）
├── scripts/
│   └── smoke.ts                       # ローカルテスト用のsmoke test
├── package.json
├── tsconfig.json
└── README.md
```

## 開発

### 開発モード

ウィジェットとサーバーの両方をwatchモードで起動する場合：

**ターミナル1:**
```bash
npm run dev:web
```

**ターミナル2:**
```bash
npm run dev:server
```

### コードの変更

- **ウィジェットの変更**: `app/web/src/` 内のファイルを編集し、`dev:web` が自動的に再ビルドします
- **サーバーの変更**: `app/server/src/` 内のファイルを編集し、`dev:server` を再起動します

## トラブルシューティング

### ウィジェットが表示されない

1. `npm run build:web` を実行して、ウィジェットがビルドされているか確認
2. MCPサーバーのログを確認してエラーがないか確認
3. ChatGPTのDeveloper Consoleでエラーを確認

### Connectorの接続に失敗する

1. ngrok/Cloudflare Tunnelが正しく動作しているか確認
2. Connector URLが `https://xxxx.ngrok.app/mcp` の形式になっているか確認（`/mcp` パスを含む）
3. MCPサーバーが起動しているか確認

### Smoke testが失敗する

1. MCPサーバーが起動しているか確認（`npm run dev:server`）
2. サーバーURLが正しいか確認（デフォルト: `http://localhost:8787/mcp`）
3. `SERVER_URL` 環境変数でカスタムURLを指定可能: `SERVER_URL=http://localhost:8787/mcp npm run smoke`

## 参考資料

- [OpenAI Apps SDK Documentation](https://developers.openai.com/apps-sdk)
- [Build your ChatGPT UI](https://developers.openai.com/apps-sdk/build/chatgpt-ui)
- [Model Context Protocol SDK](https://github.com/modelcontextprotocol/typescript-sdk)

## ライセンス

MIT

