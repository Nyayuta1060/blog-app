import { BookmarkPost } from "../../trip/itinerary";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { listCategories, listPosts } from "@/lib/db";
import { ArticleBody } from "../../ui";
export default async function Article({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  const post = (await listPosts(true)).find(entry => String(entry.id) === id);
  if (!post) notFound();
  const categories = await listCategories();
  return <div className="reading">
    <div className="heading">
      <Link className="back" href="/"><ArrowLeft/>記事一覧に戻る</Link>
      <BookmarkPost id={post.id} title={post.title}/>
    </div>
    <ArticleBody article={post} categories={categories} updatedAt={post.updatedAt}/>
  </div>;
}
