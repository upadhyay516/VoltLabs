"use client";
import { useRef, useEffect } from "react";
import type { Item } from "@/lib/studio";
// Keep the original photo and only fade the connected studio backdrop for display.
export default function Photo({
  p,
  priority = false,
}: {
  p: Item;
  priority?: boolean;
}) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth) matte();
  }, [p.image_url]);
  if (!p.image_url) return <span>{p.name}</span>;
  function matte() {
    const el = ref.current!;
    if (el.dataset.masked === el.src) return;
    el.dataset.masked = el.src;
    el.style.removeProperty("mask-image");
    if (p.slug === "line-follower-bot" || !el.naturalWidth) return;
    const c = document.createElement("canvas"),
      scale = 400 / Math.max(el.naturalWidth, el.naturalHeight);
    const w = (c.width = Math.round(el.naturalWidth * scale)),
      h = (c.height = Math.round(el.naturalHeight * scale));
    const ctx = c.getContext("2d")!;
    ctx.drawImage(el, 0, 0, w, h);
    try {
      const pixels = ctx.getImageData(0, 0, w, h),
        data = pixels.data,
        seen = new Uint8Array(w * h),
        queue: number[] = [];
      function push(n: number) {
        if (n < 0 || n >= w * h || seen[n]) return;
        seen[n] = 1;
        const i = n * 4;
        if (Math.min(data[i], data[i + 1], data[i + 2]) > 231) queue.push(n);
      }
      for (let x = 0; x < w; x++) {
        push(x);
        push(w * (h - 1) + x);
      }
      for (let y = 0; y < h; y++) {
        push(y * w);
        push(y * w + w - 1);
      }
      for (let j = 0; j < queue.length; j++) {
        const n = queue[j];
        data[4 * n + 3] = 0;
        if (n % w) push(n - 1);
        if (n % w !== w - 1) push(n + 1);
        push(n - w);
        push(n + w);
      }
      if (queue.length > w * h * 0.09 && queue.length < w * h * 0.94) {
        for (let i = 0; i < data.length; i += 4)
          data[i] = data[i + 1] = data[i + 2] = 255;
        ctx.putImageData(pixels, 0, 0);
        el.style.maskImage = "url(" + c.toDataURL() + ")";
      }
    } catch {}
  }
  return (
    <img
      ref={ref}
      loading={priority ? "eager" : "lazy"}
      crossOrigin="anonymous"
      onError={(e) => {
        const el = e.currentTarget;
        if (el.hasAttribute("crossorigin")) {
          el.removeAttribute("crossorigin");
          el.src = p.image_url!;
        }
      }}
      onLoad={matte}
      src={p.image_url}
      alt={p.name}
      className="cutout"
    />
  );
}
