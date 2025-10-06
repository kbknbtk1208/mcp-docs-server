# Express コーディング規約

## プロジェクト構成

### ディレクトリ構造

```
src/
  controllers/    # リクエストハンドラー
  services/       # ビジネスロジック
  repositories/   # データアクセス層
  middlewares/    # カスタムミドルウェア
  routes/         # ルート定義
  models/         # データモデル
  types/          # 型定義
  utils/          # ユーティリティ関数
```

## ルーティング

### RESTful API設計

- HTTPメソッドを適切に使用すること
  - GET: リソースの取得
  - POST: リソースの作成
  - PUT/PATCH: リソースの更新
  - DELETE: リソースの削除

```typescript
// routes/users.ts
import { Router } from 'express';
import { UserController } from '../controllers/UserController';

const router = Router();

router.get('/users', UserController.list);
router.get('/users/:id', UserController.get);
router.post('/users', UserController.create);
router.put('/users/:id', UserController.update);
router.delete('/users/:id', UserController.delete);

export default router;
```

## エラーハンドリング

### 統一的なエラー処理

- カスタムエラークラスを定義すること
- エラーハンドリングミドルウェアで一元管理すること

```typescript
// middlewares/errorHandler.ts
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  console.error(err);

  if (err instanceof ValidationError) {
    return res.status(400).json({ error: err.message });
  }

  if (err instanceof NotFoundError) {
    return res.status(404).json({ error: err.message });
  }

  return res.status(500).json({ error: 'Internal Server Error' });
};
```

## バリデーション

- リクエストボディのバリデーションは必須
- バリデーションライブラリ（例: zod, joi）を使用すること

```typescript
import { z } from 'zod';

const createUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  age: z.number().int().positive().optional(),
});

export const createUser = async (req: Request, res: Response) => {
  const validated = createUserSchema.parse(req.body);
  // ...
};
```

## セキュリティ

- 環境変数で機密情報を管理すること
- CORS設定を適切に行うこと
- レート制限を実装すること
- 入力値のサニタイゼーションを行うこと
