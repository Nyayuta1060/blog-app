import { BookmarkPost } from "./trip/itinerary";
import Link from "next/link";
import { listCategories, listPosts } from "@/lib/db";
import { dateLabel } from "@/lib/model";
import { Cover, Tag } from "./ui";

export default async function Home() {
  const categories = await listCategories();
  const posts = await listPosts(true);
  return <>
    <div className="heading"><h1>記事一覧</h1></div>
    <div className="gallery">
      {posts.map(post => <article className="panel" key={post.id}>
        <Link href={"/posts/" + post.id}>
          <Cover url={post.coverImageURL}/>
          <section>
            <time>{dateLabel(post.updatedAt)}</time>
            <h2>{post.title}</h2>
            <div className="tags">{post.categoryIds.map(id => <Tag key={id} category={categories.find(c => c.id === id)!}/>)}</div>
          </section>
        </Link>
        <BookmarkPost id={post.id} title={post.title}/>
      </article>)}
    </div>
    {!posts.length && <p className="empty">公開中の記事はありません</p>}
  </>;
}
