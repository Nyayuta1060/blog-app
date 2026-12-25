"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, ArrowUpRight, FileText, Tags, Settings2, UserRound } from "lucide-react";

export default function Header() {
  const path = usePathname();
  const admin = path.startsWith("/admin/");
  return <header><div className="bar">
    <Link className="logo" href={admin ? "/admin/posts" : "/"}>
      <svg viewBox="0 0 44 36" width="44" height="36" aria-hidden="true">
        <circle cx="31" cy="9" r="6" fill="#f4a859"/>
        <path fill="#118479" d="M1 31 15 6q1.6-3 3.4 0L32 31h-7L16.5 16 8 31Z"/>
        <path fill="#11534f" d="M12 31 23.5 13q1.5-2.5 3.2 0L43 31h-8L25 20l-6.5 11Z"/>
      </svg>TabiLog
    </Link>
    <nav>
      {admin ? <>
        <Link href="/admin/posts" aria-current={path.startsWith("/admin/posts") ? "page" : undefined}><FileText/>投稿記事</Link>
        <Link href="/admin/categories" aria-current={path.startsWith("/admin/categories") ? "page" : undefined}><Tags/>カテゴリ</Link>
      </> : <>
        <Link href="/" aria-current={path === "/" ? "page" : undefined}><FileText/>記事一覧</Link>
        <Link className="trip-link" href="/trip" aria-current={path === "/trip" ? "page" : undefined}><Bookmark/>旅のしおり</Link>
        <Link href="/about" aria-current={path === "/about" ? "page" : undefined}><UserRound/>このブログについて</Link>
      </>}
    </nav>
    <Link className="switch" href={admin ? "/" : "/admin/posts"}>
      {admin ? <>ブログを見る<ArrowUpRight/></> : <><Settings2/>管理画面</>}
    </Link>
    {admin && process.env.NEXT_PUBLIC_SUPABASE_URL && <form action="/logout" method="post"><button className="logout">ログアウト</button></form>}
    <Link className="avatar" href="/about" aria-label="プロフィール" />
  </div></header>;
}
