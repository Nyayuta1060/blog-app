import { notFound } from "next/navigation";
import { listCategories } from "@/lib/db";
import { CategoryEditor } from "../../editors";

export default async function Page({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  const categories = await listCategories();
  const category = categories.find(item => String(item.id) === id);
  if (id !== "new" && !category) notFound();
  return <CategoryEditor key={id} categories={categories} category={category}/>;
}
