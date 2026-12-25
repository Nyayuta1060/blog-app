import { listPosts } from "@/lib/db";
import { Itinerary } from "./itinerary";

export default async function Page() {
  const posts = await listPosts(true);
  return <Itinerary posts={posts.map(({id,title,coverImageURL}) => ({id,title,coverImageURL}))}/>;
}
