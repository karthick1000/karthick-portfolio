// The laptop's own little OS, drawn into one canvas that becomes the 3D screen's texture.
// A menu with two games; the games draw into their own off-screen canvases and are composited here.
import type { Game } from "./runner";

export const SW = 930, SH = 600; // same aspect as the 3D screen (90 × 58)
const BAR = 46;
type View = "menu" | "uptime" | "packet";
export type OsAction = "up" | "down" | "left" | "right" | "start" | "downEnd" | "back";

export function createScreenOS(onExit: () => void, onAnnounce: (t: string) => void) {
  const cv = document.createElement("canvas");
  cv.width = SW; cv.height = SH;
  const g = cv.getContext("2d")!;
  let view: View = "menu", sel = 0, game: Game | null = null, gcv: HTMLCanvasElement | null = null;
  let score: [number, number] = [0, 0];
  // on a phone the screen is small, so the menu uses fewer, bigger words
  let compact = false;
  const font = (px: number, w = 400) => `${w} ${px}px ui-monospace, "JetBrains Mono", Consolas, monospace`;
  const sans = (px: number, w = 500) => `${w} ${px}px "Space Grotesk", system-ui, sans-serif`;

  const tiles = [
    { key: "uptime" as const, n: "01 · RUNNER", t: "Uptime", d: ["Keep the service up.", "Jump bugs and racks,", "duck latency spikes."], k: "SPACE / ↑ JUMP · ↓ DUCK" },
    { key: "packet" as const, n: "02 · ROUTING", t: "Packet", d: ["Steer a packet train", "across the die and", "pick up requests."], k: "ARROWS / SWIPE" },
  ];
  const tileRect = (i: number) => ({ x: 60 + i * 420, y: 170, w: 390, h: 300 });
  // one terminal-style button on the right of the title bar: "exit" in the menu, "cd .." in a game
  const exitRect = { x: SW - 150, y: 8, w: 138, h: 30 };

  async function open(key: "uptime" | "packet") {
    view = key;
    gcv = document.createElement("canvas");
    if (key === "uptime") { gcv.width = 600; gcv.height = 180; const m = await import("./runner"); game = m.startRunner(gcv, (s, b) => (score = [s, b])); }
    else { gcv.width = 480; gcv.height = 300; const m = await import("./packet"); game = m.startPacket(gcv, (s, b) => (score = [s, b])); }
    onAnnounce(key === "uptime" ? "Uptime. Space or up to jump, down to duck. Escape for the menu." : "Packet. Arrow keys to steer. Escape for the menu.");
  }
  function menu() { game?.dispose(); game = null; gcv = null; view = "menu"; onAnnounce("Menu. Left and right to choose, Enter to play, Escape to exit to the terminal."); }

  function draw(t: number) {
    g.fillStyle = "#0d1014"; g.fillRect(0, 0, SW, SH);
    // title bar
    g.fillStyle = "#161a20"; g.fillRect(0, 0, SW, BAR);
    ["#3a3f48", "#3a3f48", "#3a3f48"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(24 + i * 20, BAR / 2, 6, 0, 7); g.fill(); });
    g.fillStyle = "#8c919b"; g.font = font(compact ? 20 : 15); g.textAlign = "left"; g.textBaseline = "middle";
    g.fillText(view === "menu" ? "~/play" : `~/play/${view}`, 96, BAR / 2);
    const btn = (r: typeof exitRect, label: string) => {
      g.fillStyle = "#232831"; g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, 6); g.fill();
      g.fillStyle = "#e6e8ec"; g.font = font(compact ? 18 : 14); g.textAlign = "center"; g.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 1);
    };
    btn(exitRect, view === "menu" ? "$ exit" : "$ cd ..");

    if (view === "menu") {
      g.textAlign = "left"; g.fillStyle = "#8c919b"; g.font = font(compact ? 24 : 16); g.fillText("$ ls ~/play", 60, 130);
      tiles.forEach((tl, i) => {
        const r = tileRect(i), on = i === sel;
        g.fillStyle = on ? "#161b22" : "#12161b"; g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, 12); g.fill();
        g.lineWidth = on ? 3 : 1.5; g.strokeStyle = on ? "#ecebe6" : "#2a3039"; g.stroke();
        g.fillStyle = "#ffa46b"; g.font = font(compact ? 20 : 14); g.fillText(tl.n, r.x + 28, r.y + 40);
        if (compact) {
          g.fillStyle = "#e6e8ec"; g.font = sans(72); g.fillText(tl.t, r.x + 28, r.y + 140);
          g.fillStyle = "#c9ccd1"; g.font = sans(30, 400); g.fillText(i === 0 ? "Tap to jump" : "Swipe to steer", r.x + 28, r.y + 220);
        } else {
          g.fillStyle = "#e6e8ec"; g.font = sans(44); g.fillText(tl.t, r.x + 28, r.y + 96);
          g.font = sans(20, 400); tl.d.forEach((l, j) => g.fillText(l, r.x + 28, r.y + 146 + j * 28));
          g.fillStyle = "#8c919b"; g.font = font(13); g.fillText(tl.k, r.x + 28, r.y + 268);
        }
        if (on) { g.fillStyle = "#ecebe6"; g.font = font(14); g.textAlign = "right"; g.fillText(Math.floor(t / 500) % 2 ? "▶ ENTER" : "  ENTER", r.x + r.w - 24, r.y + 40); g.textAlign = "left"; }
      });
      g.fillStyle = "#5b6070"; g.font = font(compact ? 22 : 13); g.fillText(compact ? "tap $ exit to go back" : "← → choose · enter or click to play · esc or $ exit to go back", 60, 540);
    } else if (gcv) {
      const pad = 30, aw = SW - pad * 2, ah = SH - BAR - pad * 2;
      const s = Math.min(aw / gcv.width, ah / gcv.height);
      const w = gcv.width * s, h = gcv.height * s;
      g.imageSmoothingEnabled = view === "packet";
      g.drawImage(gcv, (SW - w) / 2, BAR + pad + (ah - h) / 2, w, h);
    }
  }

  const inside = (x: number, y: number, r: { x: number; y: number; w: number; h: number }) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

  return {
    canvas: cv,
    draw,
    setCompact(on: boolean) { compact = on; },
    get view() { return view; },
    get score() { return score; },
    /** keyboard; returns true if handled */
    key(a: OsAction) {
      if (a === "back") { if (view === "menu") onExit(); else menu(); return; }
      if (view === "menu") {
        if (a === "left" || a === "up") sel = 0;
        else if (a === "right" || a === "down") sel = 1;
        else if (a === "start") void open(tiles[sel].key);
        return;
      }
      game?.input(a);
    },
    /** a tap or click at screen pixel (x, y) */
    tap(x: number, y: number) {
      if (inside(x, y, exitRect)) { if (view === "menu") onExit(); else menu(); return; }
      if (view === "menu") {
        tiles.forEach((tl, i) => { if (inside(x, y, tileRect(i))) { sel = i; void open(tl.key); } });
        return;
      }
      game?.input(view === "uptime" ? "up" : "start");
    },
    swipe(dx: number, dy: number) {
      if (view === "menu") return;
      if (Math.abs(dx) > Math.abs(dy)) game?.input(dx > 0 ? "right" : "left");
      else game?.input(dy > 0 ? "down" : "up");
      if (view === "uptime" && dy > 0) window.setTimeout(() => game?.input("downEnd"), 450);
    },
    dispose() { game?.dispose(); },
  };
}
export type ScreenOS = ReturnType<typeof createScreenOS>;
