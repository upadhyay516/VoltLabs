// Orthographic workbench. Local axes are PCB width, depth and component height.
export function machine(
  c: CanvasRenderingContext2D,
  index: number,
  p: number,
  t: number,
  ink: string,
) {
  const step = (a: number, b: number) => {
    const v = Math.min(1, Math.max(0, (p - a) / (b - a)));
    return v * v * (3 - 2 * v);
  };
  const angle = -0.58 + 0.34 * p + (index === 2 ? -0.24 : 0),
    cos = Math.cos(angle),
    sin = Math.sin(angle),
    tilt = 0.66 + 0.11 * p,
    lift = Math.sqrt(1 - tilt * tilt);
  const black = "#181c23",
    gold = "#ffb550",
    white = "#fff5df",
    steel = "#cdd6db",
    orange = "#ff6519",
    rubber = "#090c12";
  c.save();
  c.translate(
    450 + (index === 2 ? step(0.84, 1) * 46 : 0),
    380 + Math.sin(t) * 5 + (index === 2 ? step(0.84, 1) * 61 : 0),
  );
  const scale = (0.78 + 0.32 * p) * (index === 2 ? 0.97 : 1);
  c.scale(scale, scale);
  function poly(points: number[][], fill: string) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  function plane(z: number, fn: () => void) {
    c.save();
    c.translate(0, -lift * z);
    c.transform(cos, sin * tilt, -sin, cos * tilt, 0, 0);
    fn();
    c.restore();
  }
  function rect(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    r = 0,
  ) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x - w / 2, y - h / 2, w, h, r);
    c.fill();
  }
  function disk(x: number, y: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  function line(a: number[][], color: string, w: number) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.lineJoin = c.lineCap = "round";
    c.beginPath();
    for (const [x, y] of a) c.lineTo(x, y);
    c.stroke();
  }
  function label(x: number, y: number, s: string, size = 13, color = white) {
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = color;
    c.font = "bold " + size + "px monospace";
    c.fillText(s, x, y);
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    col: string,
  ) {
    const pt = (a: number, b: number, k: number) => [
      a * cos - b * sin,
      (a * sin + b * cos) * tilt - k * lift,
    ];
    const a = x - w / 2,
      b = x + w / 2,
      u = y - h / 2,
      v = y + h / 2;
    const side = (
      A: number,
      B: number,
      C: number,
      D: number,
      shade: string,
    ) => {
      const face = [pt(A, B, z), pt(C, D, z), pt(C, D, z + d), pt(A, B, z + d)];
      poly(face, col);
      poly(face, shade);
    };
    side(a, u, a, v, "#0006");
    side(a, v, b, v, "#0009");
    plane(z + d, () => {
      rect(x, y, w, h, col, 2);
      rect(x, y + h / 2 - 1, w, 2, "#ffffff38");
    });
  }
  function can(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    col: string,
  ) {
    plane(z, () => disk(x, y, r, col));
    const X = x * cos - y * sin,
      Y = (x * sin + y * cos) * tilt - z * lift;
    const g = c.createLinearGradient(X - r, 0, X + r, 0);
    [rubber, col, "#fafafa", col, black, col].forEach((v, i) =>
      g.addColorStop(i / 5, v),
    );
    c.fillStyle = g;
    c.fillRect(X - r, Y - h * lift, 2 * r, h * lift);
    plane(z + h, () => {
      disk(x, y, r, col);
      disk(x, y, r * 0.84, black);
      disk(x, y, r * 0.72, steel);
    });
  }
  function glow(x: number, y: number, z: number) {
    plane(z, () => {
      c.shadowColor = orange;
      c.shadowBlur = 30;
      disk(x, y, 15, orange);
      disk(x, y, 9, gold);
      disk(x, y, 5, white);
      c.shadowBlur = 0;
    });
  }
  function part(
    start: number,
    dx: number,
    dy: number,
    height: number,
    fn: () => void,
  ) {
    const f = 1 - step(start, start + 0.23);
    c.save();
    c.translate(dx * f, dy * f - height * f * lift);
    c.rotate(f * dx * 0.00065);
    fn();
    c.restore();
  }
  function processor(x: number, y: number, z: number) {
    for (let i = -6; i <= 6; i++)
      for (const s of [-1, 1]) box(x + 14 * i, y + s * 29, z, 7, 18, 9, steel);
    box(x, y, z + 6, 196, 49, 24, black);
    plane(z + 31, () => {
      label(x, y, "ATMEGA328P", 14, steel);
      disk(x - 84, y, 5, rubber);
    });
  }
  function header(x: number, y: number, n: number, z: number) {
    box(x, y, z, n * 19, 21, 33, black);
    plane(z + 34, () => {
      for (let i = 0; i < n; i++) {
        const a = x + (i - (n - 1) / 2) * 19;
        rect(a, y, 12, 12, "#756450");
        rect(a, y, 9, 9, rubber);
      }
    });
  }
  function board() {
    box(0, 0, -14, 540, 356, 14, "#162831");
    plane(0, () => {
      for (let i = 0; i < 28; i++) {
        const x = i * 17 - 234;
        line(
          [
            [x, -148],
            [x, -97],
            [x - 42, -55],
            [x - 42, 10],
            [x - 10, 42],
            [x - 10, 150],
          ],
          "#34505a",
          2,
        );
        disk(x, -97, 3, "#9c744f");
      }
      for (const x of [-250, 250])
        for (const y of [-156, 156]) {
          disk(x, y, 11, gold);
          disk(x, y, 7, rubber);
        }
      label(93, -94, "DIGITAL   /   PWM", 12);
      label(93, 120, "POWER     ·     ANALOG IN", 12);
      label(90, -38, "UNO", 48);
      label(181, -37, "R3", 22, orange);
      label(-85, -42, "∞", 78);
      label(-90, 55, "VOLTLAB", 16);
      if (p > 0.78) {
        c.save();
        c.setLineDash([30, 130]);
        c.lineDashOffset = -t * 90;
        for (let x = -100; x < 220; x += 24)
          line(
            [
              [x, -135],
              [x, -84],
              [x - 38, -46],
              [x - 38, 10],
              [x, 48],
              [x, 150],
            ],
            ink,
            3,
          );
        c.restore();
      }
    });
  }
  function uno() {
    board();
    part(0.04, -92, -10, 155, () => {
      for (let i = 0; i < 6; i++) {
        box(-150 + i * 27, -115, 0, 19, 11, 7, steel);
        box(-150 + i * 27, -115, 7, 12, 12, 4, black);
      }
      box(-229, -121, 0, 40, 38, 15, steel);
      can(-229, -121, 15, 14, 14, orange);
    });
    part(0.26, 80, -35, 208, () => header(50, -149, 19, 0));
    part(0.16, -152, 14, 96, () => {
      box(-235, -27, 0, 110, 88, 67, steel);
      box(-291, -27, 6, 4, 72, 50, rubber);
      box(-295, -27, 23, 4, 48, 16, steel);
      plane(68, () => label(-236, -27, "USB", 18, black));
    });
    part(0.34, 139, 87, 258, () => processor(100, 54, 0));
    part(0.25, -155, 135, 82, () => {
      box(-235, 109, 0, 93, 66, 48, black);
      box(-284, 109, 5, 5, 48, 35, rubber);
      can(-143, 103, 0, 23, 56, steel);
      can(-87, 103, 0, 23, 56, steel);
    });
    part(0.53, 63, 182, 25, () => header(76, 149, 16, 0));
    if (p > 0.78) {
      glow(218, -52, 8);
      if (Math.sin(t * 5) > -0.4) glow(-135, 8, 8);
    }
  }
  function wire(
    a: number[],
    b: number[],
    height: number,
    col: string,
    start: number,
  ) {
    const f = step(start, start + 0.27);
    if (!f) return;
    const points = [];
    for (let i = 0; i <= Math.ceil(f * 48); i++) {
      const q = Math.min(f, i / 48),
        x = a[0] + (b[0] - a[0]) * q,
        y = a[1] + (b[1] - a[1]) * q;
      points.push([
        x * cos - y * sin,
        (x * sin + y * cos) * tilt -
          lift *
            (a[2] + (b[2] - a[2]) * q + height * Math.sin(Math.PI * q) ** 0.65),
      ]);
    }
    line(points, rubber, 12);
    line(points, col, 9);
    line(
      points.map(([x, y]) => [x, y - 2]),
      "#ffffff55",
      2,
    );
  }
  function bread() {
    box(0, 0, -34, 618, 308, 34, "#e9e7dc");
    plane(0, () => {
      rect(0, 0, 615, 20, "#abaea9");
      rect(0, 3, 615, 12, "#d1d4cf");
      for (const s of [-1, 1]) {
        for (let i = 0; i < 31; i++)
          for (let j = 0; j < 7; j++) {
            const x = -270 + 18 * i,
              y = s * (j < 5 ? 25 + j * 17 : 25 + j * 17 + 6);
            rect(x, y, 10, 10, "#a5a59f", 2);
            rect(x, y + 1, 7, 7, "#242734");
            if (!j && i % 5 === 0) label(x, 0, String(i), 11, black);
          }
        rect(0, s * 105, 578, 3, "#1988cb");
        rect(0, s * 148, 578, 3, "#ec5439");
        label(-291, s * 137, "+", 18, "#e63726");
      }
    });
    part(0.03, -130, -50, 100, () => {
      box(-100, -67, 5, 229, 102, 12, "#176780");
      plane(17, () => label(-96, -105, "HC-SR04", 13));
      for (const x of [-157, -45]) {
        can(x, -57, 17, 42, 69, steel);
        plane(87, () => {
          disk(x, -57, 33, rubber);
          for (let j = -24; j <= 24; j += 6) {
            const d = Math.sqrt(900 - j * j);
            line(
              [
                [x + j, -57 - d],
                [x + j, -57 + d],
              ],
              "#555e68",
              2,
            );
          }
        });
      }
    });
    part(0.2, 140, -40, 138, () => {
      box(144, 24, 0, 144, 4, 8, steel);
      box(144, 24, 6, 72, 25, 20, "#e5b880");
      ["#713c23", "#773819", "#ee4220", gold].forEach((col, i) =>
        box(121 + i * 15, 24, 6, 6, 26, 21, col),
      );
    });
    part(0.34, 154, 117, 233, () => {
      for (const x of [216, 234]) box(x, 76, 0, 4, 4, 70, steel);
      can(225, 76, 65, 28, 30, orange);
      plane(97, () => {
        disk(225, 76, 26, orange);
        disk(219, 68, 8, "#ffe3a6");
      });
      if (p > 0.82) glow(225, 76, 101);
    });
    wire([-234, 133, 3], [-162, -25, 17], 114, orange, 0.22);
    wire([-180, 116, 3], [-108, -25, 17], 135, "#2886bf", 0.32);
    wire([-54, -25, 17], [72, 25, 3], 166, "#ffac25", 0.45);
    wire([234, 76, 3], [252, 116, 3], 44, "#2682cb", 0.54);
  }
  function wheel(x: number) {
    const y = 32,
      r = 94,
      X = x * cos - y * sin,
      Y = (x * sin + y * cos) * tilt + 15;
    c.save();
    c.translate(X, Y);
    c.transform(-sin, cos * tilt, 0, lift, 0, 0);
    const d = cos / -sin,
      e = (sin * tilt - d * cos * tilt) / lift;
    for (let i = 28; i >= -28; i -= 4) {
      disk(i * d, i * e, r, i % 12 === 0 ? "#454955" : "#1c2028");
    }
    c.translate(-28 * d, -28 * e);
    disk(0, 0, r, rubber);
    disk(0, 0, 72, orange);
    disk(0, 0, 60, "#ff9c24");
    c.rotate(4 * step(0, 0.64) + step(0.84, 1));
    for (let j = 0; j < 6; j++) {
      c.rotate(Math.PI / 3);
      disk(42, 0, 13, black);
    }
    disk(0, 0, 21, steel);
    disk(0, 0, 11, black);
    c.restore();
  }
  function robot() {
    part(0.02, 151, -40, 42, () => wheel(245));
    for (const s of [-1, 1])
      part(0.1, s * 142, 74, 0, () => {
        box(s * 152, 32, -48, 139, 72, 49, "#ffb628");
        box(s * 84, 32, -47, 49, 66, 45, steel);
      });
    part(0.21, 0, -12, 143, () => {
      box(0, 0, 0, 404, 418, 18, "#353c48");
      plane(19, () => {
        rect(0, 0, 392, 405, "#1b2029");
        for (const s of [-1, 1])
          for (let i = -3; i <= 3; i++) {
            disk(178 * s, i * 56, 9, gold);
            disk(178 * s, i * 56, 5, black);
          }
        label(0, 182, "V O L T L A B   /   0 3", 14);
      });
    });
    part(0.32, 52, -15, 212, () => {
      box(0, -105, 18, 297, 133, 12, "#116673");
      processor(14, -93, 31);
      header(0, -150, 14, 30);
      box(-120, -87, 31, 51, 55, 38, steel);
    });
    part(0.39, -157, 55, 134, () => {
      box(-120, 65, 18, 67, 164, 40, black);
      for (const x of [-135, -105]) {
        box(x, 65, 58, 26, 140, 15, "#348995");
        box(x, 3, 73, 25, 14, 2, steel);
      }
    });
    part(0.43, 182, 60, 216, () => {
      box(27, 62, 18, 200, 144, 14, "#ae3827");
      for (let i = 0; i < 7; i++) box(-42 + i * 14, 50, 32, 7, 70, 48, black);
      box(86, 54, 32, 44, 104, 36, "#308bd3");
      for (let i = 0; i < 4; i++) can(86, 18 + i * 24, 68, 8, 5, steel);
    });
    part(0.48, -168, 169, 128, () => wheel(-245));
    part(0.57, 48, 183, 26, () => {
      box(0, 229, 3, 271, 52, 16, "#15615d");
      for (let x = -100; x <= 100; x += 50) {
        box(x, 229, 19, 24, 27, 12, black);
        if (p > 0.85) glow(x, 229, 33);
      }
    });
    wire([-89, -151, 66], [86, 18, 70], 125, orange, 0.52);
    wire([97, -151, 66], [86, 91, 70], 109, "#fcc335", 0.59);
  }
  c.save();
  c.globalAlpha *= 0.25;
  c.fillStyle = ink;
  c.shadowColor = ink;
  c.shadowBlur = 57;
  c.beginPath();
  c.ellipse(0, 74, 238, 96, angle, 0, 7);
  c.fill();
  c.restore();
  [uno, bread, robot][index]();
  c.restore();
}
