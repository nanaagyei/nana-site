/**
 * A bass, seen from the front with its neck to the left, measured in millimetres from the bridge.
 * Strings run G, D, A, E from the top.
 */
export const SCALE = 864;
/** Where the neck meets the body; to the left of this a string is fretted, to the right it is open. */
export const JOINT = -318;

export type Bass = { bridge: number; middle: number; gap: number; u: number };

export function layOut(w: number, h: number): Bass {
  const gap = Math.min(27, h * 0.043, w * 0.046);
  const u = (gap * 3) / 57;
  return { gap, u, middle: h * 0.6, bridge: w - 150 * u - Math.max(0, w - 900) * 0.12 };
}

export const nut = (b: Bass) => b.bridge - SCALE * b.u;
export const fretX = (b: Bass, n: number) => b.bridge - SCALE * b.u * 2 ** (-n / 12);
export function fretAt(b: Bass, x: number) {
  const mm = (x - b.bridge) / b.u;
  if (mm > JOINT) return 0;
  return Math.min(16, Math.max(1, Math.ceil(12 * Math.log2(SCALE / Math.min(SCALE, -mm)))));
}

const BODY = "M-300-32C-335-40-366-62-384-92C-400-120-384-146-352-146C-290-146-240-114-170-113C-105-112-85-163-5-165C75-167 118-95 118-8C118 92 60 172-30 169C-110 166-130 124-195 123C-280 122-330 172-428 162C-478 156-486 118-450 104C-400 86-340 74-318 32Z";
const GUARD = "M-318-34C-330-62-352-84-350-116C-292-118-232-92-170-91C-108-90-62-122 12-128C62-131 74-98 40-80C-18-54-66-48-86-14L-96 58C-112 90-198 92-262 100C-326 108-352 84-318 34Z";
const HEAD = "M-864-30C-884-34-900-46-930-48L-1050-52C-1086-50-1092-16-1070 2C-1056 16-1064 34-1040 40C-990 50-930 36-864 30Z";

export function drawBass(g: CanvasRenderingContext2D, b: Bass) {
  const rounded = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const dot = (x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  g.save();
  g.translate(b.bridge, b.middle);
  g.scale(b.u, b.u);

  // Body, in the colours of the evening.
  const body = new Path2D(BODY);
  g.save();
  g.shadowColor = "rgb(0 0 0 / 0.7)";
  g.shadowBlur = 50;
  g.shadowOffsetY = 26;
  g.fillStyle = "#1a0c06";
  g.fill(body);
  g.restore();
  g.save();
  g.clip(body);
  g.translate(-120, 0);
  g.scale(1.75, 1);
  const burst = g.createRadialGradient(0, 0, 20, 0, 0, 172);
  burst.addColorStop(0, "#ffb765");
  burst.addColorStop(0.42, "#ff8036");
  burst.addColorStop(0.68, "#b23c10");
  burst.addColorStop(0.9, "#2b1008");
  burst.addColorStop(1, "#1a0a05");
  g.fillStyle = burst;
  g.fillRect(-260, -200, 520, 400);
  g.restore();
  g.save();
  g.clip(body);
  const shine = g.createLinearGradient(0, -170, 0, 60);
  shine.addColorStop(0, "rgb(255 235 215 / 0.28)");
  shine.addColorStop(0.5, "rgb(255 235 215 / 0.03)");
  shine.addColorStop(1, "rgb(255 235 215 / 0)");
  g.fillStyle = shine;
  g.fillRect(-500, -200, 640, 400);
  g.lineWidth = 3;
  g.strokeStyle = "rgb(255 190 140 / 0.35)";
  g.stroke(body);
  g.restore();

  const guard = new Path2D(GUARD);
  g.fillStyle = "#1c1613";
  g.fill(guard);
  g.lineWidth = 1.6;
  g.strokeStyle = "rgb(255 240 225 / 0.3)";
  g.stroke(guard);
  for (const [x, y] of [[-338, -104], [-232, -88], [-120, -92], [30, -118], [-104, 52], [-190, 84], [-300, 92]] as const) { g.fillStyle = "#a79c90"; dot(x, y, 2.6); }

  // Headstock, neck, frets.
  const maple = g.createLinearGradient(0, -34, 0, 34);
  maple.addColorStop(0, "#e2ab6c");
  maple.addColorStop(1, "#a9713a");
  g.fillStyle = maple;
  g.fill(new Path2D(HEAD));
  g.fillRect(-SCALE, -35, SCALE - 290, 70);
  const board = g.createLinearGradient(0, -34, 0, 34);
  board.addColorStop(0, "#4b2f20");
  board.addColorStop(1, "#2b1a11");
  g.fillStyle = board;
  g.fillRect(-SCALE, -32.5, SCALE - 270, 65);
  g.fillStyle = "#efe4d3";
  const mid = (n: number) => -(SCALE * 2 ** (-n / 12) + SCALE * 2 ** (-(n - 1) / 12)) / 2;
  for (const n of [3, 5, 7, 9, 15, 17, 19]) dot(mid(n), 0, 4.2);
  dot(mid(12), -19, 4.2);
  dot(mid(12), 19, 4.2);
  g.fillStyle = "#c9c1b6";
  for (let n = 1; n <= 20; n++) g.fillRect(-SCALE * 2 ** (-n / 12) - 1, -32.5, 2, 65);
  g.fillStyle = "#f4ecdf";
  g.fillRect(-SCALE - 4, -32.5, 5, 65);
  g.fillStyle = "#cfc9c0";
  [-905, -950, -995, -1040].forEach((x, i) => { dot(x, -28.5 + i * 19, 7); rounded(x - 8, -84, 16, 24, 6); g.fill(); g.fillRect(x - 2.5, -64, 5, 16); });

  // The split pickup, then the bridge and two knobs.
  for (const [x, y] of [[-162, -37], [-196, 0]] as const) {
    g.fillStyle = "#0c0a09";
    rounded(x, y, 30, 37, 5);
    g.fill();
    g.fillStyle = "#b9b2a8";
    for (const s of [y + 8.5, y + 27.5]) { dot(x + 15, s - 4.5, 2.5); dot(x + 15, s + 4.5, 2.5); }
  }
  const chrome = g.createLinearGradient(0, -42, 0, 42);
  chrome.addColorStop(0, "#f2efe9");
  chrome.addColorStop(0.45, "#a09a92");
  chrome.addColorStop(0.55, "#d9d4cc");
  chrome.addColorStop(1, "#7c756d");
  g.fillStyle = chrome;
  rounded(-8, -42, 56, 84, 4);
  g.fill();
  for (let i = 0; i < 4; i++) {
    g.fillStyle = "#5c564f";
    rounded(-4, -28.5 + i * 19 - 7, 36, 14, 3);
    g.fill();
    g.fillStyle = "#e8e3db";
    rounded(-4, -28.5 + i * 19 - 6, 12, 12, 3);
    g.fill();
  }
  for (const [x, y] of [[-34, -86], [16, -104]] as const) {
    g.fillStyle = "#0d0a08";
    dot(x + 1, y + 3, 14);
    const knob = g.createLinearGradient(x, y - 13, x, y + 13);
    knob.addColorStop(0, "#f4f0ea");
    knob.addColorStop(1, "#8b847b");
    g.fillStyle = knob;
    dot(x, y, 12.5);
    g.fillStyle = "#c8c2b9";
    dot(x, y, 8.5);
  }
  g.restore();
}
