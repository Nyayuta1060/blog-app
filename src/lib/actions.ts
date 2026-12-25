"use server";

import { prisma } from "./prisma";
import { requireAdmin } from "./auth";
import { categorySchema, postSchema, type CategoryInput, type PostInput } from "./model";
import { revalidatePath } from "next/cache";

export async function savePost(id: number | null, values: PostInput) {
  await requireAdmin();
  const result = postSchema.safeParse(values);
  if (!result.success) return "入力内容を確認してください";
  const {categoryIds,...data} = result.data;
  const links = [...new Set(categoryIds)].map(id => ({id}));
  try {
    if (id === null) await prisma.post.create({data:{...data,categories:{connect:links}}});
    else await prisma.post.update({where:{id},data:{...data,categories:{set:links}}});
  } catch {
    return "保存できませんでした。記事とカテゴリを確認してください";
  }
  revalidatePath("/", "layout");
}

export async function saveCategory(id: number | null, values: CategoryInput) {
  await requireAdmin();
  const result = categorySchema.safeParse(values);
  if (!result.success) return "入力内容を確認してください";
  const data = result.data;
  try {
    const existing = await prisma.category.findFirst({
      where:{name:{equals:data.name,mode:"insensitive"}},
    });
    if (existing && existing.id !== id) return "同じ名前のカテゴリがあります";
    if (id === null) await prisma.category.create({data});
    else await prisma.category.update({where:{id},data});
  } catch {
    return "保存できませんでした。カテゴリ名を確認してください";
  }
  revalidatePath("/", "layout");
}

export async function removeItem(kind: "posts" | "categories", id: number) {
  await requireAdmin();
  if (kind === "posts") await prisma.post.deleteMany({where:{id}});
  if (kind === "categories") await prisma.category.deleteMany({where:{id}});
  revalidatePath("/", "layout");
}

export async function addCategoryToPosts(categoryId: number, postIds: number[]) {
  await requireAdmin();
  const ids = Array.isArray(postIds) ? [...new Set(postIds)] : [];
  if (!Number.isSafeInteger(categoryId) || categoryId <= 0 || !ids.length ||
      !ids.every(id => Number.isSafeInteger(id) && id > 0)) {
    return {error:"記事とカテゴリを選択してください"};
  }
  let count: number;
  try {
    count = await prisma.$transaction(async tx => {
      const category = await tx.category.findUniqueOrThrow({
        where: {id: categoryId},
        select: {posts: {where: {id: {in: ids}}, select: {id: true}}},
      });
      const existing = new Set(category.posts.map(post => post.id));
      const connect = ids.filter(id => !existing.has(id)).map(id => ({id}));
      if (connect.length) {
        await tx.category.update({where: {id: categoryId}, data: {posts: {connect}}});
      }
      return connect.length;
    });
  } catch {
    return {error:"追加できませんでした。一覧を更新して記事とカテゴリを確認してください。"};
  }
  revalidatePath("/", "layout");
  return {count};
}
