"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BulkCategory } from "./bulk-category";
import { CheckCheck, FolderOpen, ListFilter, ArrowDownWideNarrow, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { dateLabel, type Category, type Post } from "@/lib/model";
import { Cover, Status, Tag } from "../ui";
import { Actions, Search, Select } from "./controls";

type Props = { categories: Category[]; posts: Post[] };

function Heading({ title, count, href, action, children }: {
  title: string; count: number; href: string; action: string; children?: React.ReactNode;
}) {
  return <div className="heading list-heading">
    <h1>{title}<span className="count">{count}件</span></h1>
    <div className="buttons">
      {children}
      <Link href={href} className="primary"><Plus/>{action}</Link>
    </div>
  </div>;
}

const perPage = 6;

export function PostList({ categories, posts }: Props) {
  const [query, setQuery] = useState("");
  const params = useSearchParams();
  const categoryId = params.get("category") ?? "";
  const category = categoryId === "none" || categories.some(cat => String(cat.id) === categoryId) ? categoryId : "";
  const state = params.get("status");
  const status = state === "published" || state === "draft" ? state : "";
  const [selecting, setSelecting] = useState(false);
  const [selection, setSelection] = useState<number[]>([]);
  const [notice, setNotice] = useState("");
  const [sort, setSort] = useState("desc");
  const [page, setPage] = useState(1);
  const byId = new Map(categories.map(category => [category.id,category]));
  const filtered = posts.filter(post =>
    (post.title + " " + post.content).toLowerCase().includes(query.trim().toLowerCase()) &&
    (!category || (category === "none" ? !post.categoryIds.length : post.categoryIds.includes(Number(category)))) &&
    (!status || post.published === (status === "published"))
  );
  if (sort === "asc") filtered.reverse();
  if (sort === "title") filtered.sort((a,b) => a.title.localeCompare(b.title, "ja"));
  const pages = Math.ceil(filtered.length / perPage);
  const current = Math.min(page, pages || 1);
  const offset = (current - 1) * perPage;
  const visible = filtered.slice(offset, offset + perPage);
  const selected = filtered.filter(post => selection.includes(post.id));
  const allChecked = visible.length > 0 && visible.every(post => selection.includes(post.id));

  function selectPosts(ids: number[], checked: boolean) {
    setSelection(current => checked
      ? [...new Set([...current, ...ids])]
      : current.filter(id => !ids.includes(id)));
  }

  function filterBy(key: string, value: string) {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    window.history.replaceState(null, "", url);
    setSelection([]);
    setNotice("");
    setPage(1);
  }

  function changePage(number: number) {
    setPage(number);
    window.scrollTo(0,0);
  }

  return <>
    <Heading title="投稿記事" count={posts.length} href="/admin/posts/new" action="新規投稿">
      {categories.length > 0 && <button className="pick-many" aria-pressed={selecting} onClick={() => {
        setSelection([]);
        setNotice("");
        setSelecting(!selecting);
      }}><CheckCheck/>{selecting ? "選択を終了" : "複数選択"}</button>}
    </Heading>
    <div className="filters">
      <Search value={query} onChange={value => {setQuery(value); setSelection([]); setNotice(""); setPage(1)}} placeholder="記事を検索"/>
      <Select label="カテゴリ" value={category} onChange={value => filterBy("category",value)}>
        <option value="">すべてのカテゴリ</option>
        <option value="none">未分類</option>
        {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
      </Select>
      <Select label="ステータス" value={status} onChange={value => filterBy("status",value)}>
        <option value="">すべての状態</option>
        <option value="published">公開中</option><option value="draft">下書き</option>
      </Select>
      <Select label="並び順" icon={<ArrowDownWideNarrow/>} value={sort} onChange={value => {setSort(value); setPage(1)}}>
        <option value="desc">更新日が新しい順</option>
        <option value="asc">更新日が古い順</option>
        <option value="title">タイトル順</option>
      </Select>
    </div>
    {(selecting || notice) && <div className="list-tools">
      {selecting && <label className="pick-page">
        <input type="checkbox" checked={allChecked} disabled={!visible.length}
          onChange={e => selectPosts(visible.map(post => post.id), e.target.checked)}/>
        このページを全選択
      </label>}
      {notice && <span role="status">{notice}</span>}
    </div>}
    {selecting && selected.length > 0 &&
      <BulkCategory selected={selected} categories={categories} onDone={message => {
        setSelection([]);
        setSelecting(false);
        setNotice(message);
      }}/>}
    <div className="panel">
      <div className="row labels"><span>記事タイトル</span><span>カテゴリ</span><span>ステータス</span><span>更新日</span><span>操作</span></div>
      {visible.map(post => (
        <article className="row" key={post.id}>
          <div className="post-name">
            {selecting && <input type="checkbox" aria-label={post.title + "を選択"} checked={selection.includes(post.id)}
              onChange={e => selectPosts([post.id], e.target.checked)}/>}
            <Link className="subject" href={"/admin/posts/" + post.id}>
              <Cover url={post.coverImageURL}/><span>{post.title}</span>
            </Link>
          </div>
          <div className="tags">{post.categoryIds.map(id => {
            const category = byId.get(id);
            return category && <Tag key={id} category={category}/>;
          })}</div>
          <Status published={post.published}/>
          <time>{dateLabel(post.updatedAt)}</time>
          <Actions item={{kind:"posts",id:post.id,name:post.title}}/>
        </article>
      ))}
      {!filtered.length && <p className="empty">該当する記事がありません</p>}
      {filtered.length > 0 && <div className="pager">
        <span>全{filtered.length}件中　{offset + 1}〜{Math.min(offset + perPage, filtered.length)}件を表示</span>
        <div className="buttons">
          <button className="icon" disabled={current === 1} aria-label="前のページ" onClick={() => changePage(current - 1)}><ChevronLeft/></button>
          {Array.from({length: pages}, (_,i) =>
            <button key={i} className="icon" aria-current={current === i+1 ? "page" : undefined} onClick={() => changePage(i+1)}>{i+1}</button>)}
          <button className="icon" disabled={current === pages} aria-label="次のページ" onClick={() => changePage(current + 1)}><ChevronRight/></button>
        </div>
      </div>}
    </div>
  </>;
}

export function CategoryList({categories, posts}: Props) {
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState("default");
  const [usage, setUsage] = useState("");
  const rows = categories.map(cat => {
    const related = posts.filter(post => post.categoryIds.includes(cat.id));
    const live = related.filter(post => post.published).length;
    return {cat, total: related.length, live, drafts: related.length - live, latest: related[0]};
  });
  const filtered = rows.filter(({cat,total,drafts}) =>
    cat.name.toLowerCase().includes(query.trim().toLowerCase()) &&
    (usage !== "unused" || !total) && (usage !== "drafts" || drafts > 0)
  );
  if (order === "popular") filtered.sort((a,b) => b.total - a.total);
  if (order === "drafts") filtered.sort((a,b) => b.drafts - a.drafts);
  const unassigned = posts.filter(post => !post.categoryIds.length).length;
  return <>
    <Heading title="カテゴリ" count={categories.length} href="/admin/categories/new" action="新規カテゴリ"/>
    <div className="filters category-tools">
      <Search placeholder="カテゴリを検索" value={query} onChange={setQuery}/>
      <Select label="使用状況" value={usage} onChange={setUsage} icon={<ListFilter/>}>
        <option value="">すべてのカテゴリ</option>
        <option value="drafts">下書きあり</option>
        <option value="unused">未使用のみ</option>
      </Select>
      <Select label="カテゴリの並び順" value={order} onChange={setOrder} icon={<ArrowDownWideNarrow/>}>
        <option value="default">作成順</option>
        <option value="popular">記事数が多い順</option>
        <option value="drafts">下書きが多い順</option>
      </Select>
      <Link className="uncategorized" href="/admin/posts?category=none"><FolderOpen/>未分類の記事　{unassigned}件</Link>
    </div>
    <div className="panel">
      <div className="row labels category"><span>カテゴリ名</span><span>公開・下書きの内訳</span><span>最終更新記事</span><span>操作</span></div>
      {filtered.map(({cat, total, live, drafts, latest}) => {
        const href = "/admin/posts?category=" + cat.id;
        return <article className="row category" key={cat.id}>
          <Link href={"/admin/categories/" + cat.id}><Tag category={cat}/></Link>
          <div className="breakdown">
            <Link href={href} aria-label={cat.name + "の記事 " + total + "件"}>
              <strong>{total}件</strong>
              <span className="meter"><span style={{width: (total ? live / total * 100 : 0) + "%"}}/></span>
            </Link>
            <div>
              <Link href={href + "&status=published"} aria-label={cat.name + "の公開記事"}>公開 {live}</Link>
              <Link href={href + "&status=draft"} aria-label={cat.name + "の下書き"}>下書き {drafts}</Link>
            </div>
          </div>
          {latest ? <Link className="latest" href={"/admin/posts/" + latest.id}><Cover url={latest.coverImageURL}/>{latest.title}</Link> : <span>—</span>}
          <Actions item={{kind:"categories", id:cat.id, name:cat.name}}/>
        </article>;
      })}
      {!filtered.length && <p className="empty">該当するカテゴリがありません</p>}
    </div>
  </>;
}
