"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Save as SaveIcon } from "lucide-react";
import { categorySchema, colors, postSchema, type Category, type CategoryInput, type Post, type PostInput } from "@/lib/model";
import { saveCategory, savePost } from "@/lib/actions";
import { Cover, Tag } from "../ui";
import { PhotoPicker, Preview, Recovery } from "./writing-tools";
import { Remove } from "./controls";

function Back({category = false}: {category?: boolean}) {
  return <Link className="back" href={category ? "/admin/categories" : "/admin/posts"}>
    <ArrowLeft/>{category ? "カテゴリ" : "投稿記事"}一覧に戻る
  </Link>;
}

function Save({ busy, valid }: {busy: boolean; valid: boolean}) {
  return <button className="primary" disabled={!valid || busy} type="submit"><SaveIcon/>{busy ? "保存中…" : "保存する"}</button>;
}

export function PostEditor({post, categories, owner}: {owner: string; post?: Post; categories: Category[]}) {
  const router = useRouter();
  const form = useForm<PostInput>({
    mode: "onChange",
    resolver: zodResolver(postSchema),
    defaultValues: post ?? {title:"", content:"", coverImageURL:"", categoryIds:[], published:false},
  });
  const {register, control, setValue, handleSubmit, setError, formState: {errors, isValid, isSubmitting}} = form;
  const storageKey = "tabi:backup:" + owner + ":" + (post?.id ?? "new");
  const values = useWatch({control});
  const selected = values.categoryIds ?? [];
  const cover = postSchema.shape.coverImageURL.safeParse(values.coverImageURL).data || "";
  const article = {
    title: values.title ?? "", content: values.content ?? "", coverImageURL: cover,
    categoryIds: selected, published: values.published ?? false,
  };
  async function submit(data: PostInput) {
    const message = await savePost(post?.id ?? null, data);
    if (message) setError("root", {message});
    else {
      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        // The server save succeeded even if tab storage is unavailable.
      }
      router.push("/admin/posts");
    }
  }
  return <>
    <div className="editor-top">
      <Back/>
      <Recovery storageKey={storageKey} categories={categories} form={form}/>
    </div>
    <form onSubmit={handleSubmit(submit)}>
      <div className="heading">
        <h1>{post ? "記事を編集" : "新規投稿"}</h1>
        <div className="buttons">
          <Preview article={article} categories={categories}/>
          <Save busy={isSubmitting} valid={isValid}/>
        </div>
      </div>
      {errors.root && <p role="alert">{errors.root.message}</p>}
      <fieldset className="editor" disabled={isSubmitting}>
        <section className="panel fields">
          <label>タイトル<small>{values.title?.length} / 80</small>
            <input {...register("title")} placeholder="記事のタイトル"/>
            {errors.title && <span role="alert">{errors.title.message}</span>}
          </label>
          <label>本文<small>{values.content?.length} / 10,000</small>
            <textarea {...register("content")} rows={13} placeholder="本文を入力"/>
            {errors.content && <span role="alert">{errors.content.message}</span>}
          </label>
          <div className="writing-info">
            <span>読了目安　約{Math.max(1,Math.ceil(article.content.replace(/\s/g,"").length / 500))}分</span>
            <span>{article.content.trim() ? article.content.trim().split(/\n\s*\n/).length : 0}段落</span>
          </div>
        </section>
        <aside>
          <section className="panel fields">
            <div>公開設定</div>
            <div className="toggle">
              {[true,false].map(value => <button type="button" key={String(value)} aria-pressed={values.published === value}
                onClick={() => setValue("published", value, {shouldDirty:true})}>{value ? "公開中" : "下書き"}</button>)}
            </div>
            <div>カテゴリ</div>
            <div className="tags">
              {categories.map(cat => <label key={cat.id} className="choice">
                <input type="checkbox" checked={selected.includes(cat.id)} onChange={e => setValue("categoryIds",
                  e.target.checked ? [...selected,cat.id] : selected.filter(id => id !== cat.id), {shouldDirty:true})}/>
                <Tag category={cat}/>
              </label>)}
              {!categories.length && <Link href="/admin/categories/new">カテゴリを追加</Link>}
            </div>
          </section>
          <section className="panel fields">
            <label>カバー画像
              <Cover url={cover}/>
              <input {...register("coverImageURL")} placeholder="画像URL（任意）"/>
              {errors.coverImageURL && <span role="alert">{errors.coverImageURL.message}</span>}
            </label>
            <PhotoPicker url={cover} onSelect={url => setValue("coverImageURL",url,{shouldDirty:true,shouldValidate:true})}/>
          </section>
        </aside>
      </fieldset>
      {post && <Remove label item={{kind:"posts",id:post.id,name:post.title}}/>}
    </form>
  </>;
}

const colorNames = ["青", "オレンジ", "紫", "緑", "ピンク", "黄"];

export function CategoryEditor({category, categories}: {category?: Category; categories: Category[]}) {
  const router = useRouter();
  const {register, control, setError, handleSubmit, formState:{errors, isSubmitting, isValid}} = useForm<CategoryInput>({
    mode:"onChange", resolver:zodResolver(categorySchema), defaultValues:category ?? {name:"",color:colors[0]},
  });
  const {name, color} = useWatch({control});
  const duplicate = categories.some(cat => cat.id !== category?.id && cat.name.toLowerCase() === name?.trim().toLowerCase());
  async function submit(values: CategoryInput) {
    const message = await saveCategory(category?.id ?? null, values);
    if (message) setError("root",{message});
    else router.push("/admin/categories");
  }
  return <div className="narrow">
    <Back category/>
    <form onSubmit={handleSubmit(submit)}>
      <div className="heading">
        <h1>{category ? "カテゴリを編集" : "新規カテゴリ"}</h1>
        <Save valid={isValid && !duplicate} busy={isSubmitting}/>
      </div>
      <section className="panel fields">
        <label>カテゴリ名<small>{name?.length} / 20</small>
          <input {...register("name")} placeholder="カテゴリ名を入力"/>
          {duplicate && <span role="alert">同じ名前のカテゴリがあります</span>}
          {errors.name && <span role="alert">{errors.name.message}</span>}
        </label>
        <div>表示カラー</div>
        <div className="swatches">{colors.map((value,i) =>
          <label key={value} className={value}>
            <input aria-label={colorNames[i]} type="radio" {...register("color")} value={value}/>
            {color === value && <Check/>}
          </label>
        )}</div>
        <div>プレビュー</div>
        <div><Tag category={{name:name?.trim() || "カテゴリ名", color:color ?? colors[0]}}/></div>
        {errors.root && <p role="alert">{errors.root.message}</p>}
      </section>
      {category && <Remove label item={{kind:"categories", id:category.id, name:category.name}}/>}
    </form>
  </div>;
}
