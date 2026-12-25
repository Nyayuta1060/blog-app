import { listCategories, listPosts } from "@/lib/db";
import { CategoryList } from "../lists";

export default async function Page() {
  return <CategoryList categories={await listCategories()} posts={await listPosts()} />;
}
