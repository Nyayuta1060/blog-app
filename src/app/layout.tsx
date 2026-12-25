import "./globals.css";
import Header from "./header";

export const metadata = {
  title: "TabiLog | 旅と暮らしのブログ",
  description: "旅先の風景や日々の暮らしを写真と文章で記録するブログ。",
};

export const dynamic = "force-dynamic";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ja"><body><Header /><main>{children}</main></body></html>;
}
