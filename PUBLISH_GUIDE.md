# パッケージ公開手順

このガイドでは、GitHub Package Registry または GitLab Package Registry にプライベートパッケージを公開する手順を説明します。

## GitHub Package Registry への公開

### 1. package.json の設定

以下のように `publishConfig` を更新してください：

```json
{
  "name": "@YOUR_GITHUB_USERNAME/mcp-docs-server",
  "publishConfig": {
    "registry": "https://npm.pkg.github.com"
  },
  "repository": {
    "type": "git",
    "url": "https://github.com/YOUR_GITHUB_USERNAME/mcp-docs-server.git"
  }
}
```

### 2. Personal Access Token の作成

1. GitHub > Settings > Developer settings > Personal access tokens > Tokens (classic)
2. "Generate new token" をクリック
3. 以下のスコープを選択：
   - `write:packages` - パッケージの公開用
   - `read:packages` - パッケージのダウンロード用
   - `delete:packages` - パッケージの削除用（オプション）
4. トークンを生成してコピー

### 3. npm の認証設定

プロジェクトルートに `.npmrc` ファイルを作成：

```bash
# .npmrc（リポジトリには含めないこと！）
//npm.pkg.github.com/:_authToken=YOUR_GITHUB_TOKEN
@YOUR_GITHUB_USERNAME:registry=https://npm.pkg.github.com
```

**重要**: `.npmrc` を `.gitignore` に追加済みです

または、グローバルに設定：

```bash
npm login --registry=https://npm.pkg.github.com
Username: YOUR_GITHUB_USERNAME
Password: YOUR_GITHUB_TOKEN
Email: your-email@example.com
```

### 4. パッケージの公開

```bash
# ビルド
npm run build

# 公開
npm publish
```

### 5. Claude Desktop での利用設定

`.npmrc` を `~/.npmrc` に作成（ホームディレクトリ）：

```
//npm.pkg.github.com/:_authToken=YOUR_GITHUB_TOKEN
@YOUR_GITHUB_USERNAME:registry=https://npm.pkg.github.com
```

`claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "xd-system-docs": {
      "command": "npx",
      "args": ["-y", "@YOUR_GITHUB_USERNAME/mcp-docs-server"]
    }
  }
}
```

---

## GitLab Package Registry への公開

### 1. package.json の設定

以下のように `publishConfig` を更新してください：

```json
{
  "name": "@YOUR_GITLAB_GROUP/mcp-docs-server",
  "publishConfig": {
    "registry": "https://gitlab.com/api/v4/projects/PROJECT_ID/packages/npm/"
  },
  "repository": {
    "type": "git",
    "url": "https://gitlab.com/YOUR_GITLAB_GROUP/mcp-docs-server.git"
  }
}
```

**PROJECT_ID の確認方法**:
- GitLab プロジェクトページの Settings > General で確認できます

### 2. Personal Access Token または Deploy Token の作成

#### Personal Access Token の場合:

1. GitLab > Settings > Access Tokens
2. "Add new token" をクリック
3. 以下のスコープを選択：
   - `api` - フルアクセス
   - または `write_repository` + `read_repository`
4. トークンを生成してコピー

#### Deploy Token の場合（推奨）:

1. GitLab Project > Settings > Repository > Deploy tokens
2. 以下のスコープを選択：
   - `read_package_registry`
   - `write_package_registry`
3. トークンを生成してコピー

### 3. npm の認証設定

プロジェクトルートに `.npmrc` ファイルを作成：

```bash
# .npmrc（リポジトリには含めないこと！）
//gitlab.com/api/v4/projects/PROJECT_ID/packages/npm/:_authToken=YOUR_GITLAB_TOKEN
@YOUR_GITLAB_GROUP:registry=https://gitlab.com/api/v4/packages/npm/
```

または、グローバルに設定：

```bash
npm config set @YOUR_GITLAB_GROUP:registry https://gitlab.com/api/v4/packages/npm/
npm config set //gitlab.com/api/v4/projects/PROJECT_ID/packages/npm/:_authToken YOUR_GITLAB_TOKEN
```

### 4. パッケージの公開

```bash
# ビルド
npm run build

# 公開
npm publish
```

### 5. Claude Desktop での利用設定

`.npmrc` を `~/.npmrc` に作成（ホームディレクトリ）：

```
//gitlab.com/api/v4/projects/PROJECT_ID/packages/npm/:_authToken=YOUR_GITLAB_TOKEN
@YOUR_GITLAB_GROUP:registry=https://gitlab.com/api/v4/packages/npm/
```

`claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "xd-system-docs": {
      "command": "npx",
      "args": ["-y", "@YOUR_GITLAB_GROUP/mcp-docs-server"]
    }
  }
}
```

---

## 環境変数を使った安全な設定（推奨）

### GitHub の場合

```bash
# 環境変数設定
export GITHUB_TOKEN=your_github_token

# .npmrc に環境変数を使用
echo "//npm.pkg.github.com/:_authToken=\${GITHUB_TOKEN}" > .npmrc
echo "@YOUR_GITHUB_USERNAME:registry=https://npm.pkg.github.com" >> .npmrc
```

### GitLab の場合

```bash
# 環境変数設定
export GITLAB_TOKEN=your_gitlab_token
export PROJECT_ID=your_project_id

# .npmrc に環境変数を使用
echo "//gitlab.com/api/v4/projects/${PROJECT_ID}/packages/npm/:_authToken=\${GITLAB_TOKEN}" > .npmrc
echo "@YOUR_GITLAB_GROUP:registry=https://gitlab.com/api/v4/packages/npm/" >> .npmrc
```

---

## トラブルシューティング

### 公開エラー: "401 Unauthorized"

- トークンが正しく設定されているか確認
- トークンに必要な権限があるか確認
- `.npmrc` のフォーマットが正しいか確認

### npx が認証エラーになる

- ホームディレクトリの `~/.npmrc` に認証情報が設定されているか確認
- トークンの有効期限を確認

### パッケージが見つからない

- package.json の `name` が正しいスコープになっているか確認
- `publishConfig.registry` が正しいURLになっているか確認

---

## CI/CD での自動公開（参考）

### GitHub Actions の例

```yaml
name: Publish Package

on:
  push:
    tags:
      - 'v*'

jobs:
  publish:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
          registry-url: 'https://npm.pkg.github.com'
      - run: npm ci
      - run: npm run build
      - run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### GitLab CI の例

```yaml
publish:
  image: node:20
  only:
    - tags
  script:
    - npm ci
    - npm run build
    - echo "//gitlab.com/api/v4/projects/${CI_PROJECT_ID}/packages/npm/:_authToken=${CI_JOB_TOKEN}" > .npmrc
    - npm publish
```
