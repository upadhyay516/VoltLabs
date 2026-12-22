import { supabase } from "@/lib/supabaseClient";
import Store from "@/components/Store";

export const revalidate = 0;

export default async function HomePage() {
  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(4);

  return <Store products={products ?? []} />;
}
