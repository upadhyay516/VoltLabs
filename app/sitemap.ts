import type { MetadataRoute } from "next";
import { absolute, catalogPath, sections } from "@/lib/seo";
import { supabase } from "@/lib/supabaseClient";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data, error } = await supabase
    .from("products")
    .select("id,image_url,category")
    .eq("is_published", true);
  if (error) throw new Error("Unable to refresh the product sitemap");
  return [
    ...[
      "/",
      "/playground",
      "/builder",
      ...Object.keys(sections)
        .filter((key) => key === "all" || data.some((p) => p.category === key))
        .map(catalogPath),
      "/legal/terms-of-service",
      "/legal/privacy-policy",
    ].map((path) => ({ url: absolute(path) })),
    ...data.map((p) => ({
      url: absolute("/products/" + p.id),
      ...(p.image_url ? { images: [absolute(p.image_url)] } : {}),
    })),
  ];
}
