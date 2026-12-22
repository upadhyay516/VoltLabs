"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, RotateCcw, Pause, Play } from "lucide-react";
import { Bench, initial, echo, amps, result } from "@/components/Bench";
import { guides, modes, type Mode, type Item } from "@/lib/studio";
import ProductCard from "@/components/ProductCard";
const lessons: Record<Mode, [string, string]> = {
  LED: [
    "Light an LED",
    "With a 5 V supply and a red LED dropping about 2 V, the resistor sees 3 V. Increase resistance to reduce the current and brightness.",
  ],
  Distance: [
    "Measure an echo",
    "The pulse travels to the wall and back. At 343 m/s, each centimetre of distance adds about 58 µs to the round trip. Motion is slowed for clarity.",
  ],
  Logic: [
    "Build a logic gate",
    "AND needs both inputs high. OR needs at least one, XOR needs exactly one, and NOT flips input A.",
  ],
  Robot: [
    "Follow a line",
    "The sensor array watches the contrast between the track and its surroundings. The controller changes wheel speeds to stay on the line. This animation assumes ideal tracking.",
  ],
  Display: [
    "Write to an LCD",
    "Send up to 16 characters to the first row of a simulated I²C display. SDA carries the data and SCL carries the clock.",
  ],
  "Wi-Fi": [
    "Send a signal",
    "Simulate an ESP32 sending two packets per second to a dashboard. This model assumes no packet loss and does not connect to a network.",
  ],
};
export default function Playground({
  products,
  start,
}: {
  products: Item[];
  start: Mode;
}) {
  const [e, set] = useState({ ...initial, mode: start }),
    [paused, pause] = useState(false),
    [t, time] = useState(0);
  const { mode } = e,
    screen = useRef<HTMLDivElement>(null);
  const update = (next: Partial<typeof e>) =>
    set((prev) => ({ ...prev, ...next }));
  function reset(mode: Mode) {
    time(0);
    set({ ...initial, mode });
    pause(matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  useEffect(
    () => pause(matchMedia("(prefers-reduced-motion: reduce)").matches),
    [],
  );
  useEffect(() => {
    if (paused || !e.on) return;
    let last = performance.now(),
      frame = 0;
    const animate = (now: number) => {
      frame = requestAnimationFrame(animate);
      if (now - last < 41) return;
      const dt = Math.min(100, now - last) / 1000;
      last = now;
      time((prev) => prev + dt * (mode === "Robot" ? e.speed : 1));
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(animate);
    });
    observer.observe(screen.current!);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [paused, e.on, e.speed, mode]);
  const matches = products.filter((p) => guides[p.slug]?.mode === mode);
  const readout =
    mode === "LED"
      ? (e.blink && t % 2 >= 1 ? 0 : amps(e)).toFixed(2) + " mA"
      : mode === "Distance"
        ? Math.round(echo(e.distance)) + " µs"
        : mode === "Logic"
          ? "OUT " + Number(result(e))
          : mode === "Display"
            ? e.message.length + " / 16"
            : mode === "Robot"
              ? e.speed + "×"
              : Math.floor(t * 2) + " packets";
  return (
    <div className="wrap studio">
      <div className="tag">
        <i />
        Virtual electronics lab
      </div>
      <h1>
        Playground<span>.</span>
      </h1>
      <div className="pills">
        {modes.map((m, i) => (
          <button
            key={m}
            aria-pressed={m === mode}
            onClick={() => {
              reset(m);
              window.history.replaceState(
                null,
                "",
                "/playground?mode=" + encodeURIComponent(m),
              );
            }}
          >
            0{i + 1} &nbsp; {m}
          </button>
        ))}
      </div>
      <div className="workgrid">
        <div className="benchview" ref={screen}>
          <div className="meter">
            <span>
              <i /> SIMULATION
            </span>
            <strong aria-live="off">{!e.on ? "OFF" : readout}</strong>
          </div>
          <Bench
            e={e}
            time={paused && mode === "Display" ? Math.max(t, 2) : t}
          />
          <div className="meter">
            <button onClick={() => pause(!paused)} disabled={!e.on}>
              {paused ? <Play size={15} /> : <Pause size={15} />}
              {paused ? "Play" : "Pause"}
            </button>
            <button onClick={() => reset(mode)}>
              <RotateCcw size={15} />
              Reset
            </button>
          </div>
        </div>
        <section className="rack">
          <h2>{lessons[mode][0]}</h2>
          <p>{lessons[mode][1]}</p>
          {mode !== "Logic" && (
            <button
              className="switch"
              aria-pressed={e.on}
              onClick={() => update({ on: !e.on })}
            >
              Power <b>{e.on ? "ON" : "OFF"}</b>
            </button>
          )}
          {mode === "LED" && (
            <>
              <label>
                Resistance · {e.resistance} Ω
                <input
                  type="range"
                  min={220}
                  max={2200}
                  step={10}
                  value={e.resistance}
                  onChange={(v) => update({ resistance: +v.target.value })}
                />
              </label>
              <button
                className="switch"
                aria-pressed={e.blink}
                onClick={() => {
                  update({ blink: !e.blink });
                  time(0);
                }}
              >
                Arduino blink <b>{e.blink ? "ON" : "OFF"}</b>
              </button>
              <code>I = (5 V − 2 V) / {e.resistance} Ω</code>
            </>
          )}
          {mode === "Distance" && (
            <label>
              Target distance · {e.distance} cm
              <input
                type="range"
                min="10"
                max="220"
                value={e.distance}
                onChange={(v) => update({ distance: +v.target.value })}
              />
            </label>
          )}
          {mode === "Robot" && (
            <label>
              Simulation speed · {e.speed}×
              <input
                type="range"
                min=".25"
                max="2"
                step=".25"
                value={e.speed}
                onChange={(v) => update({ speed: +v.target.value })}
              />
            </label>
          )}
          {mode === "Logic" && (
            <>
              <div className="pills">
                {["AND", "OR", "XOR", "NOT"].map((g) => (
                  <button
                    aria-pressed={e.gate === g}
                    key={g}
                    onClick={() => update({ gate: g })}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <button
                className="switch"
                aria-pressed={e.a}
                onClick={() => update({ a: !e.a })}
              >
                Input A <b>{+e.a}</b>
              </button>
              {e.gate !== "NOT" && (
                <button
                  className="switch"
                  aria-pressed={e.b}
                  onClick={() => update({ b: !e.b })}
                >
                  Input B <b>{+e.b}</b>
                </button>
              )}
            </>
          )}
          {mode === "Display" && (
            <label>
              LCD message
              <input
                maxLength={16}
                value={e.message}
                onChange={(v) => {
                  update({ message: v.target.value });
                  time(0);
                }}
              />
            </label>
          )}
          <Link
            className="under"
            href={"/builder?mode=" + encodeURIComponent(mode)}
          >
            Plan this project <ArrowUpRight size={17} />
          </Link>
        </section>
      </div>
      {matches.length > 0 ? (
        <section className="shelf">
          <h2>
            Shop this experiment<span>.</span>
          </h2>
          <p>
            Available parts and kits. Check the product details for what’s
            included.
          </p>
          <div className="cards">
            {matches.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : (
        <Link className="under" href="/products">
          Browse available components ↗
        </Link>
      )}
    </div>
  );
}
