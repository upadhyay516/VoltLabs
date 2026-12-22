"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { useStill } from "./Current";
import { machine } from "./machine";
const scenes = [
  [
    "Arduino",
    "Build the brain",
    "A processor, USB port and rows of pins turn a bare board into a programmable controller.",
    "PCB",
    "USB + headers",
    "Microcontroller",
    "Power on",
    "LED",
  ],
  [
    "Breadboard",
    "Sense the world",
    "Wire an ultrasonic sensor and an LED into a solderless circuit. Try changing the distance in the lab.",
    "Power rails",
    "Sensor",
    "Jumper wires",
    "Signal live",
    "Distance",
  ],
  [
    "Robot",
    "Set it moving",
    "Fit the motors, mount the controller and connect the sensor array. Watch the robot take its first turn.",
    "Drive train",
    "Chassis",
    "Motor driver",
    "Tracking",
    "Robot",
  ],
];
export default function Assembly() {
  const still = useStill(),
    [chapter, set] = useState(0),
    [chosen, pick] = useState(0);
  const root = useRef<HTMLElement>(null),
    ref = useRef<HTMLCanvasElement>(null),
    status = useRef<HTMLSpanElement>(null);
  const current = still ? chosen : chapter;
  useEffect(() => {
    const section = root.current!,
      el = ref.current!,
      pin = el.closest("article")!,
      c = el.getContext("2d");
    if (!c) return;
    let frame = 0,
      time = 0,
      last = 0,
      visible = false;
    function draw(n: number) {
      if (!visible || !c) return;
      if (!still) frame = requestAnimationFrame(draw);
      if (n - last < 30 && last) return;
      time += still ? 0 : Math.min(60, n - last) / 1000;
      last = n;
      const bounds = section.getBoundingClientRect();
      const travel = Math.max(1, bounds.height - pin.offsetHeight);
      const q = still
        ? chosen + 0.88
        : Math.min(2.999, Math.max(0, -bounds.top / travel) * 3);
      const i = Math.floor(q),
        v = q - i,
        p = Math.min(1, v / 0.83);
      if (!still) {
        set(i);
        pick(i);
      }
      const transition = still
        ? 0
        : i !== 2 && v > 0.9
          ? (v - 0.9) * 10
          : i !== 0 && v < 0.1
            ? v * 10 - 1
            : 0;
      const w = el.width;
      c.setTransform(w / 900, 0, 0, w / 900, 0, 0);
      c.clearRect(0, 0, 900, 720);
      c.save();
      const mix = Math.abs(transition) * 0.5;
      const accent = getComputedStyle(el).getPropertyValue("--accent");
      if (mix > 0) {
        c.save();
        c.globalAlpha = mix;
        c.translate(
          Math.sign(transition) * (560 - Math.abs(transition) * 280),
          0,
        );
        machine(
          c,
          i + Math.sign(transition),
          transition > 0 ? 0 : 1,
          time,
          accent,
        );
        c.restore();
      }
      c.globalAlpha = 1 - mix;
      c.translate(-transition * 280, 0);
      machine(c, i, p, time, accent);
      c.restore();
      const read =
        scenes[i][3 + Math.min(3, Math.floor(p * 3.55))] +
        "  /  " +
        Math.round(p * 100) +
        "%";
      if (status.current && status.current.textContent !== read)
        status.current.textContent = read;
      if (el.hasAttribute("data-powered") !== (v > 0.67 && v < 0.94 && !still))
        el.toggleAttribute("data-powered");
      section.style.setProperty("--progress", String(p));
    }
    function refresh() {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible) frame = requestAnimationFrame(draw);
    }
    const ob = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      refresh();
    });
    ob.observe(pin);
    const resize = new ResizeObserver(() => {
      el.width = Math.round(
        Math.min(1500, el.clientWidth * Math.min(2, devicePixelRatio)),
      );
      el.height = el.width * 0.8;
      refresh();
    });
    resize.observe(el);
    return () => {
      resize.disconnect();
      ob.disconnect();
      cancelAnimationFrame(frame);
      el.removeAttribute("data-powered");
    };
  }, [still, still ? chosen : null]);
  function go(i: number) {
    if (still) {
      pick(i);
      return;
    }
    const s = root.current!;
    window.scrollTo({
      top:
        scrollY +
        s.getBoundingClientRect().top +
        ((s.offsetHeight - s.querySelector("article")!.offsetHeight) *
          (i + 0.86)) /
          3,
      behavior: "instant",
    });
  }
  const scene = scenes[current];
  return (
    <section
      className={"vlstory" + (still ? " staticStory" : "")}
      id="assembly"
      ref={root}
      aria-label="Interactive assembly"
    >
      <article>
        <div className="wrap vlbench">
          <nav aria-label="Choose an assembly">
            {scenes.map(([title], i) => (
              <button
                key={title}
                onClick={() => go(i)}
                aria-pressed={i === current}
              >
                <b>0{i + 1}</b> {title}
              </button>
            ))}
            <a href="#builds">
              Skip to shop <ArrowDown size={14} />
            </a>
          </nav>
          <div className="vldesc" key={current}>
            <div className="tag">
              <i /> Assembly 0{current + 1} / 03
            </div>
            <h2>
              {scene[1]}
              <em>.</em>
            </h2>
            <p>{scene[2]}</p>
            <Link href={"/playground?mode=" + scene[7]}>
              Try in the lab <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="vlview">
            <canvas
              width="900"
              height="720"
              ref={ref}
              role="img"
              aria-label={scene[0] + " assembly illustration"}
            />
            <div className="vlmeter">
              <span ref={status} />
              <i />
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
export function Signature() {
  const ref = useRef<SVGSVGElement>(null),
    still = useStill();
  useEffect(() => {
    const el = ref.current!,
      parts = Array.from(el.querySelectorAll("g"));
    function draw() {
      const b = el.getBoundingClientRect(),
        q = still
          ? 1
          : Math.min(
              1,
              Math.max(
                0,
                (innerHeight - b.top) / (b.height + innerHeight * 0.18),
              ),
            );
      parts.forEach((part, i) => {
        const f = Math.pow(1 - q, 2);
        part.setAttribute(
          "transform",
          "translate(" +
            Math.sin(i * 4) * f * 104 +
            " " +
            Math.cos(i * 4) * f * 38 +
            ") rotate(" +
            f * 150 +
            " 20 20)",
        );
      });
      el.style.opacity = String(q);
      el.style.filter = "drop-shadow(0 0 " + q ** 8 * 20 + "px var(--accent))";
    }
    draw();
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", draw);
    return () => {
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", draw);
    };
  }, [still]);
  return (
    <div className="vlsign" aria-hidden>
      <svg ref={ref} viewBox="0 0 40 40" fill="currentColor">
        <g>
          <path d="M0 5h9l7 16-5 12z" />
        </g>
        <g>
          <path d="M11 33L26 2h12L18 38h-5z" />
        </g>
        <g>
          <path d="M21 35L32 15h8L28 35z" />
        </g>
      </svg>
    </div>
  );
}
