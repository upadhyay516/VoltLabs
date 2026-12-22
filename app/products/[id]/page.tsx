import Gallery from "@/components/Gallery";
import ProductCard from "@/components/ProductCard";
import { guides, contact } from "@/lib/studio";
import { Price } from "@/components/Motion";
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
  const guide = guides[product.slug];
  const { data: more } = await supabase
    .from("products")
    .select("*")
    .eq("is_published", true)
    .neq("id", product.id)
    .gt("stock", 0)
    .limit(12);
  const related = (more ?? [])
    .filter((p) => p.id !== product.id)
    .sort(
      (a, b) =>
        Number(b.category === product.category) -
        Number(a.category === product.category),
    )
    .slice(0, 4);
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
      <div className="wrap detail">
        <Gallery p={product} />
        <div className="details">
          <div className="tag">
            <i />
            {product.category === "accessory"
              ? "Component"
              : product.category + " kit"}
          </div>
          <h1>{product.name}</h1>
          <p>{description}</p>
          <div className="buybox">
            <div className="price">
              <Price value={product.price} />
              <StockBadge stock={product.stock} />
            </div>
            <AddToCartControls product={product} />
          </div>
          <a
            className="under"
            href={contact(
              "Hi VoltLab! I have a question about " + product.name + " " + url,
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ask about this on WhatsApp ↗
          </a>
          <dl>
            <dt>Category</dt>
            <dd>{sections[key].name}</dd>
            {guide && (
              <>
                <dt>Skill level</dt>
                <dd>{guide.level}</dd>
                <dt>Specifications</dt>
                <dd>{guide.spec}</dd>
              </>
            )}
          </dl>
          {guide && (
            <details open>
              <summary>How it works</summary>
              <p>{guide.principle}</p>
              <p>{guide.wiring}</p>
            </details>
          )}
          <details>
            <summary>What's included</summary>
            <p>1 × {product.name}</p>
            {product.features?.map((f: string) => (
              <p key={f}>{f}</p>
            ))}
            <p>
              Example circuits may use extra components. Ask us to confirm any
              accessories before ordering.
            </p>
          </details>
        </div>
      </div>
      {related.length > 0 && (
        <section className="wrap shelf">
          <h2>
            More from the lab<span>.</span>
          </h2>
          <div className="cards">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
