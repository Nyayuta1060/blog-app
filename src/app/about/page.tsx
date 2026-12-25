import { Cover } from "../ui";

export default function About() {
  return <article className="reading">
    <h1>このブログについて</h1>
    <Cover url="/covers/fuji.webp"/>
    <h2>TabiLog</h2>
    <p>カメラを持って旅をするのが好きな学生が、旅先の景色やお気に入りの喫茶店、日々の暮らしを写真と文章で記録しています。</p>
  </article>;
}
