import StructuredData from "@/components/StructuredData";
import {
  absolute,
  brand,
  homeTitle,
  homeDescription,
  pageMeta,
} from "@/lib/seo";
export const metadata = pageMeta("/", homeTitle, homeDescription);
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

  return (
    <>
      <StructuredData
        items={[
          {
            "@type": "OnlineStore",
            "@id": absolute("/#store"),
            name: brand,
            url: absolute("/"),
            logo: absolute("/icons/icon-512.png"),
            sameAs: ["https://www.instagram.com/voltlab.builds/"],
            telephone: "+919958765420",
          },
          {
            "@type": "WebSite",
            "@id": absolute("/#website"),
            name: brand,
            url: absolute("/"),
            publisher: { "@id": absolute("/#store") },
            inLanguage: "en-IN",
          },
        ]}
      />
      <Store products={products ?? []} />
    </>
  );
}
