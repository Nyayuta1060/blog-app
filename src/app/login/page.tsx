import { redirect } from "next/navigation";
import { demo, supabase } from "@/lib/auth";

export default async function Login({searchParams}: {searchParams: Promise<{error?: string}>}) {
  if (demo) redirect("/admin/posts");
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return <section className="panel fields login">
      <h1>管理者ログイン</h1>
      <p>Supabase Auth の設定が必要です。第10回講義の「4.7」に沿って、.env にプロジェクトURLと Publishable key を設定してください。</p>
    </section>;
  }
  const {error} = await searchParams;
  async function login(form: FormData) {
    "use server";
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    const client = await supabase();
    const result = await client.auth.signInWithPassword({email,password});
    if (result.error) redirect("/login?error=1");
    redirect("/admin/posts");
  }
  return <form action={login} className="panel fields login">
    <h1>管理者ログイン</h1>
    <label>メールアドレス<input required name="email" type="email" autoComplete="email"/></label>
    <label>パスワード<input required name="password" type="password" autoComplete="current-password"/></label>
    {error && <p role="alert">メールアドレスとパスワードを確認してください</p>}
    <button className="primary">ログイン</button>
  </form>;
}
