import { listCategories, listPosts } from "@/lib/db";
import { PostList } from "../lists";

export default async function Page() {
  return <PostList categories={await listCategories()} posts={await listPosts()} />;
}
