import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { categories, posts } from "../src/lib/seed";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString:process.env.DIRECT_URL || process.env.DATABASE_URL }),
});

async function seed() {
  await prisma.$transaction(async tx => {
    if (await tx.post.count() || await tx.category.count()) {
      console.log("既存データがあるためサンプルの追加をスキップしました");
      return;
    }
    const items: {id: number}[] = [];
    for (const data of categories) items.push(await tx.category.create({data}));
    for (const [index, [title, photo, ids, published, content]] of posts.entries()) {
      await tx.post.create({data: {
        title, content, published, coverImageURL: "/covers/" + photo + ".webp",
        updatedAt: new Date(Date.UTC(2026, 11, 22 - index * 2)),
        categories: {connect: ids.map(id => ({id:items[id - 1].id}))},
      }});
    }
  }, {maxWait:30000, timeout:90000});
}

seed().finally(() => prisma.$disconnect());
