# データベース設計ガイドライン

## 命名規則

### テーブル名

- 小文字のスネークケースを使用すること
- 複数形を使用すること（例: `users`, `order_items`）

### カラム名

- 小文字のスネークケースを使用すること
- 明確で説明的な名前を使用すること
- 主キーは `id` とすること
- 外部キーは `{参照テーブル名}_id` の形式を使用すること（例: `user_id`）

### インデックス名

- `idx_{テーブル名}_{カラム名}` の形式を使用すること

## データ型

### 適切なデータ型の選択

- 文字列: `VARCHAR(n)` または `TEXT`
- 整数: `INTEGER`, `BIGINT`
- 真偽値: `BOOLEAN`
- 日時: `TIMESTAMP WITH TIME ZONE`（タイムゾーン情報を含める）
- JSON: `JSONB`（PostgreSQLの場合）

## 制約

### 必須の制約

- 主キー制約を全てのテーブルに設定すること
- NOT NULL制約を適切に設定すること
- 外部キー制約を設定すること
- ユニーク制約を必要に応じて設定すること

```sql
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE posts (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  content TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_posts_user_id ON posts(user_id);
```

## マイグレーション

- すべてのスキーマ変更はマイグレーションファイルで管理すること
- マイグレーションファイルには up/down の両方を実装すること
- マイグレーションファイル名にタイムスタンプを含めること

## パフォーマンス

### インデックス戦略

- 頻繁に検索されるカラムにインデックスを作成すること
- 外部キーには必ずインデックスを作成すること
- 複合インデックスは適切な順序で作成すること

### クエリ最適化

- N+1問題を避けること（適切なJOINまたはEager Loadingを使用）
- 必要なカラムのみをSELECTすること
- ページネーションを実装すること

## トランザクション

- データの整合性が重要な処理では必ずトランザクションを使用すること
- トランザクションのスコープは最小限にすること
