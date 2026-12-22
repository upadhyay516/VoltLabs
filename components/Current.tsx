"use client";
import { useEffect, useRef, useState } from "react";
import { Activity, Play } from "lucide-react";

export function useStill() {
  const [still, set] = useState(true);
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      set(q.matches || document.documentElement.dataset.quiet === "yes");
    }
    sync();
    q.addEventListener("change", sync);
    window.addEventListener("vlpause", sync);
    return () => {
      q.removeEventListener("change", sync);
      window.removeEventListener("vlpause", sync);
    };
  }, []);
  return still;
}
export function changeMotion() {
  const story = document.querySelector<HTMLElement>(".vlstory");
  const bounds = story?.getBoundingClientRect();
  const pin = story?.querySelector("article");
  const pinned =
    bounds && bounds.top <= 1 && bounds.bottom > innerHeight * 0.45;
  const selected = story?.querySelector<HTMLButtonElement>(
    "button[aria-pressed=true]",
  );
  const quiet = story?.classList.contains("staticStory");
  if (pinned && story && pin && bounds && !quiet) {
    story.dataset.resume = String(
      Math.max(0, -bounds.top) / Math.max(1, bounds.height - pin.offsetHeight),
    );
    story.dataset.scene = selected?.textContent || "";
  }
  const d = document.documentElement.dataset;
  d.quiet = d.quiet === "yes" ? "no" : "yes";
  try {
    localStorage.setItem("vlquiet", d.quiet);
  } catch {}
  window.dispatchEvent(new Event("vlpause"));
  if (pinned && story && pin)
    requestAnimationFrame(() => {
      const top = story.getBoundingClientRect().top + scrollY;
      const offset =
        story.dataset.scene === selected?.textContent
          ? Number(story.dataset.resume)
          : (Array.from(story.querySelectorAll("button")).indexOf(selected!) +
              0.86) /
            3;
      window.scrollTo({
        top:
          top +
          (d.quiet === "yes"
            ? 0
            : offset * (story.offsetHeight - pin.offsetHeight)),
        behavior: "instant",
      });
    });
}
export default function Current() {
  const ref = useRef<HTMLCanvasElement>(null),
    still = useStill();
  useEffect(() => {
    try {
      if (
        localStorage.getItem("vlquiet") === "yes" &&
        document.documentElement.dataset.quiet !== "yes"
      )
        changeMotion();
    } catch {}
  }, []);
  useEffect(() => {
    const el = ref.current!,
      c = el.getContext("2d");
    if (!c) return;
    let w = 0,
      h = 0,
      px = -900,
      py = -900,
      frame = 0,
      last = 0,
      time = 0,
      previous = 0,
      speed = 0;
    const resize = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      const d = Math.min(devicePixelRatio, 1.35);
      el.width = w * d;
      el.height = h * d;
      c.setTransform(d, 0, 0, d, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    function move(e: PointerEvent) {
      px = e.clientX;
      py = e.clientY;
    }
    function leave() {
      px = py = -900;
    }
    function tick(n: number) {
      if (!c) return;
      frame = requestAnimationFrame(tick);
      if (n - last < (w < 660 ? 49 : 39)) return;
      time += Math.min(80, n - last) * 0.001;
      last = n;
      const sy = scrollY;
      speed = speed * 0.9 + Math.min(Math.abs(sy - previous), 100) * 0.001;
      previous = sy;
      const ink = getComputedStyle(el).getPropertyValue("--accent").trim();
      c.clearRect(0, 0, w, h);
      c.lineWidth = 1;
      c.strokeStyle = c.fillStyle = ink;
      const active = document
        .querySelector<HTMLElement>("[data-powered]")
        ?.getBoundingClientRect();
      const cx = active ? active.left + active.width / 2 : w * 0.54,
        cy = active ? active.top + active.height / 2 : h * 0.48;
      function dot(x: number, y: number, r: number) {
        c!.beginPath();
        c!.arc(x, y, r, 0, Math.PI * 2);
        c!.fill();
      }
      if (px > 0) {
        const a = c.createRadialGradient(px, py, 0, px, py, 215);
        a.addColorStop(0, ink);
        a.addColorStop(1, "transparent");
        c.fillStyle = a;
        c.globalAlpha = 0.09;
        c.fillRect(px - 215, py - 215, 430, 430);
        c.fillStyle = ink;
      }
      for (let i = 0; i < (w < 660 ? 12 : 24); i++) {
        const s = i % 2 ? 1 : -1,
          x = s === 1 ? 0 : w,
          j = Math.floor(i / 2),
          y =
            h * (0.09 + 0.27 * Math.floor(j / 3)) +
            (j % 3) * 13 +
            (s < 0 ? h * 0.09 : 0);
        const a = x + s * (w * (0.065 + 0.042 * ((i * 7) % 5))),
          b = y + (j % 2 ? 1 : -1) * Math.min(w * 0.09, 96);
        const linked = active && (w >= 760 || b > cy - active.height * 0.38);
        const end = linked
          ? cx - s * (i % 6) * 11
          : a + s * (Math.abs(y - b) + 0.11 * w);
        const pts = [
          [x, y],
          [a, y],
          [a + s * Math.abs(y - b), b],
          [end, b],
        ];
        if (linked) pts.push([end, cy], [cx, cy]);
        const near = Math.hypot(px - a, py - y) < 175;
        c.globalAlpha = near ? 0.34 : 0.13;
        c.beginPath();
        for (const [xx, yy] of pts) c.lineTo(xx, yy);
        c.stroke();
        c.globalAlpha = 0.3;
        dot(a, y, 2);
        dot(end, b, 2.5);
        const p =
          ((((time * (0.08 + 0.02 * (i % 4)) + i * 0.381 + sy * 0.00012) % 1) +
            1) %
            1) *
          (pts.length - 1);
        const k = Math.floor(p),
          f = p - k,
          X = pts[k][0] * (1 - f) + pts[k + 1][0] * f,
          Y = pts[k][1] * (1 - f) + pts[k + 1][1] * f;
        c.globalAlpha = 0.1;
        dot(X, Y, 7);
        c.globalAlpha = near || linked ? 0.92 : 0.54;
        dot(X, Y, 2.1);
      }
      c.globalAlpha = 0.16;
      c.beginPath();
      for (let x = 0; x <= w; x += 4)
        c.lineTo(
          x,
          h * 0.83 +
            (12 + speed * 43) *
              Math.sin(x * 0.019 + time) *
              Math.cos(x * 0.007 - time * 0.27),
        );
      c.stroke();
      for (let i = 0; i < (w < 660 ? 4 : 10); i++) {
        const x = ((i * 0.38197) % 1) * w + Math.sin(time * 0.4 + i) * 19,
          y =
            ((((i * 0.714 * h + time * 6 - sy * 0.07) % (h + 100)) + h + 100) %
              (h + 100)) -
            50;
        c.save();
        c.translate(x, y);
        c.rotate(i + time * 0.13);
        c.globalAlpha = 0.23;
        c.strokeRect(-10, -6, 20, 12);
        c.beginPath();
        if (i % 2)
          for (let j = -7; j < 9; j += 5) {
            c.moveTo(j, -11);
            c.lineTo(j, -6);
            c.moveTo(j, 6);
            c.lineTo(j, 11);
          }
        else {
          c.moveTo(-22, 0);
          c.lineTo(-10, 0);
          c.moveTo(10, 0);
          c.lineTo(22, 0);
          for (let j = -6; j <= 6; j += 4) {
            c.moveTo(j, -6);
            c.lineTo(j, 6);
          }
        }
        c.stroke();
        c.restore();
      }
    }
    if (!still) {
      frame = requestAnimationFrame(tick);
      window.addEventListener("pointermove", move);
      document.addEventListener("pointerleave", leave);
    }
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, [still]);
  const label = still
    ? "Play background and assembly animations"
    : "Pause background and assembly animations";
  return (
    <>
      <canvas aria-hidden className="vlcurrent" hidden={still} ref={ref} />
      <button
        className="vlmute"
        title={label}
        aria-label={label}
        onClick={changeMotion}
      >
        {still ? <Play size={16} /> : <Activity size={17} />}
      </button>
    </>
  );
}
