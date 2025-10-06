# React コーディング規約

## コンポーネント設計

### 関数コンポーネントの使用

- クラスコンポーネントではなく、関数コンポーネントを使用すること
- Hooksを活用してステート管理とライフサイクル処理を実装すること

```typescript
// Good
export const UserProfile: React.FC<Props> = ({ userId }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    fetchUser(userId).then(setUser);
  }, [userId]);

  return <div>{user?.name}</div>;
};
```

### Props の型定義

- すべてのPropsに対して型定義を行うこと
- Propsインターフェースは明確な名前を付けること（例: `UserProfileProps`）

```typescript
interface UserProfileProps {
  userId: string;
  onUpdate?: (user: User) => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ userId, onUpdate }) => {
  // ...
};
```

## ステート管理

### 適切なHooksの選択

- ローカルステートには `useState` を使用
- 複雑なステートロジックには `useReducer` を使用
- グローバルステートには Context API または状態管理ライブラリを使用

### パフォーマンス最適化

- 不要な再レンダリングを防ぐため、`useMemo` と `useCallback` を適切に使用すること
- 大きなリストのレンダリングには仮想化を検討すること

## ディレクトリ構成

```
src/
  components/
    common/       # 共通コンポーネント
    features/     # 機能別コンポーネント
  hooks/          # カスタムフック
  contexts/       # Contextプロバイダー
  types/          # 型定義
```

## テスト

- すべてのコンポーネントに対してユニットテストを作成すること
- Testing Libraryを使用してユーザー視点でのテストを実装すること
