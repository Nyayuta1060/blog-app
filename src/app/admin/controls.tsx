"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { ChevronDown, SearchIcon, Pencil, Trash2, X } from "lucide-react";
import { removeItem } from "@/lib/actions";

type Item = { kind: "posts" | "categories"; id: number; name: string };

export function Remove({ item, label = false }: {item: Item; label?: boolean}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, start] = useTransition();
  const router = useRouter();
  const [failed,setFailed] = useState(false);
  const noun = item.kind === "posts" ? "記事" : "カテゴリ";
  function confirm() {
    start(async () => {
      setFailed(false);
      try {
        await removeItem(item.kind, item.id);
      } catch {
        setFailed(true);
        return;
      }
      dialog.current?.close();
      router.replace("/admin/" + item.kind);
    });
  }
  return <>
    <button type="button" className={label ? "delete" : "icon danger"} aria-label={item.name + "を削除"} title="削除" onClick={() => dialog.current?.showModal()}>
      <Trash2/>{label && noun + "を削除"}
    </button>
    <dialog ref={dialog} aria-label={noun + "の削除"}>
      <h2>{noun}を削除しますか？</h2>
      <p>「{item.name}」を削除します。{item.kind === "categories" && "記事は残ります。"}この操作は元に戻せません。</p>
      {failed && <p role="alert">削除できませんでした。再度お試しください。</p>}
      <div className="buttons">
        <button type="button" disabled={busy} onClick={() => dialog.current?.close()}>キャンセル</button>
        <button type="button" disabled={busy} className="red" onClick={confirm}>削除する</button>
      </div>
    </dialog>
  </>;
}

export function Actions({item}: {item: Item}) {
  return <div className="actions">
    <Link className="icon" aria-label={item.name + "を編集"} title="編集" href={"/admin/" + item.kind + "/" + item.id}><Pencil/></Link>
    <Remove item={item}/>
  </div>;
}

export function Select({label, icon, children, value, onChange}: {
  label: string; icon?: React.ReactNode; children: React.ReactNode; value: string; onChange: (value: string) => void
}) {
  return <div className="select">
    {icon}<select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>{children}</select><ChevronDown/>
  </div>;
}

export function Search({ value, onChange, placeholder }: { value: string; onChange: (text: string) => void; placeholder: string }) {
  return <div className="search">
    <SearchIcon/><input value={value} placeholder={placeholder} aria-label={placeholder} onChange={e => onChange(e.target.value)}/>
    {value && <button className="clear" aria-label="検索をクリア" onClick={() => onChange("")}><X/></button>}
  </div>;
}
