# TabiLog

旅行や日々の写真を記録するブログです。管理画面ではカテゴリと投稿記事を作成・編集・削除できます。公開中の記事はトップページと記事詳細に表示されます。

## Supabase で動かす

Node.js 24 と npm を使用します。課題用の新しい Supabase プロジェクトを用意し、Authentication → Users から管理者を1人作成してください。このアプリではログインできるユーザー全員が記事を管理できます。管理者の作成後に、Sign In / Providers の Allow new users to sign up をオフにします。

```bash
npm ci
```

プロジェクト直下に `.env` を作成してください。授業の接続情報を使う場合は次の4項目を指定します。

```dotenv
DATABASE_URL=""
DIRECT_URL=""
NEXT_PUBLIC_SUPABASE_URL=""
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=""
```

| 変数 | 設定値 |
| --- | --- |
| DATABASE_URL | アプリの接続先。Transaction pooler（6543）または Session pooler（5432） |
| DIRECT_URL | マイグレーションの接続先。Session pooler（5432）を使用。DATABASE_URL が同じ接続先なら省略可 |
| NEXT_PUBLIC_SUPABASE_URL | プロジェクト URL |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Publishable key |

```bash
npm run db:setup
npm run dev
```

初回の db:setup で Prisma のマイグレーションを適用し、記事とカテゴリが両方空の場合にサンプルを追加します。データベースへのアクセスはサーバーの Prisma 経由で行います。作成する3テーブルは RLS を有効にしています。

[ログイン](http://localhost:3000/login) で管理者のメールアドレスと Auth のパスワードを入力します。

| 画面 | URL |
| --- | --- |
| 投稿記事一覧 | [/admin/posts](http://localhost:3000/admin/posts) |
| 記事の編集 | 一覧でタイトルまたは鉛筆のアイコンを選択 |
| カテゴリ一覧 | [/admin/categories](http://localhost:3000/admin/categories) |
| 公開ブログ | [トップページ](http://localhost:3000/) |

## ローカルで試す

`npm run demo` で開発用 PostgreSQL と Next.js が起動します。[管理画面](http://127.0.0.1:3000/admin/posts) を直接開けます。データは .demo-db-v1 に保存され、Supabase とは独立しています。終了は Ctrl+C です。

## 動作確認

`npm run lint` で ESLint、`npm run build` で型チェックと本番ビルドを実行できます。

サンプル記事の写真素材は [Unsplash](https://unsplash.com/) を使用しています。
