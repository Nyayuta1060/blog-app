"use client";

import { useEffect, useRef, useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { z } from "zod";
import { Eye, Images, Monitor, RotateCcw, Smartphone, X } from "lucide-react";
import { postSchema, type Category, type PostInput } from "@/lib/model";
import { ArticleBody, Cover } from "../ui";

const backupSchema = postSchema.extend({
  title: z.string(),
  content: z.string(),
  coverImageURL: z.string(),
});

export function Recovery({storageKey, categories, form}: {
  storageKey: string;
  categories: Category[];
  form: UseFormReturn<PostInput>;
}) {
  const prompt = useRef<HTMLDialogElement>(null);
  const copy = useRef<PostInput | null>(null);
  const [message, setMessage] = useState("");
  const {subscribe, reset, trigger} = form;

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (raw) {
        copy.current = backupSchema.parse(JSON.parse(raw));
        prompt.current?.showModal();
      }
    } catch {
      // Ignore an invalid copy. The first edit will try to replace it.
      copy.current = null;
    }
    return subscribe({
      formState: {values: true},
      callback: ({values}) => {
        if (prompt.current?.open) return;
        try {
          sessionStorage.setItem(storageKey, JSON.stringify(backupSchema.parse(values)));
          setMessage("このタブに一時保存済み");
        } catch {
          setMessage("一時保存できませんでした。保存ボタンで保存してください");
        }
      },
    });
  }, [storageKey, subscribe]);

  function recover() {
    const saved = copy.current;
    if (!saved) return;
    prompt.current?.close();
    const categoryIds = saved.categoryIds.filter(id => categories.some(cat => cat.id === id));
    reset({...saved, categoryIds}, {keepDefaultValues:true});
    void trigger();
    setMessage(categoryIds.length === saved.categoryIds.length
      ? "入力を復元しました。内容を確認して保存してください"
      : "入力を復元しました。削除されたカテゴリを除いています");
  }

  return <>
    <span className="backup-state" role="status">{message}</span>
    <dialog ref={prompt} aria-label="入力内容の復元" onCancel={event => event.preventDefault()}>
      <h2>前回の入力を復元しますか？</h2>
      <p>このタブに未保存の編集があります。復元後に保存すると記事に反映されます。</p>
      <div className="buttons">
        <button type="button" onClick={() => {
          try {
            sessionStorage.removeItem(storageKey);
          } catch {
            setMessage("一時データを消去できませんでした");
          } finally {
            prompt.current?.close();
          }
        }}>破棄する</button>
        <button type="button" className="primary" onClick={recover}><RotateCcw/>復元する</button>
      </div>
    </dialog>
  </>;
}

export function Preview({article, categories}: {article: PostInput; categories: Category[]}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [phone, setPhone] = useState(false);
  function open() {
    setPhone(window.innerWidth < 600);
    dialog.current?.showModal();
  }
  return <>
    <button type="button" className="preview-trigger" onClick={open}><Eye/>プレビュー</button>
    <dialog className="preview-window" ref={dialog} aria-label="記事プレビュー">
      <div className="preview-toolbar">
        <div className="toggle">
          <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}><Monitor/>PC</button>
          <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}><Smartphone/>スマホ</button>
        </div>
        <button type="button" aria-label="プレビューを閉じる" className="icon" onClick={() => dialog.current?.close()}><X/></button>
      </div>
      <div className="preview-scroll">
        <div className={phone ? "paper phone" : "paper"}>
          <ArticleBody article={article} categories={categories}/>
        </div>
      </div>
    </dialog>
  </>;
}

const photos = {
  kyoto:"京都", coffee:"コーヒー", lake:"湖畔", camera:"カメラ", beach:"海辺", tokyo:"東京",
  forest:"森", shop:"商店", rain:"雨", cafe:"カフェ", fuji:"富士山", boat:"ボート",
};

export function PhotoPicker({url, onSelect}: {url: string; onSelect: (url: string) => void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" className="pick-image" onClick={() => dialog.current?.showModal()}><Images/>写真から選ぶ</button>
    <dialog className="photo-picker" ref={dialog} aria-label="写真を選択">
      <div className="heading">
        <h2>カバー写真を選択</h2>
        <button type="button" className="icon" aria-label="写真選択を閉じる" onClick={() => dialog.current?.close()}><X/></button>
      </div>
      <div className="photos">
        {Object.entries(photos).map(([file, label]) => {
          const path = "/covers/" + file + ".webp";
          return <button key={file} type="button" aria-pressed={url === path}
            onClick={() => {onSelect(path); dialog.current?.close()}}>
            <Cover url={path}/>{label}
          </button>;
        })}
      </div>
    </dialog>
  </>;
}
