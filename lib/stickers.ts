// Stickers for the laptop lid, drawn at runtime into one canvas (no image downloads).
// Three recreate the stickers on my real laptop (the HOWZAT duck, the Machine Learning brain and a
// chibi F1 car, redrawn in generic colours with no team or sponsor marks). The rest are my own.
// Each sticker gets a die-cut white border by stamping its silhouette in a ring, then a soft shadow.

type Ctx = CanvasRenderingContext2D;
const HEAVY = '900 {s}px "Arial Black", "Helvetica Neue", Arial, sans-serif';
const MONO = '700 {s}px ui-monospace, "JetBrains Mono", Consolas, monospace';
const f = (t: string, s: number) => t.replace("{s}", String(s));

function rr(g: Ctx, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
}
function circle(g: Ctx, x: number, y: number, r: number, fill: string) {
  g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}

// --- the art, each in its own w×h box -------------------------------------------------
function howzat(g: Ctx) {
  g.lineJoin = "round";
  const word = (t: string, x: number, y: number, c: string) => {
    g.font = f(HEAVY, 84); g.lineWidth = 6; g.strokeStyle = "#1d2a18"; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y);
  };
  g.textBaseline = "alphabetic";
  word("HOW", 6, 82, "#e4d424");
  word("ZZAT", 6, 168, "#3faa3a");
  // the duck
  const dx = 300;
  g.fillStyle = "#6cc04a"; g.beginPath(); g.ellipse(dx + 30, 170, 62, 9, 0, 0, Math.PI * 2); g.fill();
  circle(g, dx + 30, 120, 46, "#f5cf1d");
  circle(g, dx + 30, 52, 40, "#f5cf1d");
  g.fillStyle = "#f5cf1d"; g.beginPath(); g.moveTo(dx + 20, 14); g.lineTo(dx + 30, 2); g.lineTo(dx + 38, 16); g.fill();
  circle(g, dx + 16, 48, 6, "#1b1b1b"); circle(g, dx + 44, 48, 6, "#1b1b1b");
  circle(g, dx + 18, 46, 2, "#fff"); circle(g, dx + 46, 46, 2, "#fff");
  g.fillStyle = "#f08a24"; g.beginPath(); g.ellipse(dx + 30, 68, 20, 9, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#b85f12"; g.lineWidth = 2; g.beginPath(); g.moveTo(dx + 12, 68); g.lineTo(dx + 48, 68); g.stroke();
  // bow tie
  g.fillStyle = "#3f9a3a"; g.beginPath(); g.moveTo(dx + 30, 92); g.lineTo(dx + 14, 84); g.lineTo(dx + 14, 100); g.closePath(); g.moveTo(dx + 30, 92); g.lineTo(dx + 46, 84); g.lineTo(dx + 46, 100); g.fill();
  // wing and feet
  g.fillStyle = "#e9bd12"; g.beginPath(); g.ellipse(dx - 8, 118, 14, 26, 0.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#f08a24";
  [dx + 8, dx + 50].forEach((x) => { g.beginPath(); g.moveTo(x - 14, 172); g.lineTo(x, 156); g.lineTo(x + 14, 172); g.closePath(); g.fill(); });
}

function brainML(g: Ctx) {
  // pink brain on the left, two words to its right, on a white sticker
  g.fillStyle = "#fbfaf6"; rr(g, -6, -4, 436, 136, 14); g.fill();
  const bx = 62, by = 64;
  [[-26, -16, 24], [0, -26, 26], [26, -14, 24], [-30, 12, 22], [0, 6, 28], [28, 14, 22], [-10, 28, 18], [14, 30, 18]].forEach(([x, y, r]) => circle(g, bx + x, by + y, r, "#f08aaa"));
  g.strokeStyle = "#b8476f"; g.lineWidth = 4; g.lineCap = "round";
  const sq = (pts: number[]) => { g.beginPath(); g.moveTo(bx + pts[0], by + pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(bx + pts[i], by + pts[i + 1], bx + pts[i + 2], by + pts[i + 3]); g.stroke(); };
  sq([0, -44, -8, -22, 2, -6, 10, 10, 0, 26, -8, 40, 0, 48]);
  sq([-40, -14, -26, -6, -32, 6]); sq([38, -16, 26, -6, 34, 8]); sq([-30, 26, -20, 20, -14, 30]); sq([20, 22, 30, 24, 32, 34]);
  g.fillStyle = "#16161a"; g.font = f(HEAVY, 46); g.textBaseline = "alphabetic";
  g.fillText("MACHINE", 138, 58); g.fillText("LEARNING", 138, 110);
}

function f1(g: Ctx) {
  // a chibi car seen from the side, big helmet; generic navy and orange, no marks
  g.lineJoin = "round";
  // rear wing
  g.fillStyle = "#1c2742"; rr(g, 6, 58, 18, 70, 4); g.fill(); rr(g, 0, 52, 46, 14, 4); g.fill();
  // body
  g.fillStyle = "#1f2d52";
  g.beginPath(); g.moveTo(24, 150); g.lineTo(26, 104); g.quadraticCurveTo(60, 86, 120, 92); g.lineTo(250, 128); g.quadraticCurveTo(286, 138, 290, 150); g.closePath(); g.fill();
  g.fillStyle = "#e9792c"; g.beginPath(); g.moveTo(70, 120); g.lineTo(230, 132); g.lineTo(226, 140); g.lineTo(66, 132); g.fill();
  g.fillStyle = "#f3c335"; g.beginPath(); g.moveTo(120, 106); g.lineTo(170, 114); g.lineTo(166, 120); g.lineTo(118, 113); g.fill();
  // front wing
  g.fillStyle = "#1c2742"; rr(g, 248, 146, 52, 10, 3); g.fill();
  // wheels with a yellow tyre band
  [[66, 150], [236, 152]].forEach(([x, y]) => {
    circle(g, x, y, 34, "#141416");
    g.strokeStyle = "#f2c230"; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 25, -2.4, -0.6); g.stroke(); g.beginPath(); g.arc(x, y, 25, 0.8, 2.4); g.stroke();
    circle(g, x, y, 12, "#2c2f36"); circle(g, x, y, 4, "#9aa0a8");
  });
  // the driver: an oversized helmet
  const hx = 142, hy = 52;
  circle(g, hx, hy, 46, "#f4f4f2");
  g.save(); g.beginPath(); g.arc(hx, hy, 46, 0, Math.PI * 2); g.clip();
  g.fillStyle = "#d83a3a"; g.fillRect(hx - 50, hy + 6, 100, 12);
  g.fillStyle = "#2f62c9"; g.fillRect(hx - 50, hy + 18, 100, 8);
  g.fillStyle = "#f3c335"; g.beginPath(); g.moveTo(hx - 10, hy - 46); g.lineTo(hx + 6, hy - 46); g.lineTo(hx - 4, hy - 10); g.lineTo(hx - 18, hy - 10); g.fill();
  g.restore();
  g.fillStyle = "#1a2230"; rr(g, hx + 4, hy - 18, 44, 22, 10); g.fill();
  g.fillStyle = "rgba(140,190,255,0.55)"; rr(g, hx + 12, hy - 14, 18, 5, 3); g.fill();
  g.strokeStyle = "#1b1b1b"; g.lineWidth = 3; g.beginPath(); g.arc(hx, hy, 46, 0, Math.PI * 2); g.stroke();
}

function worksBadge(g: Ctx) {
  circle(g, 85, 85, 84, "#15171b");
  g.strokeStyle = "#e9792c"; g.lineWidth = 3; g.beginPath(); g.arc(85, 85, 74, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#f1ece0"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = f(HEAVY, 22); g.fillText("IT WORKS", 85, 58); g.fillText("ON MY", 85, 84); g.fillText("MACHINE", 85, 110);
  g.strokeStyle = "#7fd37a"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(70, 134); g.lineTo(80, 144); g.lineTo(102, 124); g.stroke();
  g.textAlign = "left";
}

function codeTag(g: Ctx) {
  g.fillStyle = "#f1ece0"; rr(g, 0, 0, 150, 96, 18); g.fill();
  g.fillStyle = "#e0582c"; g.font = f(MONO, 58); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("</>", 75, 50); g.textAlign = "left";
}

function sudo(g: Ctx) {
  g.fillStyle = "#0e1013"; rr(g, 0, 0, 220, 70, 35); g.fill();
  g.font = f(MONO, 34); g.textBaseline = "middle";
  g.fillStyle = "#7fd37a"; g.fillText("$", 26, 36);
  g.fillStyle = "#f1ece0"; g.fillText("sudo !!", 56, 36);
}

function gpu(g: Ctx) {
  g.fillStyle = "#c9a64a";
  for (let i = 0; i < 7; i++) { const p = 22 + i * 17; g.fillRect(p, 0, 7, 14); g.fillRect(p, 142, 7, 14); g.fillRect(0, p, 14, 7); g.fillRect(142, p, 14, 7); }
  g.fillStyle = "#1e5b3a"; rr(g, 10, 10, 136, 136, 12); g.fill();
  g.fillStyle = "#2a2d33"; rr(g, 38, 38, 80, 80, 8); g.fill();
  g.strokeStyle = "#8e939b"; g.lineWidth = 2; rr(g, 44, 44, 68, 68, 5); g.stroke();
  g.fillStyle = "#f1ece0"; g.font = f(HEAVY, 22); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("GPU", 78, 79); g.textAlign = "left";
}

function coffee(g: Ctx) {
  g.fillStyle = "#f1ece0"; rr(g, 0, 0, 230, 150, 22); g.fill();
  g.strokeStyle = "#7a7f88"; g.lineWidth = 4; g.lineCap = "round";
  [36, 54, 72].forEach((x) => { g.beginPath(); g.moveTo(x, 44); g.bezierCurveTo(x - 8, 34, x + 8, 26, x, 14); g.stroke(); });
  g.fillStyle = "#6b3f22"; g.beginPath(); g.moveTo(22, 54); g.lineTo(88, 54); g.lineTo(80, 126); g.quadraticCurveTo(55, 136, 30, 126); g.closePath(); g.fill();
  g.strokeStyle = "#6b3f22"; g.lineWidth = 8; g.beginPath(); g.arc(90, 82, 14, -1.3, 1.3); g.stroke();
  g.fillStyle = "#1b1b1b"; g.font = f(HEAVY, 26); g.textBaseline = "middle";
  g.fillText("coffee", 112, 62); g.font = f(MONO, 24); g.fillText("→ code", 112, 96);
}

function stream(g: Ctx) {
  g.fillStyle = "#24324f"; rr(g, 0, 0, 250, 76, 38); g.fill();
  ["#f1ece0", "#f1ece0", "#e9792c", "#f1ece0", "#f1ece0"].forEach((c, i) => { g.fillStyle = c; rr(g, 26 + i * 30, 26, 20, 24, 5); g.fill(); });
  g.strokeStyle = "#f1ece0"; g.lineWidth = 5; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(182, 38); g.lineTo(222, 38); g.moveTo(208, 26); g.lineTo(222, 38); g.lineTo(208, 50); g.stroke();
}

function shipIt(g: Ctx) {
  g.fillStyle = "#e0582c"; rr(g, 0, 0, 200, 84, 12); g.fill();
  g.fillStyle = "#fff8ea"; g.font = f(HEAVY, 40); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SHIP IT", 100, 44); g.textAlign = "left";
}

// --- die-cut ---------------------------------------------------------------------------
function dieCut(w: number, h: number, art: (g: Ctx) => void, k: number) {
  const pad = 22;
  const a = document.createElement("canvas");
  a.width = Math.ceil((w + pad * 2) * k); a.height = Math.ceil((h + pad * 2) * k);
  const ag = a.getContext("2d")!;
  ag.scale(k, k); ag.translate(pad, pad); art(ag);
  // white silhouette
  const sil = document.createElement("canvas");
  sil.width = a.width; sil.height = a.height;
  const sg = sil.getContext("2d")!;
  sg.drawImage(a, 0, 0); sg.globalCompositeOperation = "source-in"; sg.fillStyle = "#fbfaf6"; sg.fillRect(0, 0, sil.width, sil.height);
  const out = document.createElement("canvas");
  out.width = a.width; out.height = a.height;
  const og = out.getContext("2d")!;
  const r = 11 * k;
  og.save();
  og.shadowColor = "rgba(0,0,0,0.35)"; og.shadowBlur = 6 * k; og.shadowOffsetY = 2 * k;
  for (let i = 0; i < 20; i++) { const t = (i / 20) * Math.PI * 2; og.drawImage(sil, Math.cos(t) * r, Math.sin(t) * r); }
  og.restore();
  for (let i = 0; i < 20; i++) { const t = (i / 20) * Math.PI * 2; og.drawImage(sil, Math.cos(t) * r * 0.6, Math.sin(t) * r * 0.6); }
  og.drawImage(a, 0, 0);
  return out;
}

// x, y = centre on a 1200 × 800 lid (top edge = hinge), rotation in degrees, scale
const LAYOUT: [(g: Ctx) => void, number, number, number, number, number, number][] = [
  [howzat, 380, 170, 300, 245, -7, 1],
  [brainML, 430, 128, 150, 530, -90, 0.85],
  [f1, 300, 190, 890, 520, 6, 1.15],
  [worksBadge, 170, 170, 720, 200, 9, 0.95],
  [codeTag, 150, 96, 600, 450, -12, 0.95],
  [sudo, 220, 70, 1010, 140, -6, 1],
  [gpu, 156, 156, 430, 640, 14, 0.9],
  [coffee, 230, 150, 660, 680, -4, 0.9],
  [stream, 250, 76, 1000, 740, 5, 0.85],
  [shipIt, 200, 84, 1040, 290, 11, 0.8],
];

/** The lid's sticker sheet: 1200 × 800 logical units, drawn at `scale` (1 = 1200 px wide). */
export function stickerCanvas(scale = 1) {
  const c = document.createElement("canvas");
  c.width = Math.round(1200 * scale); c.height = Math.round(800 * scale);
  const g = c.getContext("2d")!;
  for (const [art, w, h, x, y, rot, s] of LAYOUT) {
    const k = scale * s * 1.1;
    const st = dieCut(w, h, art, k);
    g.save();
    g.translate(x * scale, y * scale);
    g.rotate((rot * Math.PI) / 180);
    g.drawImage(st, -st.width / 2, -st.height / 2);
    g.restore();
  }
  return c;
}
