"use client";
import { useState } from "react";
import { ArrowUpRight, Minus, Plus, RotateCcw } from "lucide-react";
import { contact, guides, modes, money, type Item } from "@/lib/studio";
import { PROJECT_REPORT_FEE } from "@/lib/cart-context";
import { Price } from "@/components/Motion";
export default function Builder({
  mode,
  products,
  failed,
}: {
  mode?: string;
  products: Item[];
  failed: boolean;
}) {
  const experiment = modes.find((m) => m === mode);
  const [platform, choose] = useState(
    experiment === "Wi-Fi"
      ? "Non-Arduino"
      : experiment === "Logic"
        ? "Undecided"
        : "Arduino",
  );
  const [project, pick] = useState<string>(experiment || "Custom"),
    [budget, limit] = useState("1500"),
    [report, include] = useState(false),
    [details, write] = useState("");
  const [counts, count] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      products
        .filter(
          (p) =>
            experiment &&
            guides[p.slug]?.mode === experiment &&
            p.stock > 0 &&
            (!experiment ||
              experiment !== "Wi-Fi" ||
              p.slug === "esp32-wifi-only") &&
            (p.category === "accessory" || experiment === "Robot") &&
            p.slug !== "breadboard-large",
        )
        .map((p) => [p.id, 1]),
    ),
  );
  const selected = products.filter((p) => counts[p.id]);
  const cost = selected.reduce((sum, p) => sum + p.price * counts[p.id], 0),
    fee = report ? PROJECT_REPORT_FEE : 0,
    total = cost + fee;
  const message = [
    "Hi VoltLab! Please quote a custom electronics build.",
    platform + " / " + project,
    "Budget: " + (budget ? money(+budget) : "Flexible"),
    ...selected.map(
      (p) =>
        counts[p.id] + " × " + p.name + " — " + money(counts[p.id] * p.price),
    ),
    "Report: " + (report ? "Yes" : "No"),
    "Listed subtotal: " + money(total),
    details,
  ].join("\n");
  return (
    <div className="wrap studio">
      <div className="tag">
        <i />
        Project planner
      </div>
      <h1>
        Custom build<span>.</span>
      </h1>
      <p>
        Choose parts or describe an idea. We’ll confirm the design and final
        price on WhatsApp.
      </p>
      <div className="workgrid planner">
        <div className="rack">
          <h2>01 &nbsp; Your project</h2>
          <div className="pills">
            {["Arduino", "Non-Arduino", "Undecided"].map((v) => (
              <button
                key={v}
                aria-pressed={v === platform}
                onClick={() => choose(v)}
              >
                {v}
              </button>
            ))}
          </div>
          <div className="fields">
            <label>
              Project type
              <select value={project} onChange={(e) => pick(e.target.value)}>
                {["Custom", ...modes, "Automation", "Security"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              Budget (₹)
              <input
                inputMode="numeric"
                placeholder="Flexible"
                value={budget}
                onChange={(e) =>
                  limit(e.target.value.replace(/\D/g, "").slice(0, 7))
                }
              />
            </label>
          </div>
          <h2>02 &nbsp; Parts & kits</h2>
          {failed && (
            <p>Prices are unavailable. Describe the parts you need below.</p>
          )}
          {products.map((p) => (
            <div key={p.id} className="orderrow">
              <div>
                {p.name}
                <small>{p.stock ? money(p.price) : "Sold out"}</small>
              </div>
              <div className="qty">
                <button
                  aria-label={"Remove " + p.name}
                  disabled={!counts[p.id]}
                  onClick={() => count({ ...counts, [p.id]: counts[p.id] - 1 })}
                >
                  <Minus size={16} />
                </button>
                {counts[p.id] || 0}
                <button
                  aria-label={"Add " + p.name}
                  disabled={(counts[p.id] || 0) >= p.stock}
                  onClick={() =>
                    count({ ...counts, [p.id]: (counts[p.id] || 0) + 1 })
                  }
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          ))}
          <h2>03 &nbsp; Finishing touches</h2>
          <button
            className="switch"
            aria-pressed={report}
            onClick={() => include(!report)}
          >
            Project report · {money(PROJECT_REPORT_FEE)}{" "}
            <b>{report ? "YES" : "NO"}</b>
          </button>
          <label>
            Requirements
            <textarea
              maxLength={600}
              rows={4}
              value={details}
              onChange={(e) => write(e.target.value)}
              placeholder="What should it do? Include any deadline or size constraints."
            />
          </label>
        </div>
        <aside className="rack summary">
          <div className="meter">
            Your estimate
            <button
              onClick={() => {
                count({});
                include(false);
                limit("1500");
                pick("Custom");
                choose("Arduino");
                write("");
              }}
            >
              <RotateCcw size={15} />
              Reset
            </button>
          </div>
          <strong aria-live="polite">
            <Price value={total} />
          </strong>
          {selected.map((p) => (
            <div className="orderrow" key={p.id}>
              <span>
                {counts[p.id]} × {p.name}
              </span>
              {money(counts[p.id] * p.price)}
            </div>
          ))}
          {report && (
            <div className="orderrow">
              Report <span>{money(fee)}</span>
            </div>
          )}
          {budget && (
            <>
              <progress max={Math.max(+budget, 1)} value={total} />
              <div>
                {money(Math.abs(+budget - total))}{" "}
                {total > +budget ? "over budget" : "remaining"}
              </div>
            </>
          )}
          <p>
            Only selected items are priced. Design, assembly, extra parts and
            delivery are quoted separately. We’ll check compatibility before
            confirming.
          </p>
          <a
            className="cta"
            target="_blank"
            rel="noopener noreferrer"
            href={contact(message)}
          >
            Request a quote <ArrowUpRight size={18} />
          </a>
          <small>
            Review your draft in WhatsApp before sending. No payment is taken
            here.
          </small>
        </aside>
      </div>
    </div>
  );
}
