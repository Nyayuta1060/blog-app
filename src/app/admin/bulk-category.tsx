"use client";

import { useRef, useState, useTransition } from "react";
import { Check, Tags, X } from "lucide-react";
import type { Category, Post } from "@/lib/model";
import { addCategoryToPosts } from "@/lib/actions";
import { Tag } from "../ui";

type Props = {
  selected: Post[];
  categories: Category[];
  onDone: (message: string) => void;
};

export function BulkCategory({selected, categories, onDone}: Props) {
  const [id, setId] = useState("");
  const [failure, setFailure] = useState("");
  const [busy, start] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);
  const target = categories.find(cat => cat.id === Number(id));
  const additions = selected.filter(post => !post.categoryIds.includes(Number(id)));

  function apply() {
    if (!target || !additions.length) return;
    start(async () => {
      try {
        const result = await addCategoryToPosts(target.id, additions.map(post => post.id));
        if (result.error) {
          setFailure(result.error);
          return;
        }
        dialog.current?.close();
        onDone(result.count + "件に「" + target.name + "」を追加しました");
      } catch {
        setFailure("保存に失敗しました。もう一度お試しください。");
      }
    });
  }

  return <>
    <div className="bulk-bar">
      <strong>{selected.length}件を選択中</strong>
      <button type="button" className="primary" onClick={() => {
        setFailure("");
        setId("");
        dialog.current?.showModal();
      }}><Tags/>カテゴリを追加</button>
      <button type="button" className="icon" onClick={() => onDone("")} aria-label="選択を解除"><X/></button>
    </div>
    <dialog className="batch-dialog" ref={dialog} onCancel={event => {if (busy) event.preventDefault()}} aria-label="カテゴリの一括追加">
      <h2>カテゴリの一括追加</h2>
      <p>現在のカテゴリを残し、選択した記事に追加します。</p>
      <div className="tags">{categories.map(cat => (
        <button type="button" key={cat.id} aria-pressed={target?.id === cat.id}
          onClick={() => {setId(String(cat.id)); setFailure("")}} disabled={busy}>
          <Tag category={cat}/>
        </button>
      ))}</div>
      {target && <p role="status">{additions.length}件に追加・{selected.length - additions.length}件は設定済み</p>}
      <ul>{selected.map(post => <li key={post.id}>
        {post.title}{target && post.categoryIds.includes(target.id) && <span><Check/>設定済み</span>}
      </li>)}</ul>
      {failure && <p role="alert">{failure}</p>}
      <div className="buttons">
        <button type="button" disabled={busy} onClick={() => dialog.current?.close()}>キャンセル</button>
        <button type="button" className="primary" disabled={!target || !additions.length || busy} onClick={apply}>
          {busy ? "追加中…" : additions.length + "件に追加"}
        </button>
      </div>
    </dialog>
  </>;
}
