import type { Mode } from "@/lib/studio";
export type Experiment = {
  mode: Mode;
  on: boolean;
  resistance: number;
  distance: number;
  a: boolean;
  b: boolean;
  gate: string;
  message: string;
  speed: number;
  blink: boolean;
};
export const initial: Experiment = {
  mode: "LED",
  on: true,
  resistance: 330,
  distance: 80,
  a: true,
  b: false,
  gate: "AND",
  message: "HELLO VOLTLAB",
  speed: 1,
  blink: false,
};
export const result = (e: Experiment) =>
  e.gate === "AND"
    ? e.a && e.b
    : e.gate === "OR"
      ? e.a || e.b
      : e.gate === "XOR"
        ? e.a !== e.b
        : !e.a;
export const amps = (e: Experiment) => (e.on ? 3000 / e.resistance : 0);
export const echo = (d: number) => (d * 2) / 0.0343;
export function Bench({ e, time: t = 0 }: { e: Experiment; time?: number }) {
  const { mode, on, distance: d } = e,
    orange = "#ff762d",
    wire = "#65717a",
    ink = "#f5f3ed",
    green = "#78efbd";
  const lit = on && (!e.blink || t % 2 < 1);
  const label = (x: number, y: number, s: string, size = 17, c = ink) => (
    <text
      x={x}
      y={y}
      fill={c}
      textAnchor="middle"
      fontFamily="monospace"
      fontSize={size}
    >
      {s}
    </text>
  );
  function path(line: string, active = true) {
    return (
      <>
        <path
          d={line}
          stroke={active ? orange : wire}
          strokeWidth="3"
          fill="none"
        />
        {active && (
          <path
            d={line}
            stroke="#ffe3ab"
            strokeWidth="4"
            fill="none"
            strokeDasharray="6 42"
            strokeDashoffset={-t * 55}
          />
        )}
      </>
    );
  }
  const block = (x: number, y: number, w: number, name: string, c = orange) => (
    <g>
      <rect
        x={x - w / 2}
        y={y - 29}
        width={w}
        height={58}
        rx="8"
        fill="#101417"
        stroke={c}
        strokeWidth="2"
      />
      {label(x, y + 6, name, 16, c)}
    </g>
  );
  const lamp = (x: number, y: number, power: number) => (
    <g>
      <circle cx={x} cy={y} r={79} fill="url(#lampHalo)" opacity={power} />
      <circle
        cx={x}
        cy={y}
        r={24}
        stroke="#ffc399"
        strokeWidth="2"
        fill={power ? "#ff5528" : "#452c28"}
      />
      <circle cx={x - 7} cy={y - 8} r={6} fill="white" opacity=".66" />
    </g>
  );
  const wall = 215 + d * 1.7,
    theta = (t * Math.PI) / 4,
    x = 320 + 220 * Math.sin(theta),
    y = 179 + 100 * Math.cos(theta);
  return (
    <svg
      viewBox="0 0 640 360"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={mode + " simulation"}
    >
      <defs>
        <pattern
          id="benchGrid"
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="10" cy="10" r="1" fill="#323539" />
        </pattern>
        <radialGradient id="lampHalo">
          <stop stopColor="#ff6c18" />
          <stop offset="1" stopColor="#ff5000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="360" fill="#0c0e11" />
      <rect width="640" height="360" fill="url(#benchGrid)" />
      {mode === "LED" && (
        <>
          {path(
            "M110 180 V105 H245 l10 -14 16 28 16 -28 16 28 16 -28 16 28 10 -14 H515 V260 H110 V180",
            lit,
          )}
          {block(110, 180, 100, on ? "5 V" : "OFF", on ? green : wire)}
          {label(295, 68, e.resistance + " Ω")}
          {lamp(515, 180, lit ? Math.min(1, amps(e) / 12) : 0)}
          {label(515, 235, "LED")}
          {label(310, 310, (lit ? amps(e) : 0).toFixed(2) + " mA", 25, orange)}
          {label(110, 298, "GND", 15)}
        </>
      )}
      {mode === "Logic" && (
        <>
          {path("M110 112 H225 V166 H300", e.a)}
          {e.gate !== "NOT" && path("M110 245 H225 V198 H300", e.b)}
          {block(110, 112, 100, "A  " + Number(e.a), e.a ? green : wire)}
          {e.gate !== "NOT" &&
            block(110, 245, 100, "B  " + Number(e.b), e.b ? green : wire)}
          {path("M360 180 H530", result(e))}
          {block(320, 180, 124, e.gate)}
          {lamp(530, 180, Number(result(e)))}
          {label(530, 245, "OUT " + Number(result(e)))}
        </>
      )}
      {mode === "Distance" && (
        <>
          <rect
            x="58"
            y="98"
            width="112"
            height="164"
            rx="10"
            fill="#18416a"
            stroke="#a4d4ff"
          />
          {[145, 215].map((c) => (
            <g key={c}>
              <circle cx="114" cy={c} r="32" fill="#bbc2c8" />
              <circle cx="114" cy={c} r="26" fill="#232529" />
              <circle cx="114" cy={c} r="18" stroke={wire} fill="none" />
            </g>
          ))}
          {path("M170 145 H" + wall + " V215 H170", on)}
          {on && (
            <circle
              cx={170 + (wall - 170) * (1 - Math.abs((t % 2) - 1))}
              cy={t % 2 < 1 ? 145 : 215}
              r="9"
              fill={ink}
            />
          )}
          <rect x={wall} y="66" width="18" height="230" rx="6" fill="#939aa1" />
          {label((wall + 170) / 2, 106, d + " cm", 22, orange)}
          {label(
            320,
            327,
            on ? "Echo  " + Math.round(echo(d)) + " µs" : "Idle",
            21,
            green,
          )}
        </>
      )}
      {mode === "Robot" && (
        <>
          <ellipse
            cx="320"
            cy="179"
            rx="220"
            ry="100"
            fill="none"
            stroke="#b2bac1"
            strokeWidth="48"
          />
          <ellipse
            cx="320"
            cy="179"
            rx="220"
            ry="100"
            fill="none"
            stroke="#16181a"
            strokeWidth="15"
          />
          <g
            transform={
              "translate(" +
              x +
              " " +
              y +
              ") rotate(" +
              (Math.atan2(-100 * Math.sin(theta), 220 * Math.cos(theta)) *
                180) /
                Math.PI +
              ")"
            }
          >
            <rect
              x="-35"
              y="-26"
              width="70"
              height="52"
              rx="10"
              fill={orange}
              stroke={ink}
            />
            {[-31, 19].map((k) => (
              <rect
                key={k}
                x="-26"
                y={k}
                width="36"
                height="12"
                rx="4"
                fill="#090a0c"
                stroke={wire}
              />
            ))}
            <rect x="-18" y="-15" width="30" height="30" fill="#22252a" />
            {[-12, 0, 12].map((k) => (
              <circle
                key={k}
                cx="30"
                cy={k}
                r="4"
                fill={k === 0 ? green : ink}
              />
            ))}
          </g>
          {label(320, 174, on ? "TRACKING" : "STOPPED", 20, green)}
          {label(320, 202, e.speed + "× speed", 16)}
        </>
      )}
      {mode === "Display" && (
        <>
          {path("M103 205 V266 H470 V226", on)}
          {path("M145 205 V240 H390 V226", on)}
          {block(123, 167, 110, "UNO")}
          <rect
            x="219"
            y="95"
            width="360"
            height="132"
            rx="12"
            fill="#124937"
            stroke={green}
          />
          <rect
            x="236"
            y="112"
            width="326"
            height="98"
            rx="4"
            fill={on ? "#b6ed79" : "#325036"}
          />
          {on &&
            label(
              399,
              154,
              e.message.slice(0, Math.floor(t * 9) + 1),
              25,
              "#123024",
            )}
          {label(320, 307, "SDA  +  SCL", 17, orange)}
        </>
      )}
      {mode === "Wi-Fi" && (
        <>
          {block(112, 178, 126, "ESP32")}
          {block(521, 178, 157, "Dashboard", on ? green : wire)}
          {on &&
            [0, 1, 2, 3].map((i) => (
              <path
                key={i}
                d={"M" + (221 + i * 49) + " 110 q45 67 0 135"}
                fill="none"
                stroke={orange}
                strokeWidth="6"
                opacity={0.2 + 0.8 * ((t * 1.5 - i * 0.22 + 2) % 1)}
              />
            ))}
          {label(
            320,
            292,
            on ? "Packets sent  " + Math.floor(t * 2) : "Disconnected",
            22,
            green,
          )}
        </>
      )}
    </svg>
  );
}
