import { requireAdmin } from "@/lib/auth";
import { notFound } from "next/navigation";
import { listCategories, listPosts } from "@/lib/db";
import { PostEditor } from "../../editors";

export default async function Page({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  const post = id === "new" ? undefined : (await listPosts()).find(item => String(item.id) === id);
  if (id !== "new" && !post) notFound();
  return <PostEditor owner={await requireAdmin()} key={id} categories={await listCategories()} post={post}/>;
}
