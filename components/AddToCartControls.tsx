"use client";
import { fly } from "./Motion";

import { useState } from "react";
import toast from "react-hot-toast";
import { useCart } from "@/lib/cart-context";
import type { Product } from "./ProductCard";

export default function AddToCartControls({
  product,
  done,
}: {
  product: Product;
  done?: () => void;
}) {
  const { addItem, items } = useCart();
  const [qty, setQty] = useState(1);
  const available =
    product.stock - (items.find((i) => i.id === product.id)?.quantity || 0);

  return (
    <div className="flex items-center gap-4">
      <div
        className="flex items-center border"
        style={{ borderColor: "var(--border)" }}
      >
        <button
          className="px-3 py-2 font-terminal text-xl"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
        >
          −
        </button>
        <span className="px-4 font-data">{qty}</span>
        <button
          className="px-3 py-2 font-terminal text-xl"
          onClick={() =>
            setQty((q) => {
              if (q >= available) {
                toast.error(`Only ${Math.max(0, available)} remaining`);
                return q;
              }
              return q + 1;
            })
          }
        >
          +
        </button>
      </div>
      <button
        className="btn-pixel"
        disabled={available < qty}
        onClick={(event) => {
          fly(event.currentTarget);
          done?.();
          addItem(
            {
              id: product.id,
              name: product.name,
              price: product.price,
              image_url: product.image_url,
            },
            qty,
          );
          toast.success(`Added ${qty} × ${product.name}`);
        }}
      >
        {product.stock <= 0
          ? "Sold out"
          : available < qty
            ? "Check cart"
            : "Add to cart"}
      </button>
    </div>
  );
}
