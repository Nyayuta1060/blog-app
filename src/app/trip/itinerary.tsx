"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Bookmark, BookmarkCheck, ChevronDown, ChevronUp, Printer, X } from "lucide-react";
import { z } from "zod";
import type { Post } from "@/lib/model";
import { Cover } from "../ui";

const key = "tabilog:itinerary";
const change = "tabilog-itinerary-changed";
const tripSchema = z.array(z.object({id:z.number().int().positive(), memo:z.string().max(240)}));
type Stop = z.infer<typeof tripSchema>[number];

function subscribe(listener: () => void) {
  window.addEventListener(change, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(change, listener);
    window.removeEventListener("storage", listener);
  };
}

function read() {
  try {
    return localStorage.getItem(key) || "[]";
  } catch {
    return "[]";
  }
}

function useTrip() {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const [error,setError] = useState("");
  let stops: Stop[] = [];
  try {
    stops = tripSchema.parse(JSON.parse(raw));
  } catch {
    // Invalid browser data can be replaced by the next save.
  }

  function update(next: Stop[]) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(change));
      setError("");
    } catch {
      setError("保存できませんでした。ブラウザの保存設定を確認してください。");
    }
  }

  function remove(id: number) {
    if (stops.find(stop => stop.id === id)?.memo && !window.confirm("この記事をしおりから外し、旅メモも削除しますか？")) return;
    update(stops.filter(stop => stop.id !== id));
  }
  return {stops, update, remove, error};
}

export function BookmarkPost({id, title}: {id: number; title: string}) {
  const {stops, update, remove, error} = useTrip();
  const saved = stops.some(stop => stop.id === id);
  const label = saved ? "しおりから外す" : "しおりに追加";
  return <>
    <button className="bookmark" aria-label={title + "を" + label} aria-pressed={saved} title={label}
      onClick={() => saved ? remove(id) : update([...stops,{id,memo:""}])}>
      {saved ? <BookmarkCheck/> : <Bookmark/>}<span>{label}</span>
    </button>
    {error && <p role="alert">{error}</p>}
  </>;
}

export function Itinerary({posts}: {posts: Pick<Post,"id"|"title"|"coverImageURL">[]}) {
  const {stops, update, remove, error} = useTrip();
  const byId = new Map(posts.map(post => [post.id,post]));
  const visible = stops.filter(stop => byId.has(stop.id));

  function move(index: number, step: number) {
    const next = [...stops];
    const from = next.indexOf(visible[index]);
    const to = next.indexOf(visible[index+step]);
    if (from < 0 || to < 0) return;
    [next[from],next[to]] = [next[to],next[from]];
    update(next);
  }

  return <div className="itinerary">
    <div className="heading">
      <h1>旅のしおり<span className="count">{visible.length}件</span></h1>
      {visible.length > 0 && <button className="primary" onClick={() => window.print()}><Printer/>印刷</button>}
    </div>
    {error && <p role="alert">{error}</p>}
    {!visible.length ? <section className="panel trip-empty">
      <Bookmark/>
      <h2>行きたい場所を見つけよう</h2>
      <p>記事のしおりボタンから追加すると、ここで順番を変えたり、メモを書き込んだりできます。</p>
      <Link href="/" className="primary">記事を探す</Link>
    </section> : <>
      <p>順番とメモはこのブラウザに保存されます。</p>
      <ol>{visible.map((stop,i) => {
        const post = byId.get(stop.id)!;
        return <li key={stop.id} className="panel">
          <span className="step">{i+1}</span>
          <Link href={"/posts/" + post.id}><Cover url={post.coverImageURL}/>{post.title}</Link>
          <div className="buttons">
            <button className="icon" aria-label={post.title + "を上へ"} disabled={i===0} onClick={() => move(i,-1)}><ChevronUp/></button>
            <button className="icon" aria-label={post.title + "を下へ"} disabled={i===visible.length-1} onClick={() => move(i,1)}><ChevronDown/></button>
            <button className="icon danger" aria-label={post.title + "をしおりから外す"} onClick={() => remove(post.id)}><X/></button>
          </div>
          <textarea maxLength={240} aria-label={post.title + "の旅メモ"} placeholder="旅メモを追加（集合時刻、持ち物など）"
            value={stop.memo} onChange={event => update(stops.map(item => item.id === stop.id ? {...item,memo:event.target.value} : item))}/>
          <p className="printed-memo">{stop.memo}</p>
        </li>;
      })}</ol>
    </>}
  </div>;
}
