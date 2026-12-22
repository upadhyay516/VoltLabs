import { supabase } from "@/lib/supabaseClient";
import { notFound } from "next/navigation";
import AddToCartControls from "@/components/AddToCartControls";
import StockBadge from "@/components/StockBadge";
import type { Metadata } from "next";

export const revalidate = 0;

import { cache } from "react";
import Link from "next/link";
import StructuredData from "@/components/StructuredData";
import {
  absolute,
  brand,
  sections,
  sectionKey,
  catalogPath,
  pageMeta,
  breadcrumbs,
} from "@/lib/seo";
import { productCopy } from "@/lib/product-copy";
type Props = { params: Promise<{ id: string }> };
const readProduct = cache(async (id: string) => {
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) notFound();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw new Error("Unable to load product");
  if (!data) notFound();
  return data;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await readProduct((await params).id);
  const summary = productCopy(p).replace(/\s+/g, " ");
  const description =
    summary.length > 155
      ? summary.slice(0, 154).replace(/\s+\S*$/, "") + "…"
      : summary;
  return pageMeta(
    "/products/" + p.id,
    p.name + " – ₹" + p.price,
    description,
    p.image_url,
  );
}

export default async function ProductDetailPage({ params }: Props) {
  const product = await readProduct((await params).id);
  const key = sectionKey(product.category);
  const path = "/products/" + product.id;
  const url = absolute(path);
  const description = productCopy(product);
  const trail = [
    { name: "Home", path: "/" },
    { name: sections[key].name, path: catalogPath(key) },
    { name: product.name, path },
  ];
  return (
    <>
      <StructuredData
        items={[
          breadcrumbs(trail),
          {
            "@type": "Product",
            name: product.name,
            url,
            description,
            category: sections[key].name,
            sku: product.id,
            ...(product.image_url
              ? { image: [absolute(product.image_url)] }
              : {}),
            offers: {
              "@type": "Offer",
              url,
              price: product.price,
              priceCurrency: "INR",
              availability:
                "https://schema.org/" +
                (product.stock > 0 ? "InStock" : "OutOfStock"),
              seller: {
                "@type": "Organization",
                name: brand,
                "@id": absolute("/#store"),
              },
            },
          },
        ]}
      />
      <nav
        aria-label="Breadcrumb"
        className="max-w-5xl mx-auto px-4 pt-8 text-sm text-[var(--text-dim)] flex flex-wrap gap-2"
      >
        {trail.slice(0, -1).map((item) => (
          <span key={item.path}>
            <Link className="hover:underline" href={item.path}>
              {item.name}
            </Link>{" "}
            /
          </span>
        ))}
        <span aria-current="page">{product.name}</span>
      </nav>
      <div className="max-w-5xl mx-auto px-4 py-12 grid md:grid-cols-2 gap-10">
        <div className="aspect-square bg-[var(--panel)] pixel-grid glass flex items-center justify-center">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              fetchPriority="high"
              src={product.image_url}
              alt={product.name}
              className="object-contain w-full h-full rounded-2xl bg-white"
            />
          ) : (
            <span className="font-display text-sm text-[var(--accent)] p-8 text-center">
              {product.name}
            </span>
          )}
        </div>

        <div>
          <span className="font-data text-xs uppercase text-[var(--accent-2)]">
            {product.category}
          </span>
          <h1 className="font-bubble text-3xl md:text-4xl mt-1 mb-4">
            {product.name}
          </h1>
          <p className="font-data text-sm text-[var(--text-dim)] mb-6">
            {description}
          </p>

          <ul className="mb-6 space-y-2 font-terminal text-lg">
            {product.features?.map((f: string) => (
              <li key={f} className="flex items-center gap-2">
                <span className="text-[var(--accent)]">■</span> {f}
              </li>
            ))}
          </ul>

          <p className="font-terminal text-3xl text-[var(--accent-2)] mb-2">
            ₹{product.price}
          </p>
          <div className="mb-6">
            <StockBadge stock={product.stock} />
          </div>

          <AddToCartControls product={product as any} />
        </div>
      </div>
    </>
  );
}
