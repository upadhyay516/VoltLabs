import { supabase } from "@/lib/supabaseClient";
import { pageMeta } from "@/lib/seo";
import { modes, type Mode } from "@/lib/studio";
import Playground from "./Playground";
export const metadata = pageMeta(
  "/playground",
  "Virtual electronics playground",
  "Simulate LED current, logic gates, ultrasonic distance, line following, an LCD and wireless communication in your browser.",
);
export const revalidate = 0;
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const key = (await searchParams).mode;
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("is_published", true);
  const mode = modes.find((m) => m === key) || "LED";
  return <Playground key={mode} products={data || []} start={mode} />;
}
