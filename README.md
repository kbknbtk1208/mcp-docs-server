# XD System MCP Documentation Server

XDシステムの開発において、コーディングエージェントに各種ドキュメントを提供するMCPサーバーです。

## 概要

このMCPサーバーは、Model Context Protocol (MCP) を使用して、XDシステムのコーディング規約やガイドラインをAIコーディングアシスタントに提供します。

## 特徴

- 📚 **ドキュメント管理**: Markdown形式のドキュメントをMCPリソースとして提供
- 🔧 **ツール提供**: ドキュメント取得・一覧表示のための便利なツール
- 🚀 **簡単セットアップ**: npxで即座に利用可能
- 🔄 **自動更新**: 最新のドキュメントを常に取得

## インストール

### npx経由（推奨）

```bash
npx @xd-system/mcp-docs-server
```

### ローカルインストール

```bash
npm install -g @xd-system/mcp-docs-server
```

## 使い方

### Claude Desktop での設定

`claude_desktop_config.json` に以下の設定を追加：

```json
{
  "mcpServers": {
    "xd-system-docs": {
      "command": "npx",
      "args": ["-y", "@xd-system/mcp-docs-server"]
    }
  }
}
```

### ローカル開発での設定

```json
{
  "mcpServers": {
    "xd-system-docs": {
      "command": "node",
      "args": ["path/to/mcp-docs-server/dist/index.js"]
    }
  }
}
```

## 利用可能な機能

### リソース

- `docs://index.md` - ドキュメントインデックス
- `docs://{path}` - 任意のドキュメントファイル

### ツール

#### `get_document`

特定のドキュメントファイルの内容を取得します。

**パラメータ:**
- `path` (string): ドキュメントのパス（例: "coding-rules/react.md"）

**使用例:**
```typescript
{
  "name": "get_document",
  "arguments": {
    "path": "coding-rules/react.md"
  }
}
```

#### `list_documents`

利用可能なドキュメント一覧を取得します。

**使用例:**
```typescript
{
  "name": "list_documents",
  "arguments": {}
}
```

## ドキュメント構成

```
documents/
├── index.md                    # メインインデックス
└── coding-rules/              # コーディング規約
    ├── react.md              # React開発規約
    ├── express.md            # Express開発規約
    └── database.md           # データベース設計ガイドライン
```

## 開発

### セットアップ

```bash
git clone https://github.com/xd-system/mcp-docs-server.git
cd mcp-docs-server
npm install
```

### ビルド

```bash
npm run build
```

### 開発モード

```bash
npm run dev
```

### パッケージの公開

GitHub/GitLab のプライベートレジストリへの公開手順は [PUBLISH_GUIDE.md](PUBLISH_GUIDE.md) を参照してください。

### ドキュメントの追加

1. `documents/` ディレクトリに新しいMarkdownファイルを追加
2. `documents/index.md` を更新して新しいドキュメントを参照
3. ビルドして公開

```bash
npm run build
npm publish
```

## 技術スタック

- **Model Context Protocol SDK**: [@modelcontextprotocol/sdk](https://github.com/modelcontextprotocol/typescript-sdk)
- **TypeScript**: 型安全な開発
- **Zod**: スキーマ検証

## ライセンス

MIT

## 貢献

プルリクエストを歓迎します。大きな変更の場合は、まずissueを開いて変更内容を議論してください。

## サポート

問題が発生した場合は、[GitHub Issues](https://github.com/xd-system/mcp-docs-server/issues) で報告してください。
