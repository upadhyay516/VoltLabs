"use client";
import Link from "next/link";
import { useRef } from "react";
import { Eye, Plus, X, ArrowUpRight } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import toast from "react-hot-toast";
import { type Item, guides, money } from "@/lib/studio";
import { productCopy } from "@/lib/product-copy";
import { fly } from "./Motion";
import Photo from "./Photo";
import AddToCartControls from "./AddToCartControls";
export type Product = Item;
export default function ProductCard({ product: p }: { product: Item }) {
  const { addItem, items } = useCart(),
    ref = useRef<HTMLDialogElement>(null),
    url = "/products/" + p.id;
  const left = p.stock - (items.find((i) => i.id === p.id)?.quantity || 0);
  return (
    <>
      <article className="part">
        <div className="partpic">
          <Link href={url} aria-label={"View " + p.name}>
            <Photo p={p} />
          </Link>
          <button
            className="peek"
            aria-label={"Quick view " + p.name}
            onClick={() => ref.current?.showModal()}
          >
            <Eye size={18} />
          </button>
        </div>
        <div className="statusline">
          <span>
            {p.category === "accessory" ? "Component" : p.category + " kit"}
          </span>
          <span data-stock={p.stock > 0}>
            {p.stock > 0 ? p.stock + " in stock" : "Sold out"}
          </span>
        </div>
        <Link href={url}>
          <h3>{p.name}</h3>
        </Link>
        <div className="buyline">
          <strong>{money(p.price)}</strong>
          <button
            disabled={left <= 0}
            onClick={(e) => {
              addItem({
                id: p.id,
                name: p.name,
                price: p.price,
                image_url: p.image_url,
              });
              fly(e.currentTarget);
              toast.success(p.name + " added");
            }}
          >
            <Plus size={16} />
            {p.stock <= 0 ? "Sold out" : left <= 0 ? "In cart" : "Add to cart"}
          </button>
        </div>
      </article>
      <dialog
        className="quick"
        ref={ref}
        aria-label={p.name}
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
      >
        <div>
          <button
            className="dismiss"
            aria-label="Close quick view"
            onClick={() => ref.current?.close()}
          >
            <X />
          </button>
          <div className="partpic">
            {/* load the photo when opened */}
            <Photo p={p} />
          </div>
          <small>
            {guides[p.slug]?.level} · {money(p.price)}
          </small>
          <h2>{p.name}</h2>
          <p>{productCopy(p)}</p>
          <AddToCartControls product={p} done={() => ref.current?.close()} />
          <Link
            className="under"
            href={url}
            onClick={() => ref.current?.close()}
          >
            Full details <ArrowUpRight size={16} />
          </Link>
        </div>
      </dialog>
    </>
  );
}
