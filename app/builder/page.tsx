import { supabase } from "@/lib/supabaseClient";
import { pageMeta } from "@/lib/seo";
import Builder from "./Builder";
export const metadata = pageMeta(
  "/builder",
  "Custom electronics project builder",
  "Choose a project, compare component costs, set your budget and request a custom build quote from VoltLab on WhatsApp.",
);
export const revalidate = 0;
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_published", true)
    .order("name");
  const { mode } = await searchParams;
  return (
    <Builder key={mode} mode={mode} products={data || []} failed={!!error} />
  );
}
