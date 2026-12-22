"use client";
import { useEffect, useRef, useState } from "react";
import { Layers, RotateCcw } from "lucide-react";
export default function Explorer({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, set] = useState(false),
    [label, inspect] = useState(""),
    [open, toggle] = useState(false);
  useEffect(() => {
    let live = true,
      dispose: (() => void) | undefined;
    const el = ref.current!;
    if (
      !window.WebGL2RenderingContext ||
      !el.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      })
    )
      return;
    import("./board3d")
      .then(({ mountBoard }) => {
        if (!live) return;
        dispose = mountBoard(el, inspect, () => set(false));
        set(true);
      })
      .catch(() => {
        if (live) set(false);
      });
    return () => {
      live = false;
      dispose?.();
    };
  }, []);
  return (
    <>
      <canvas
        aria-hidden
        ref={ref}
        data-open={open}
        data-pause={paused}
        className={"boardcanvas " + (ready ? "is3d" : "")}
        onClick={() => toggle(!open)}
      />
      <button
        className="expandBoard"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        {open ? <RotateCcw size={15} /> : <Layers size={15} />}
        {open ? "Reset board" : ready ? "Explode view" : "Explore board"}
      </button>
      {label && ready && <span className="boardlabel">{label}</span>}
      {open && !label && (
        <span className="boardlabel">
          {ready
            ? "Base PCB  /  Processor  /  Pin headers"
            : "USB supplies power · The chip runs code · Pins connect sensors"}
        </span>
      )}
    </>
  );
}
