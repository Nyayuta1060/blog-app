import { prisma } from "./prisma";
import { requireAdmin } from "./auth";
import type { Category, Post } from "./model";
import { categorySchema } from "./model";

export async function listCategories(): Promise<Category[]> {
  const rows = await prisma.category.findMany({orderBy:{id:"asc"}});
  return rows.map(row => ({id:row.id,...categorySchema.parse(row)}));
}

export async function listPosts(publishedOnly = false): Promise<Post[]> {
  if (!publishedOnly) await requireAdmin();
  const rows = await prisma.post.findMany({
    where: publishedOnly ? {published:true} : {},
    include:{categories:{select:{id:true},orderBy:{id:"asc"}}},
    orderBy:[{updatedAt:"desc"},{id:"desc"}],
  });
  return rows.map(({categories,updatedAt,...post}) => ({
    ...post, updatedAt:updatedAt.toISOString(), categoryIds:categories.map(c => c.id),
  }));
}
