import { z } from "zod";

export const colors = ["blue", "orange", "purple", "green", "pink", "yellow"] as const;

export const categorySchema = z.object({
  name: z.string().trim().min(1, "名前を入力してください").max(20, "20文字以内で入力してください"),
  color: z.enum(colors),
});

export const postSchema = z.object({
  title: z.string().trim().min(1, "タイトルを入力してください").max(80, "80文字以内で入力してください"),
  content: z.string().trim().min(1, "本文を入力してください").max(10000, "10,000文字以内で入力してください"),
  coverImageURL: z.string().trim().refine(
    value => !value || /^\/covers\/[a-z-]+\.webp$/.test(value) || z.url({protocol: /^https?$/}).safeParse(value).success,
    "画像のURLを確認してください",
  ),
  categoryIds: z.array(z.number().int().positive()),
  published: z.boolean(),
});

export type CategoryInput = z.infer<typeof categorySchema>;
export type Category = CategoryInput & { id: number };
export type PostInput = z.infer<typeof postSchema>;
export type Post = PostInput & { id: number; updatedAt: string };

export function dateLabel(value: string) {
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date(value)).replaceAll("/", ".");
}
