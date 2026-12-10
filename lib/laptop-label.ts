// The underside of the laptop, drawn at runtime into one canvas: rubber feet, screws, vents,
// my name etched like a regulatory label, and a serial-number sticker. Transparent where the
// aluminium shows through. Copy is my own; the serial is made up and carries no personal data.

type Ctx = CanvasRenderingContext2D;
const SANS = '600 {s}px "Helvetica Neue", Arial, sans-serif';
const MONO = '500 {s}px ui-monospace, "JetBrains Mono", Consolas, monospace';
const f = (t: string, s: number) => t.replace("{s}", String(s));

// draw text twice, a light highlight below a dark line, so it reads as etched into metal
function etched(g: Ctx, t: string, x: number, y: number, font: string, spacing = 0) {
  g.font = font;
  g.letterSpacing = `${spacing}px`;
  g.fillStyle = "rgba(255,255,255,0.6)";
  g.fillText(t, x, y + 1.5);
  g.fillStyle = "rgba(34,37,42,0.92)";
  g.fillText(t, x, y);
  g.letterSpacing = "0px";
}

function screw(g: Ctx, x: number, y: number) {
  const r = 11;
  const grd = g.createRadialGradient(x - 3, y - 3, 1, x, y, r);
  grd.addColorStop(0, "#eef0f2"); grd.addColorStop(1, "#8d9299");
  g.fillStyle = "rgba(40,44,50,0.35)"; g.beginPath(); g.arc(x, y + 1.5, r + 1.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  // a six-lobed driver recess, drawn as a small star
  g.fillStyle = "#4a4f57"; g.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, rr = i % 2 ? 2.4 : 5;
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath(); g.fill();
}

function foot(g: Ctx, x: number, y: number, w: number) {
  g.fillStyle = "rgba(20,22,26,0.25)"; g.beginPath(); g.roundRect(x - 2, y + 3, w + 4, 30, 15); g.fill();
  const grd = g.createLinearGradient(0, y, 0, y + 28);
  grd.addColorStop(0, "#3b3e44"); grd.addColorStop(1, "#202226");
  g.fillStyle = grd; g.beginPath(); g.roundRect(x, y, w, 28, 14); g.fill();
}

function barcode(g: Ctx, x: number, y: number, w: number, h: number, seed: string) {
  let s = 0;
  for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  let cx = x;
  g.fillStyle = "#16171a";
  while (cx < x + w - 4) {
    s = (s * 1103515245 + 12345) >>> 0;
    const bw = 1.6 + ((s >> 8) % 4) * 1.4;
    if ((s >> 4) % 3) g.fillRect(cx, y, bw, h);
    cx += bw + 1.8;
  }
}

/** A W×H canvas laid on the underside of the base (the long side across). */
export function labelCanvas(scale = 1) {
  const W = 1200, H = 800;
  const c = document.createElement("canvas");
  c.width = Math.round(W * scale); c.height = Math.round(H * scale);
  const g = c.getContext("2d")!;
  g.scale(scale, scale);
  g.textBaseline = "alphabetic";

  // a faint machined border inset from the edge
  g.strokeStyle = "rgba(60,64,70,0.22)"; g.lineWidth = 2;
  g.beginPath(); g.roundRect(26, 26, W - 52, H - 52, 46); g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.4)";
  g.beginPath(); g.roundRect(28, 28.5, W - 56, H - 56, 44); g.stroke();

  // feet along the front and back
  foot(g, 70, 62, 200); foot(g, W - 270, 62, 200);
  foot(g, 70, H - 90, 200); foot(g, W - 270, H - 90, 200);

  // intake vents: two rows of slots near the back
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 34; i++) {
      const x = 330 + i * 16, y = 70 + row * 26;
      g.fillStyle = "rgba(30,33,38,0.72)"; g.beginPath(); g.roundRect(x, y, 7, 18, 3.5); g.fill();
      g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x, y + 18, 7, 1.2);
    }
  }

  // screws around the edge
  for (const [x, y] of [[60, 160], [W - 60, 160], [60, H - 160], [W - 60, H - 160], [W / 2 - 300, H - 52], [W / 2 + 300, H - 52], [W / 2 - 300, 52], [W / 2 + 300, 52]]) screw(g, x, y);

  // serial sticker
  const sx = W / 2 - 190, sy = 190;
  g.save();
  g.translate(sx + 190, sy + 60); g.rotate(-0.025); g.translate(-(sx + 190), -(sy + 60));
  g.fillStyle = "rgba(20,22,26,0.18)"; g.beginPath(); g.roundRect(sx + 2, sy + 4, 380, 120, 10); g.fill();
  g.fillStyle = "#f7f6f2"; g.beginPath(); g.roundRect(sx, sy, 380, 120, 10); g.fill();
  barcode(g, sx + 26, sy + 22, 328, 52, "KS-0001-INDIA");
  g.fillStyle = "#16171a"; g.font = f(MONO, 19); g.textAlign = "center"; g.letterSpacing = "3px";
  g.fillText("S/N  KS-0001-INDIA", sx + 190, sy + 102);
  g.letterSpacing = "0px";
  g.restore();

  // the label
  g.textAlign = "center";
  etched(g, "KARTHICK SUBRAMANIAN", W / 2, 440, f('700 {s}px "Helvetica Neue", Arial, sans-serif', 64), 14);
  etched(g, "SOFTWARE ENGINEER · INDIA", W / 2, 494, f(SANS, 21), 5);
  etched(g, "DESIGNED AND ASSEMBLED IN INDIA, ONE COMMIT AT A TIME.", W / 2, 532, f(SANS, 17), 3);
  etched(g, "MODEL KS-01 · RUNS ON FILTER COFFEE · NO USER-SERVICEABLE BUGS INSIDE", W / 2, 562, f(SANS, 17), 3);

  // a small oval badge with the wordmark
  g.strokeStyle = "rgba(52,56,62,0.7)"; g.lineWidth = 2.5;
  g.beginPath(); g.roundRect(W / 2 - 70, 594, 140, 46, 23); g.stroke();
  etched(g, "karthi.", W / 2, 627, f('700 {s}px "Helvetica Neue", Arial, sans-serif', 26), 1);

  // a row of small made-up marks, like the symbols on a real label
  g.strokeStyle = "rgba(52,56,62,0.7)"; g.lineWidth = 2.2;
  const my = 684;
  g.beginPath(); g.arc(W / 2 - 90, my, 13, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(W / 2 - 97, my); g.lineTo(W / 2 - 91, my + 6); g.lineTo(W / 2 - 82, my - 6); g.stroke();
  g.beginPath(); g.rect(W / 2 - 13, my - 13, 26, 26); g.stroke();
  g.beginPath(); g.moveTo(W / 2 - 6, my + 6); g.lineTo(W / 2 + 6, my - 6); g.stroke();
  g.beginPath(); g.moveTo(W / 2 + 77, my + 12); g.lineTo(W / 2 + 90, my - 12); g.lineTo(W / 2 + 103, my + 12); g.closePath(); g.stroke();
  etched(g, "!", W / 2 + 90, my + 9, f(SANS, 16));
  g.textAlign = "left";
  return c;
}
