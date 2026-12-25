import { createServerClient } from "@supabase/ssr";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const demo = process.env.NODE_ENV === "development" && process.env.BLOG_LOCAL_DEMO === "1" &&
  process.env.DATABASE_URL?.includes("@127.0.0.1:55432/postgres") === true;

export async function supabase() {
  const store = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase の環境変数を確認してください");
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(items) {
        try {
          for (const {name, value, options} of items) store.set(name,value,options);
        } catch {
          // Server Components cannot write cookies. Refresh in the proxy.
        }
      },
    },
  });
}

export const requireAdmin = cache(async function requireAdmin() {
  if (demo) return "demo";
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) redirect("/login");
  const client = await supabase();
  const { data: {user} } = await client.auth.getUser();
  if (!user?.email) redirect("/login");
  return user.id;
});
