"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
export function fly(el: HTMLElement) {
  const bag = document.querySelector(".bag");
  if (!bag || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const from = el.getBoundingClientRect(),
    to = bag.getBoundingClientRect(),
    dot = document.createElement("i");
  dot.className = "fly";
  document.body.appendChild(dot);
  const x = from.left + from.width / 2,
    y = from.top + 12;
  dot.animate(
    [
      { transform: "translate(" + x + "px," + y + "px)" },
      {
        transform:
          "translate(" +
          (to.left + 42) +
          "px," +
          (to.top + 17) +
          "px) scale(.55)",
      },
    ],
    { duration: 540, easing: "cubic-bezier(.28,.7,.32,1)" },
  ).onfinish = () => {
    dot.remove();
    bag.animate([{ scale: 1 }, { scale: 1.14 }, { scale: 1 }], {
      duration: 340,
    });
  };
}
export function Price({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let id = 0;
    const start = performance.now();
    function step(now: number) {
      const p = Math.min(1, (now - start) / 450);
      el.textContent =
        "₹" + Math.round(value * (1 - (1 - p) ** 3)).toLocaleString("en-IN");
      if (p < 1) id = requestAnimationFrame(step);
    }
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
      id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [value]);
  return <span ref={ref}>₹{value.toLocaleString("en-IN")}</span>;
}
export default function Motion() {
  const route = usePathname(),
    ring = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion:reduce)"),
      mouse = matchMedia("(pointer:fine)");
    const header = document.querySelector(".mast")!;
    function scroll() {
      header.classList.toggle("compact", scrollY > 60);
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    let magnetic: HTMLElement | null = null;
    function move(e: PointerEvent) {
      if (!mouse.matches || mq.matches) return;
      const target = e.target as Element;
      const a = target.closest<HTMLElement>(".actions a,.brief a");
      if (magnetic && magnetic !== a)
        magnetic.style.removeProperty("translate");
      if (a) {
        const r = a.getBoundingClientRect();
        a.style.translate =
          (e.clientX - r.left - r.width / 2) * 0.08 +
          "px " +
          (e.clientY - r.top - r.height / 2) * 0.14 +
          "px";
      }
      magnetic = a;
      const ringEl = ring.current!;
      ringEl.style.transform =
        "translate(" + e.clientX + "px," + e.clientY + "px)";
      ringEl.style.opacity = target.closest("a,button,.boardcanvas,.part")
        ? "1"
        : "0";
      const panel = target.closest<HTMLElement>(
        ".part,footer,.previewtrack,.benchview",
      );
      if (!panel) return;
      const r = panel.getBoundingClientRect(),
        x = e.clientX - r.left,
        y = e.clientY - r.top;
      panel.style.setProperty("--x", x + "px");
      panel.style.setProperty("--y", y + "px");
      panel.style.setProperty("--ry", (x / r.width - 0.5) * 8 + "deg");
      panel.style.setProperty("--rx", (0.5 - y / r.height) * 7 + "deg");
    }
    function click(e: MouseEvent) {
      if (mq.matches || !(e.target as Element).closest("button,.actions a"))
        return;
      const wave = document.createElement("i");
      wave.className = "wave";
      wave.style.left = e.clientX + "px";
      wave.style.top = e.clientY + "px";
      document.body.appendChild(wave);
      wave.animate(
        [
          { scale: 0.1, opacity: 0.75 },
          { scale: 1, opacity: 0 },
        ],
        { duration: 425 },
      ).onfinish = () => wave.remove();
    }
    const timers: number[] = [];
    if (!mq.matches) {
      document.querySelector("main")?.animate(
        [
          { opacity: 0.5, transform: "translateY(10px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 330 },
      );
      document
        .querySelectorAll<HTMLElement>(".copy .tag,.shelf .tag,.studio .tag")
        .forEach((el) => {
          const node = el.lastChild;
          if (!node || node.nodeType !== 3) return;
          const original = node.textContent || "";
          for (let i = 0; i <= 12; i++)
            timers.push(
              window.setTimeout(
                () =>
                  (node.textContent = original
                    .split("")
                    .map((c, j) =>
                      j < (original.length * i) / 12 || c === " "
                        ? c
                        : "01+*"[Math.floor(Math.random() * 4)],
                    )
                    .join("")),
                i * 38,
              ),
            );
        });
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("click", click);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("click", click);
      window.removeEventListener("scroll", scroll);
    };
  }, [route]);
  return <span className="orbitcursor" aria-hidden ref={ring} />;
}
