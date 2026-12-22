"use client";
import { useEffect, useRef, useState } from "react";
import Explorer from "./Explorer";
import { Pause, Play } from "lucide-react";
export default function Signal() {
  const canvas = useRef<HTMLCanvasElement>(null),
    clock = useRef(0);
  const [paused, set] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => set(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext("2d")!,
      root = el.parentElement!;
    let w = 0,
      h = 0,
      id = 0,
      last = 0,
      visible = false;
    function draw(now: number) {
      if (!paused && visible) id = requestAnimationFrame(draw);
      if (now && now - last < 32) return;
      clock.current += last && now ? Math.min(60, now - last) * 0.0006 : 0;
      last = now;
      const t = clock.current;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = getComputedStyle(root).getPropertyValue("--accent");
      for (let j = 0; j < 36; j++) {
        const u = j / 35;
        for (let x = 0; x < w; x += 6) {
          const v = x / w,
            a = v * 8 + t * 0.55 + u * 2.6;
          const y =
            h *
            (0.86 +
              0.14 * Math.cos(v * 4.6 - 1) +
              0.096 * Math.sin(a) +
              0.07 * Math.sin(1.7 * a - 3 * u + t) +
              0.14 * (u - 0.5));
          ctx.globalAlpha =
            (0.25 + 0.65 * u * u) *
            (0.58 + 0.42 * Math.sin(a + t + u * 4)) *
            (v < 0.44 ? 0.48 : 1);
          ctx.fillRect(x, y, 1.65, 1.65);
        }
      }
    }
    const resize = new ResizeObserver(() => {
      w = el.clientWidth;
      h = el.clientHeight;
      const scale = Math.min(devicePixelRatio, 2);
      el.width = w * scale;
      el.height = h * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      cancelAnimationFrame(id);
      draw(0);
    });
    resize.observe(el);
    const obs = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(id);
      draw(0);
    });
    obs.observe(el);
    function move(e: PointerEvent) {
      if (paused || e.pointerType === "touch") return;
      const box = root.getBoundingClientRect();
      root.style.setProperty("--mx", (e.clientX / box.width - 0.5) * 24 + "px");
      root.style.setProperty(
        "--my",
        ((e.clientY - box.top) / box.height - 0.5) * 22 + "px",
      );
    }
    root.addEventListener("pointermove", move);
    return () => {
      obs.disconnect();
      resize.disconnect();
      cancelAnimationFrame(id);
      root.removeEventListener("pointermove", move);
    };
  }, [paused]);
  return (
    <div className={"signal " + (paused ? "still" : "")}>
      <canvas ref={canvas} aria-hidden />
      <div className="instrument">
        <svg viewBox="0 0 500 500" aria-hidden>
          <circle
            cx="250"
            cy="250"
            r="239"
            strokeDasharray="1 6"
            strokeWidth="6"
          />
          <circle cx="250" cy="250" r="224" />
          <circle cx="250" cy="250" r="202" strokeDasharray="3 8" />
          <g className="spin">
            <circle
              cx="250"
              cy="250"
              r="224"
              stroke="var(--accent)"
              strokeDasharray="80 624"
            />
            <circle cx="474" cy="250" r="4" fill="var(--accent)" />
            <circle cx="26" cy="250" r="4" fill="var(--accent)" />
          </g>
        </svg>
        <img
          alt="Illustration of an Arduino Uno R3"
          src="/uno.webp"
          fetchPriority="high"
          width={1254}
          height={1254}
        />
        <Explorer paused={paused} />
      </div>
      <button
        onClick={() => set(!paused)}
        aria-label={paused ? "Play animation" : "Pause animation"}
      >
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </div>
  );
}
