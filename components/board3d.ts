import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export function mountBoard(
  canvas: HTMLCanvasElement,
  inspect: (s: string) => void,
  fail: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 70);
  camera.position.z = 18;
  const board = new T.Group(),
    parts = new T.Group(),
    headers = new T.Group();
  scene.add(board);
  board.add(parts, headers);
  const metal = (color: number, metalness = 0.28, roughness = 0.4) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const carbon = metal(0x212329),
    black = metal(0x101115),
    silver = metal(0xc1ced9, 0.65, 0.22),
    gold = metal(0xe79946, 0.45),
    copper = metal(0xb04c17),
    white = metal(0xd6d7da),
    red = metal(0xe34015),
    amber = new T.MeshBasicMaterial({ color: 0xff8b22 });
  const geo = new Map<T.Group, Map<T.Material, T.BufferGeometry[]>>();
  function add(
    parent: T.Group,
    g: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    if (!geo.has(parent)) geo.set(parent, new Map());
    const batches = geo.get(parent)!;
    if (!batches.has(m)) batches.set(m, []);
    const shape = g.index ? g.toNonIndexed() : g;
    if (shape !== g) g.dispose();
    batches.get(m)!.push(shape.translate(x, y, z));
  }
  function box(
    p: T.Group,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    add(
      p,
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
      m,
      x,
      y,
      z,
    );
  }
  function cyl(
    p: T.Group,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
  ) {
    add(
      p,
      new T.CylinderGeometry(r, r, h, 28).rotateX(Math.PI / 2),
      m,
      x,
      y,
      z,
    );
  }
  function texture(
    w: number,
    h: number,
    paint: (c: CanvasRenderingContext2D) => void,
  ) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    paint(c.getContext("2d")!);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
    });
  }
  const pcb = texture(1400, 1000, (c) => {
    c.fillStyle = "#14161b";
    c.fillRect(0, 0, 1400, 1000);
    for (let i = 0; i < 44; i++) {
      const x = 180 + i * 26;
      c.strokeStyle = i % 4 ? "#422f22" : "#84502a";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(x, 60);
      c.lineTo(x, 130 + (i % 5) * 19);
      c.lineTo(x - 88, 285 + (i % 5) * 19);
      c.lineTo(x - 88, 710);
      c.lineTo(x, 805);
      c.lineTo(x, 933);
      c.stroke();
      c.fillStyle = "#c58d50";
      c.beginPath();
      c.arc(x - 88, 285 + (i % 5) * 19, 5, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "#ecedea";
    c.font = "bold 27px monospace";
    c.fillText("DIGITAL   ~   PWM", 880, 206);
    c.fillText("ANALOG IN", 1040, 798);
    c.fillText("POWER", 615, 798);
    c.font = "bold 85px sans-serif";
    c.fillText("UNO", 885, 412);
    c.lineWidth = 5;
    c.strokeStyle = "#ddd";
    c.strokeRect(866, 330, 233, 108);
    c.fillStyle = "#ff7022";
    c.font = "bold 58px sans-serif";
    c.fillText("VoltLab", 570, 405);
    c.fillStyle = "#e8e8e8";
    c.font = "bold 20px monospace";
    for (let i = 0; i < 17; i++) {
      c.fillText(String(16 - i), 391 + i * 54, 153);
      c.fillText(i < 11 ? "•" : "A" + (i - 11), 391 + i * 54, 866);
    }
    c.fillText("TX", 380, 426);
    c.fillText("RX", 380, 477);
    c.fillText("ON", 1240, 458);
  });
  box(board, copper, 0, 0, -0.06, 7.25, 5.2, 0.19, 0.09);
  box(board, black, 0, 0, -0.034, 7.26, 5.21, 0.12, 0.05);
  add(board, new T.PlaneGeometry(7.21, 5.15), pcb, 0, 0, 0.045);
  for (const x of [-3.3, 3.31])
    for (const y of [-2.25, 2.25]) {
      cyl(board, gold, x, y, 0.06, 0.174, 0.042);
      cyl(board, black, x, y, 0.085, 0.117, 0.025);
    }
  for (const y of [-2.23, 2.23])
    for (let i = 0; i < 17; i++) {
      const x = -1.57 + i * 0.278;
      box(headers, carbon, x, y, 0.31, 0.276, 0.3, 0.56, 0.023);
      box(headers, black, x, y, 0.596, 0.177, 0.17, 0.02);
      box(headers, gold, x, y, 0.61, 0.081, 0.075, 0.015);
      box(headers, gold, x, y, -0.03, 0.06, 0.06, 0.6);
    }
  box(parts, black, 0.93, -0.81, 0.15, 3.43, 0.86, 0.21, 0.055);
  box(parts, carbon, 0.93, -0.81, 0.345, 3.35, 0.69, 0.26, 0.06);
  for (let i = 0; i < 14; i++)
    for (let y of [-1.23, -0.39])
      box(parts, silver, -0.57 + i * 0.23, y, 0.238, 0.104, 0.19, 0.27, 0.02);
  const text = texture(630, 120, (c) => {
    c.fillStyle = "#babecc";
    c.font = "38px monospace";
    c.fillText("ATMEGA328P   •   16 MHz", 38, 75);
  });
  add(parts, new T.PlaneGeometry(3.04, 0.58), text, 0.93, -0.81, 0.479);
  box(parts, silver, -3.22, 0.85, 0.5, 1.53, 1.13, 0.95, 0.08);
  box(parts, black, -3.99, 0.85, 0.5, 0.018, 0.91, 0.72);
  box(parts, white, -4.01, 0.85, 0.5, 0.025, 0.54, 0.23);
  for (let y of [0.57, 1.12])
    box(parts, carbon, -3.2, y, 0.979, 0.18, 0.16, 0.02);
  box(parts, black, -3.16, -1.29, 0.4, 1.17, 0.88, 0.8, 0.08);
  add(
    parts,
    new T.CylinderGeometry(0.377, 0.377, 0.48, 36).rotateZ(Math.PI / 2),
    carbon,
    -3.81,
    -1.29,
    0.44,
  );
  add(
    parts,
    new T.CylinderGeometry(0.28, 0.28, 0.02, 36).rotateZ(Math.PI / 2),
    black,
    -4.06,
    -1.29,
    0.44,
  );
  for (let y of [-1.26, -0.49]) {
    cyl(parts, carbon, -2.02, y, 0.45, 0.31, 0.82);
    cyl(parts, silver, -2.02, y, 0.88, 0.305, 0.09);
    box(parts, black, -2.02, y, 0.93, 0.44, 0.025, 0.012);
  }
  box(parts, silver, -2.59, 2, 0.2, 0.48, 0.5, 0.32, 0.04);
  cyl(parts, red, -2.59, 2, 0.41, 0.15, 0.11);
  box(parts, carbon, -1.31, 1.14, 0.139, 0.67, 0.65, 0.22, 0.05);
  for (let i = 0; i < 7; i++)
    for (let y of [0.75, 1.54])
      box(parts, silver, -1.6 + i * 0.094, y, 0.12, 0.045, 0.18, 0.088);
  for (let i = 0; i < 6; i++)
    box(
      headers,
      gold,
      2.76 + (i % 2) * 0.24,
      0.22 + Math.floor(i / 2) * 0.26,
      0.36,
      0.076,
      0.076,
      0.7,
    );
  for (let i = 0; i < 29; i++) {
    const x = -1.42 + (i % 13) * 0.31,
      y = i < 13 ? -1.65 : i < 26 ? 1.41 : 0.76;
    box(parts, silver, x, y, 0.09, 0.208, 0.09, 0.08);
    box(parts, i % 3 ? carbon : gold, x, y, 0.135, 0.123, 0.092, 0.08);
  }
  const halo = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.14, "#ffa421");
    g.addColorStop(0.36, "#ff6200a0");
    g.addColorStop(1, "#ff550000");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const lights = [
    [-1.23, 0.31],
    [-1.23, 0.08],
    [2.63, 0.02],
  ].map(([x, y]) => {
    box(parts, amber, x, y, 0.16, 0.17, 0.1, 0.1);
    const m = new T.Mesh(new T.PlaneGeometry(1, 1), halo);
    m.position.set(x, y, 0.23);
    parts.add(m);
    return m;
  });
  const sparks = Array.from({ length: 7 }, (_, i) => {
    const m = new T.Mesh(new T.SphereGeometry(0.032, 6, 6), amber);
    board.add(m);
    m.position.x = 0.3 + i * 0.39;
    return m;
  });
  for (const [parent, batches] of geo)
    for (const [m, gs] of batches) {
      const merged = mergeGeometries(gs);
      parent.add(new T.Mesh(merged, m));
      gs.forEach((g) => g.dispose());
    }
  scene.add(new T.HemisphereLight(0xffeee3, 0xadb9d4, 1.65));
  for (const [x, y, z, color, intensity] of [
    [-4, 6, 9, 0xfff7e6, 3],
    [5, -5, 1, 0xff6600, 6],
    [-7, -2, 0, 0xff8425, 4],
    [2, 4, 2, 0xc0deff, 2],
  ]) {
    const l = new T.DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    scene.add(l);
  }
  const ray = new T.Raycaster(),
    pointer = new T.Vector2();
  let tx = 0,
    ty = 0,
    spread = 0,
    visible = false,
    frame = 0,
    elapsed = 0,
    last = 0,
    dirty = true;
  function hover(ev: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    tx = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    ty = ((ev.clientY - rect.top) / rect.height) * 2 - 1;
    pointer.set(tx, -ty);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObject(board)[0];
    if (!hit) return inspect("");
    const { x, y } = board.worldToLocal(hit.point.clone());
    inspect(
      x < -2.4
        ? y > 1.7
          ? "Reset · Restart the sketch"
          : y > 0
            ? "USB · Upload code and supply power"
            : "DC jack · External power"
        : Math.abs(y) > 1.83
          ? y > 0
            ? "Digital pins · Read or switch signals"
            : "Headers · Power and analog inputs"
          : x > -0.8 && y < -0.15
            ? "Microcontroller · Runs your sketch"
            : x < -1.6 && y < 0
              ? "Capacitors · Smooth the supply"
              : "PCB · Copper tracks connect the parts",
    );
  }
  function leave() {
    tx = ty = 0;
    inspect("");
  }
  function draw(now: number) {
    if (!visible) return;
    frame = requestAnimationFrame(draw);
    const paused = canvas.dataset.pause === "true",
      open = canvas.dataset.open === "true" ? 1 : 0;
    if (now - last < 30 && !dirty) return;
    if (paused && !dirty && spread === open) return;
    if (!paused) elapsed += Math.min((now - last) / 1000, 0.06);
    last = now;
    dirty = false;
    spread = paused ? open : spread + (open - spread) * 0.12;
    const scroll = paused
      ? 0
      : Math.min(
          1,
          Math.max(
            0,
            -canvas.getBoundingClientRect().top / canvas.clientHeight,
          ),
        );
    board.rotation.set(
      -0.53 + (paused ? 0 : ty * 0.29 + Math.sin(elapsed) * 0.045),
      0.37 + (paused ? 0 : tx * 0.38),
      0.31 + scroll * 0.42,
    );
    board.position.set(
      0.04,
      Math.sin(elapsed * 1.45) * 0.114 - spread * 0.38,
      0,
    );
    parts.position.z = spread * 1.02;
    headers.position.z = spread * 2.25;
    board.scale.setScalar(1 - 0.17 * spread - 0.12 * scroll);
    lights.forEach((m, i) =>
      m.scale.setScalar(
        i === 2 ? 0.9 : Math.sin(elapsed * 5 + i * 2) > 0.18 ? 0.82 : 0.16,
      ),
    );
    sparks.forEach((m, i) => {
      m.position.y = ((elapsed * 1.6 + i * 0.58) % 4) - 2;
      m.position.z = 0.063;
    });
    renderer.render(scene, camera);
  }
  const observe = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    cancelAnimationFrame(frame);
    if (visible) {
      dirty = true;
      frame = requestAnimationFrame(draw);
    }
  });
  observe.observe(canvas);
  const resize = new ResizeObserver(() => {
    const s = canvas.clientWidth;
    if (s) {
      renderer.setSize(s, s, false);
      dirty = true;
    }
  });
  resize.observe(canvas);
  canvas.addEventListener("pointermove", hover);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("webglcontextlost", fail);
  return () => {
    observe.disconnect();
    resize.disconnect();
    cancelAnimationFrame(frame);
    canvas.removeEventListener("pointermove", hover);
    canvas.removeEventListener("pointerleave", leave);
    canvas.removeEventListener("webglcontextlost", fail);
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
    renderer.dispose();
  };
}
