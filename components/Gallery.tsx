"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { Maximize2, X } from "lucide-react";
import { guides, videos, contact, type Item } from "@/lib/studio";
import { Bench, initial } from "./Bench";
import Photo from "./Photo";
export default function Gallery({ p }: { p: Item }) {
  const [view, set] = useState("Photo"),
    zoom = useRef<HTMLDialogElement>(null),
    g = guides[p.slug];
  return (
    <div className="gallery">
      <div className="stage">
        {view === "Photo" ? (
          <button
            aria-label="Enlarge photo"
            onClick={() => zoom.current?.showModal()}
          >
            <Photo p={p} priority />
            <Maximize2 size={20} />
          </button>
        ) : view === "Diagram" ? (
          <Bench time={2} e={{ ...initial, mode: g.mode }} />
        ) : (
          <video
            autoPlay={false}
            controls
            playsInline
            preload="metadata"
            aria-label={p.name + " animated example without audio"}
            src={"/demo/" + videos[g.mode] + ".mp4"}
          />
        )}
      </div>
      <div className="pills">
        {(g ? ["Photo", "Diagram", "Demo"] : ["Photo"]).map((v) => (
          <button key={v} aria-pressed={view === v} onClick={() => set(v)}>
            {v}
          </button>
        ))}
      </div>
      {view !== "Photo" && (
        <p>
          <b>
            {view === "Demo" ? "Animated simulation" : "Concept diagram"} ·{" "}
          </b>
          {view === "Diagram" ? g.wiring : g.example}{" "}
          <Link
            className="under"
            href={"/playground?mode=" + encodeURIComponent(g.mode)}
          >
            Try it in the playground ↗
          </Link>
        </p>
      )}
      <dialog ref={zoom} className="zoom" onClick={() => zoom.current?.close()}>
        <button aria-label="Close photo" className="dismiss">
          <X />
        </button>
        {p.image_url && <img src={p.image_url} alt={p.name} />}
      </dialog>
    </div>
  );
}
