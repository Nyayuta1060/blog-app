/* eslint-disable @next/next/no-img-element */
import { CircleCheck, ImageIcon, PencilLine } from "lucide-react";
import { dateLabel, type CategoryInput, type Category, type PostInput } from "@/lib/model";

export function Tag({ category }: { category: CategoryInput }) {
  return <span className={"tag " + category.color}>{category.name}</span>;
}

export function Status({ published }: { published: boolean }) {
  return published
    ? <span className="state live"><CircleCheck/>公開中</span>
    : <span className="state"><PencilLine/>下書き</span>;
}

export function Cover({ url }: {url: string}) {
  return <div className="cover">{url ? <img src={url} alt="" /> : <ImageIcon/>}</div>;
}

type ArticleProps = {
  article: PostInput;
  categories: Category[];
  updatedAt?: string;
};

export function ArticleBody({article, categories, updatedAt}: ArticleProps) {
  return <article className="reading">
    <h1>{article.title.trim() || "無題の記事"}</h1>
    <div className="tags">
      {updatedAt && <time>{dateLabel(updatedAt)}</time>}
      {categories.filter(cat => article.categoryIds.includes(cat.id)).map(cat => <Tag key={cat.id} category={cat}/>)}
    </div>
    {article.coverImageURL && <Cover url={article.coverImageURL}/>}
    <p>{article.content.trim() || "本文がありません"}</p>
  </article>;
}
