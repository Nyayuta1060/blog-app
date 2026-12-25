import { supabase, demo } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function POST() {
  if (!demo) await (await supabase()).auth.signOut({scope:"local"});
  redirect("/");
}
