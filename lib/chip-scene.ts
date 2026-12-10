// Procedural chip for the scroll dive: package → die → interconnect → compute core → transistors.
// Built in code (no model files) so it stays small. Units are arbitrary; y is up.
import * as THREE from "three";
import { stickerCanvas } from "./stickers";
import { labelCanvas } from "./laptop-label";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Tier = "high" | "low";

type Key = { target: THREE.Vector3; offset: THREE.Vector3 };

const DARK = 0x0d0f11;

// Screen contents: a few lines of routing code, drawn once into a texture.
function codeTexture() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 640;
  const g = c.getContext("2d")!;
  g.fillStyle = "#101318"; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "#1a1f27"; g.fillRect(0, 0, 1024, 44);
  ["#5b5e66", "#5b5e66", "#5b5e66"].forEach((f, i) => { g.fillStyle = f; g.beginPath(); g.arc(28 + i * 26, 22, 7, 0, 7); g.fill(); });
  g.font = "26px ui-monospace, Consolas, monospace";
  const lines: [string, string][] = [
    ["// beneath the abstraction", "#7d8590"],
    ["const route = (req: Request) =>", "#ecebe6"],
    ["  backends", "#ecebe6"],
    ["    .filter((b) => b.breaker !== \"open\")", "#ffa46b"],
    ["    .sort((a, b) => a.p95 - b.p95)[0]", "#9fb8ff"],
    ["    .serve(req);", "#ecebe6"],
    ["", ""],
    ["consumer.on(\"event\", sync);", "#ffa46b"],
  ];
  lines.forEach(([t, col], i) => {
    g.fillStyle = "#3a3f46"; g.fillText(String(i + 1).padStart(2, " "), 24, 104 + i * 52);
    g.fillStyle = col; g.fillText(t, 84, 104 + i * 52);
  });
  g.fillStyle = "#ffa46b"; g.fillRect(84, 104 + 8 * 52 - 22, 14, 28);
  g.fillStyle = "#1a1f27"; g.fillRect(0, 580, 1024, 60);
  g.fillStyle = "#ecebe6"; g.font = "24px ui-monospace, Consolas, monospace";
  g.fillText("▶  click the screen to play", 28, 618);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function createChipScene(canvas: HTMLCanvasElement, tier: Tier) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: tier === "high", alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, tier === "high" ? 2 : 1.5));
  renderer.setClearColor(DARK, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(DARK, 200, 600);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 100);
  // Studio reflections so metal and silicon read as metal, not black.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight(0xdfe6ff, 0x1a1410, 1.1));
  const key = new THREE.DirectionalLight(0xfff1e0, 2.4);
  key.position.set(-6, 10, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fb8ff, 1.2);
  rim.position.set(8, 4, -8);
  scene.add(rim);

  const disposables: { dispose(): void }[] = [];
  const box = (w: number, h: number, d: number) => {
    const g = new THREE.BoxGeometry(w, h, d);
    disposables.push(g);
    return g;
  };
  const mat = (p: THREE.MeshStandardMaterialParameters) => {
    const m = new THREE.MeshStandardMaterial(p);
    disposables.push(m);
    return m;
  };

  // ---------- Package ----------
  const substrate = new THREE.Mesh(box(12, 0.3, 12), mat({ color: 0x18261f, roughness: 0.6, metalness: 0.1 }));
  scene.add(substrate);
  // gold pads around the edge
  const padGeo = box(0.32, 0.03, 0.32);
  const padMat = mat({ color: 0xc89a4a, metalness: 1, roughness: 0.3 });
  const padPos: [number, number][] = [];
  for (let i = 0; i < 22; i++) {
    const t = -5.25 + i * 0.5;
    padPos.push([t, -5.45], [t, 5.45], [-5.45, t], [5.45, t]);
  }
  const pads = new THREE.InstancedMesh(padGeo, padMat, padPos.length);
  const m4 = new THREE.Matrix4();
  padPos.forEach(([x, z], i) => pads.setMatrixAt(i, m4.makeTranslation(x, 0.165, z)));
  scene.add(pads);
  // small surface-mount capacitors in a ring
  const capGeo = box(0.22, 0.12, 0.12);
  const capMat = mat({ color: 0x8a7a66, roughness: 0.5 });
  const caps = new THREE.InstancedMesh(capGeo, capMat, 40);
  for (let i = 0; i < 40; i++) {
    const side = i % 4, k = Math.floor(i / 4) - 5;
    const a = k * 0.62 + 0.3;
    const p = side === 0 ? [a, 4.2] : side === 1 ? [a, -4.2] : side === 2 ? [4.2, a] : [-4.2, a];
    m4.makeTranslation(p[0], 0.21, p[1]);
    if (side > 1) m4.multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2));
    caps.setMatrixAt(i, m4);
  }
  scene.add(caps);

  // ---------- Die ----------
  const die = new THREE.Mesh(box(6, 0.12, 6), mat({ color: 0x1b1f2a, roughness: 0.25, metalness: 0.6 }));
  die.position.y = 0.21;
  scene.add(die);
  const DIE_TOP = 0.27;

  // Cores: two banks of 6 x 2, with a shared cache band between them.
  const cores: { x: number; z: number }[] = [];
  const cw = 0.78, cd = 0.9;
  for (const bank of [-1, 1])
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 6; c++) cores.push({ x: -2.18 + c * 0.872, z: bank * (0.62 + cd / 2 + r * (cd + 0.1)) });
  const TARGET = 3 + 6 * 2; // bank +1, inner row, column 3
  const tc = cores[TARGET];
  const coreGeo = box(cw, 0.04, cd);
  const coreMat = mat({ color: 0xffffff, roughness: 0.45, metalness: 0.55 });
  const coreMesh = new THREE.InstancedMesh(coreGeo, coreMat, cores.length);
  const tint = new THREE.Color();
  cores.forEach((c, i) => {
    coreMesh.setMatrixAt(i, m4.makeTranslation(c.x, DIE_TOP + 0.02, c.z));
    tint.setHSL(0.6 + ((i * 37) % 10) / 160, 0.16, 0.2 + ((i * 13) % 7) / 70);
    coreMesh.setColorAt(i, tint);
  });
  coreMesh.setMatrixAt(TARGET, m4.makeScale(0, 0, 0)); // the target core is drawn separately so it can open
  scene.add(coreMesh);

  const lidMat = mat({ color: 0x3c4458, roughness: 0.45, metalness: 0.55, transparent: true });
  const lid = new THREE.Mesh(coreGeo, lidMat);
  lid.position.set(tc.x, DIE_TOP + 0.02, tc.z);
  scene.add(lid);

  // Cache band: rows of SRAM tiles
  const sramGeo = box(0.2, 0.025, 0.24);
  const sramMat = mat({ color: 0x3b3a36, roughness: 0.4, metalness: 0.8 });
  const sram = new THREE.InstancedMesh(sramGeo, sramMat, 26 * 3);
  let si = 0;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 26; c++) sram.setMatrixAt(si++, m4.makeTranslation(-2.6 + c * 0.208, DIE_TOP + 0.0125, -0.27 + r * 0.27));
  scene.add(sram);

  // Edge I/O blocks
  const ioGeo = box(0.5, 0.03, 0.18);
  const io = new THREE.InstancedMesh(ioGeo, sramMat, 20);
  for (let i = 0; i < 10; i++) {
    io.setMatrixAt(i, m4.makeTranslation(-2.5 + i * 0.555, DIE_TOP + 0.015, -2.86));
    io.setMatrixAt(10 + i, m4.makeTranslation(-2.5 + i * 0.555, DIE_TOP + 0.015, 2.86));
  }
  scene.add(io);

  // ---------- Interconnect: a mesh of wires with data pulses ----------
  const lineY = DIE_TOP + 0.05;
  const segs: [THREE.Vector3, THREE.Vector3][] = [];
  const xs = [-2.62, ...cores.slice(0, 6).map((c) => c.x + cw / 2 + 0.046)];
  const zs = [-2.62, -1.53, -0.53, 0.53, 1.53, 2.62];
  for (const x of xs) segs.push([new THREE.Vector3(x, lineY, -2.7), new THREE.Vector3(x, lineY, 2.7)]);
  for (const z of zs) segs.push([new THREE.Vector3(-2.7, lineY, z), new THREE.Vector3(2.7, lineY, z)]);
  // copper wires as thin strips so they read at every zoom level
  const wireGeo = box(1, 0.006, 0.022);
  const wireMat = mat({ color: 0xb87333, metalness: 1, roughness: 0.35, emissive: 0x3a1a08 });
  const wires = new THREE.InstancedMesh(wireGeo, wireMat, segs.length);
  const q = new THREE.Quaternion(), sc = new THREE.Vector3(), mid = new THREE.Vector3();
  segs.forEach(([p0, p1], i) => {
    const len = p0.distanceTo(p1);
    mid.lerpVectors(p0, p1, 0.5);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.abs(p1.x - p0.x) < 1e-6 ? Math.PI / 2 : 0);
    sc.set(len, 1, 1);
    wires.setMatrixAt(i, m4.compose(mid, q, sc));
  });
  scene.add(wires);

  const PULSES = tier === "high" ? 90 : 40;
  const pulseGeo = box(0.045, 0.02, 0.045);
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffa46b });
  disposables.push(pulseMat);
  const pulses = new THREE.InstancedMesh(pulseGeo, pulseMat, PULSES);
  const pulseState = Array.from({ length: PULSES }, (_, i) => ({ seg: i % segs.length, t: Math.random(), v: 0.08 + Math.random() * 0.14 }));
  scene.add(pulses);

  // ---------- Inside the target core: 4 x 4 compute tiles ----------
  const inner = new THREE.Group();
  inner.position.set(tc.x, DIE_TOP, tc.z);
  scene.add(inner);
  const tileGeo = box(0.15, 0.012, 0.17);
  const tileMat = mat({ color: 0x4a5163, roughness: 0.3, metalness: 0.8 });
  const tiles = new THREE.InstancedMesh(tileGeo, tileMat, 16);
  const TILE_TARGET = 9;
  let ti = 0;
  const tilePos: [number, number][] = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++) {
      const x = -0.27 + c * 0.18, z = -0.3 + r * 0.2;
      tilePos.push([x, z]);
      tiles.setMatrixAt(ti, ti === TILE_TARGET ? m4.makeScale(0, 0, 0) : m4.makeTranslation(x, 0.006, z));
      ti++;
    }
  inner.add(tiles);
  const [ttx, ttz] = tilePos[TILE_TARGET];
  const tileLidMat = mat({ color: 0x5a6276, roughness: 0.3, metalness: 0.8, transparent: true });
  const tileLid = new THREE.Mesh(tileGeo, tileLidMat);
  tileLid.position.set(ttx, 0.006, ttz);
  inner.add(tileLid);
  // register file strip
  const rf = new THREE.Mesh(box(0.7, 0.01, 0.05), mat({ color: 0x6b5a3a, metalness: 0.9, roughness: 0.3 }));
  rf.position.set(0, 0.005, 0.42);
  inner.add(rf);

  // ---------- Transistors under the target tile: fins, gates, contacts ----------
  const tr = new THREE.Group();
  tr.position.set(ttx, 0, ttz);
  inner.add(tr);
  const FINS = 14, GATES = 11;
  const finGeo = box(0.13, 0.0035, 0.0022);
  const finMat = mat({ color: 0x8c96a8, roughness: 0.35, metalness: 0.4 });
  const fins = new THREE.InstancedMesh(finGeo, finMat, FINS);
  for (let i = 0; i < FINS; i++) fins.setMatrixAt(i, m4.makeTranslation(0, 0.00175, -0.065 + i * 0.01));
  tr.add(fins);
  const gateGeo = box(0.0034, 0.0065, 0.15);
  const gateMat = mat({ color: 0xc0a26a, roughness: 0.3, metalness: 0.95 });
  const gates = new THREE.InstancedMesh(gateGeo, gateMat, GATES);
  for (let i = 0; i < GATES; i++) gates.setMatrixAt(i, m4.makeTranslation(-0.06 + i * 0.012, 0.00325, 0));
  tr.add(gates);
  const conGeo = box(0.0025, 0.009, 0.0025);
  const conMat = mat({ color: 0xd88a52, roughness: 0.3, metalness: 1 });
  const contacts = new THREE.InstancedMesh(conGeo, conMat, (GATES - 1) * 5);
  let ci = 0;
  for (let i = 0; i < GATES - 1; i++)
    for (let k = 0; k < 5; k++) contacts.setMatrixAt(ci++, m4.makeTranslation(-0.054 + i * 0.012, 0.0045, -0.055 + k * 0.026 + (i % 2) * 0.01));
  tr.add(contacts);
  const sub = new THREE.Mesh(box(0.15, 0.0005, 0.16), mat({ color: 0x232838, roughness: 0.6 }));
  tr.add(sub);
  tr.visible = false;


  // ---------- Laptop around the processor ----------
  // A thin aluminium unibody laptop (no logo). The processor sits on the board inside the base;
  // the top case with the keyboard lifts away to reveal it.
  const laptop = new THREE.Group();
  scene.add(laptop);
  const rrect = (w: number, d: number, r: number, hole?: [number, number, number]) => {
    const sh = new THREE.Shape();
    const x = -w / 2, y = -d / 2;
    sh.moveTo(x + r, y);
    sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r);
    sh.lineTo(x + w, y + d - r); sh.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    sh.lineTo(x + r, y + d); sh.quadraticCurveTo(x, y + d, x, y + d - r);
    sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y);
    if (hole) {
      const [hw, hd, hr] = hole;
      const p = new THREE.Path();
      const hx = -hw / 2, hy = -hd / 2;
      p.moveTo(hx + hr, hy);
      p.lineTo(hx + hw - hr, hy); p.quadraticCurveTo(hx + hw, hy, hx + hw, hy + hr);
      p.lineTo(hx + hw, hy + hd - hr); p.quadraticCurveTo(hx + hw, hy + hd, hx + hw - hr, hy + hd);
      p.lineTo(hx + hr, hy + hd); p.quadraticCurveTo(hx, hy + hd, hx, hy + hd - hr);
      p.lineTo(hx, hy + hr); p.quadraticCurveTo(hx, hy, hx + hr, hy);
      sh.holes.push(p);
    }
    return sh;
  };
  // Rounded slab from y=0 to y=h, outline w x d with corner radius r and a soft bevelled edge.
  const slab = (w: number, d: number, r: number, h: number, b: number, hole?: [number, number, number]) => {
    const g = new THREE.ExtrudeGeometry(rrect(w - 2 * b, d - 2 * b, Math.max(0.1, r - b), hole), {
      depth: Math.max(0.01, h - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 14,
    });
    g.rotateX(-Math.PI / 2);
    g.translate(0, b, 0);
    g.computeVertexNormals();
    disposables.push(g);
    return g;
  };
  const flat = (w: number, d: number, r: number) => {
    const g = new THREE.ShapeGeometry(rrect(w, d, r), 12);
    g.rotateX(-Math.PI / 2);
    disposables.push(g);
    return g;
  };
  const alu = mat({ color: 0xc3c7cd, roughness: 0.34, metalness: 0.92 });
  const W = 96, D = 66, R = 5, CZ = 12;
  // base: floor and walls (an open tub) with the board inside
  const floor = new THREE.Mesh(slab(W, D, R, 1.5, 0.6), alu);
  floor.position.set(0, -1.8, CZ);
  laptop.add(floor);
  // the underside: feet, screws, vents and my name etched like a regulatory label (seen when the laptop is flipped)
  const labelTex = new THREE.CanvasTexture(labelCanvas(tier === "high" ? 1 : 0.7));
  labelTex.colorSpace = THREE.SRGBColorSpace;
  labelTex.anisotropy = 4;
  const labelMat = new THREE.MeshStandardMaterial({ map: labelTex, transparent: true, alphaTest: 0.01, roughness: 0.5, metalness: 0.2, polygonOffset: true, polygonOffsetFactor: -2 });
  const labelGeo = new THREE.PlaneGeometry(W - 6, (W - 6) * (800 / 1200));
  labelGeo.rotateX(Math.PI / 2);
  labelGeo.rotateY(Math.PI); // reads the right way up once the laptop is turned over toward the camera
  disposables.push(labelTex, labelMat, labelGeo);
  const label = new THREE.Mesh(labelGeo, labelMat);
  label.position.set(0, -1.82, CZ);
  laptop.add(label);
  const walls = new THREE.Mesh(slab(W, D, R, 2.2, 0, [W - 2.4, D - 2.4, R - 1.2]), alu);
  walls.position.set(0, -0.3, CZ);
  laptop.add(walls);
  const board = new THREE.Mesh(box(90, 0.12, 60), mat({ color: 0x0f1f17, roughness: 0.7 }));
  board.position.set(0, -0.2, CZ);
  laptop.add(board);
  // memory, power stages and batteries around the processor
  const partGeo = box(1, 1, 1);
  const partMat = mat({ color: 0x1c1e22, roughness: 0.5, metalness: 0.3 });
  const partList: [number, number, number, number, number, number][] = [];
  for (let i = 0; i < 4; i++) {
    partList.push([-17, 0.4, -6 + i * 4, 6, 0.8, 3], [17, 0.4, -6 + i * 4, 6, 0.8, 3]);
    partList.push([-9 + i * 6, 0.9, -12, 3.4, 1.6, 3.4]);
  }
  partList.push([26, 0.7, 16, 14, 1.4, 12], [-26, 0.7, 16, 14, 1.4, 12], [0, 0.3, 26, 30, 0.4, 6]);
  const parts = new THREE.InstancedMesh(partGeo, partMat, partList.length);
  partList.forEach(([x, y, z, w, h, d], i) => parts.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d))));
  laptop.add(parts);

  // top case: aluminium deck, recessed black keyboard well, keys, glass trackpad (fades and lifts away)
  const deck = new THREE.Group();
  laptop.add(deck);
  const deckMat = mat({ color: 0xc3c7cd, roughness: 0.34, metalness: 0.92, transparent: true });
  const wellMat = mat({ color: 0x0b0c0e, roughness: 0.8, metalness: 0.1, transparent: true });
  const keyMat = mat({ color: 0x131417, roughness: 0.55, metalness: 0.15, transparent: true });
  const tpMat = mat({ color: 0xb4b8bf, roughness: 0.18, metalness: 0.85, transparent: true });
  const top = new THREE.Mesh(slab(W, D, R, 0.7, 0.32), deckMat);
  top.position.set(0, 1.9, CZ);
  deck.add(top);
  const TOPY = 2.6;
  const well = new THREE.Mesh(flat(82, 33, 1.6), wellMat);
  well.position.set(0, TOPY + 0.01, -4.5);
  deck.add(well);
  const keyGeo = new RoundedBoxGeometry(4.9, 0.36, 4.7, 2, 0.6);
  disposables.push(keyGeo);
  const KP = 5.6, KC = 14;
  const keyList: [number, number, number][] = []; // x, z, width
  for (let c = 0; c < KC; c++) keyList.push([-36.4 + c * KP, -18.2, 1]); // function row (half height via scale below)
  for (let r = 0; r < 4; r++) for (let c = 0; c < KC; c++) keyList.push([-36.4 + c * KP, -13.6 + r * KP, 1]);
  const lastZ = -13.6 + 4 * KP;
  [-36.4, -30.8, -25.2, -19.6].forEach((x) => keyList.push([x, lastZ, 1]));
  keyList.push([-0.2, lastZ, 6.4]); // space bar
  [19.6, 25.2, 30.8, 36.4].forEach((x) => keyList.push([x, lastZ, 1]));
  const keysMesh = new THREE.InstancedMesh(keyGeo, keyMat, keyList.length);
  keyList.forEach(([x, z, w], i) => {
    const fn = i < KC;
    m4.compose(new THREE.Vector3(x, TOPY + 0.2, fn ? z + 1.1 : z), new THREE.Quaternion(), new THREE.Vector3(w === 1 ? 1 : (w * KP - 0.7) / 4.9, 1, fn ? 0.5 : 1));
    keysMesh.setMatrixAt(i, m4);
  });
  deck.add(keysMesh);
  const pad = new THREE.Mesh(flat(38, 22, 1.8), tpMat);
  pad.position.set(0, TOPY + 0.015, 31.5);
  deck.add(pad);
  const deckMats = [deckMat, wellMat, keyMat, tpMat];

  // lid: thin aluminium shell, black glass bezel, screen showing code
  const hinge = new THREE.Group();
  hinge.position.set(0, 2.3, -20.2);
  hinge.rotation.x = -1.83;
  laptop.add(hinge);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 82, 24), alu);
  disposables.push(barrel.geometry);
  barrel.rotation.z = Math.PI / 2;
  barrel.position.set(0, -0.3, -0.4);
  hinge.add(barrel);
  const lidShell = new THREE.Mesh(slab(W, 64, R, 0.5, 0.22), alu);
  lidShell.position.set(0, 0, 32);
  hinge.add(lidShell);
  // sticker-bombed lid: one canvas drawn here, so no image downloads
  const stickerTex = new THREE.CanvasTexture(stickerCanvas(tier === "high" ? 1 : 0.7));
  stickerTex.colorSpace = THREE.SRGBColorSpace;
  stickerTex.anisotropy = 4;
  const stickerMat = new THREE.MeshStandardMaterial({ map: stickerTex, transparent: true, alphaTest: 0.02, roughness: 0.55, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 });
  const stickerGeo = new THREE.PlaneGeometry(W - 6, 60);
  stickerGeo.rotateX(-Math.PI / 2);
  disposables.push(stickerTex, stickerMat, stickerGeo);
  const stickers = new THREE.Mesh(stickerGeo, stickerMat);
  stickers.position.set(0, 0.53, 32);
  hinge.add(stickers);
  const glass = new THREE.Mesh(flat(W - 0.6, 63.4, R - 0.3), mat({ color: 0x050607, roughness: 0.08, metalness: 0.2 }));
  glass.rotation.x = Math.PI;
  glass.position.set(0, -0.01, 32);
  hinge.add(glass);
  const screenTex = codeTexture();
  disposables.push(screenTex);
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false });
  disposables.push(screenMat);
  const screenGeo = new THREE.PlaneGeometry(90, 58);
  disposables.push(screenGeo);
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.rotation.x = Math.PI / 2;
  screen.position.set(0, -0.02, 32.6);
  hinge.add(screen);
  const notch = new THREE.Mesh(flat(10, 2.4, 0.8), glass.material);
  notch.rotation.x = Math.PI;
  notch.position.set(0, -0.03, 61.2);
  hinge.add(notch);

  // ---------- One shared particle field ----------
  // Drawn over the scene in its own camera. Every depth uses the same points; only the target shape changes.
  const N = tier === "high" ? 3200 : 1400;
  const shapes: Float32Array[] = Array.from({ length: 6 }, () => new Float32Array(N * 3));
  const seeds = new Float32Array(N);
  const rnd = (() => { let a = 1234567; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
  for (let i = 0; i < N; i++) {
    const u = i / N, r1 = rnd(), r2 = rnd(), r3 = rnd();
    seeds[i] = r1;
    const set = (k: number, x: number, y: number, z: number) => { shapes[k][i * 3] = x; shapes[k][i * 3 + 1] = y; shapes[k][i * 3 + 2] = z; };
    // 0 · intro: loose dust drifting in the light
    set(0, (r1 - 0.5) * 5, (r2 - 0.5) * 3, (r3 - 0.5) * 2);
    // 1 · product: a screen-shaped field of light
    set(1, (r1 - 0.5) * 2.6, (r2 - 0.5) * 1.6, (r3 - 0.5) * 0.08);
    // 2 · processor: a lattice of blocks
    const gx = Math.floor(r1 * 12), gz = Math.floor(r2 * 12);
    set(2, (gx - 5.5) * 0.2 + (r3 - 0.5) * 0.12, (gz - 5.5) * 0.2 + (rnd() - 0.5) * 0.12, 0);
    // 3 · interconnect: streams in lanes (moved along x in the shader)
    const lane = Math.floor(r2 * 9);
    set(3, (r1 - 0.5) * 3.4, (lane - 4) * 0.16, (r3 - 0.5) * 0.05);
    // 4 · compute core: a ring
    const t = u * Math.PI * 2 * 7, rad = 0.85 + (r2 - 0.5) * 0.12;
    set(4, Math.cos(t) * rad, Math.sin(t) * rad, (r3 - 0.5) * 0.1);
    // 5 · transistors: vertical fins
    const fin = Math.floor(r1 * 11);
    set(5, (fin - 5) * 0.17 + (r3 - 0.5) * 0.02, (r2 - 0.5) * 1.8, (rnd() - 0.5) * 0.1);
  }
  const dustGeo = new THREE.BufferGeometry();
  shapes.forEach((a, k) => dustGeo.setAttribute(k === 0 ? "position" : "p" + k, new THREE.BufferAttribute(a, 3)));
  dustGeo.setAttribute("seed", new THREE.BufferAttribute(seeds, 1));
  disposables.push(dustGeo);
  const dustMat = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uW: { value: [1, 0, 0, 0, 0, 0] }, uTime: { value: 0 }, uPointer: { value: new THREE.Vector2(9, 9) },
      uSize: { value: 1.6 * Math.min(window.devicePixelRatio, 2) }, uAlpha: { value: 0.5 },
    },
    vertexShader: `
      attribute vec3 p1; attribute vec3 p2; attribute vec3 p3; attribute vec3 p4; attribute vec3 p5; attribute float seed;
      uniform float uW[6]; uniform float uTime; uniform vec2 uPointer; uniform float uSize;
      varying float vA;
      void main() {
        vec3 s3 = p3; s3.x = mod(s3.x + 1.7 + uTime * (0.12 + seed * 0.25), 3.4) - 1.7;
        vec3 p = position * uW[0] + p1 * uW[1] + p2 * uW[2] + s3 * uW[3] + p4 * uW[4] + p5 * uW[5];
        p += 0.03 * vec3(sin(uTime * 0.6 + seed * 40.0), cos(uTime * 0.5 + seed * 30.0), sin(uTime * 0.4 + seed * 20.0));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vec4 clip = projectionMatrix * mv;
        // the pointer stirs the field like a current of air
        vec2 ndc = clip.xy / clip.w;
        vec2 d = ndc - uPointer;
        float f = exp(-dot(d, d) / 0.03);
        ndc += normalize(d + 1e-4) * f * 0.07;
        clip.xy = ndc * clip.w;
        gl_Position = clip;
        gl_PointSize = uSize * (0.6 + seed * 0.9) * (3.0 / -mv.z);
        vA = 0.35 + 0.65 * fract(seed * 7.3);
      }`,
    fragmentShader: `
      uniform float uAlpha; varying float vA;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        if (r > 0.5) discard;
        gl_FragColor = vec4(vec3(0.9, 0.91, 0.93), (1.0 - r * 2.0) * vA * uAlpha);
      }`,
  });
  disposables.push(dustMat);
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  const dustScene = new THREE.Scene();
  dustScene.add(dust);
  const dustCam = new THREE.PerspectiveCamera(45, 1, 0.1, 20);
  dustCam.position.set(0, 0, 3.2);
  renderer.autoClear = false;

  // ---------- Camera path ----------
  const coreC = new THREE.Vector3(tc.x, DIE_TOP, tc.z);
  const tileC = new THREE.Vector3(tc.x + ttx, DIE_TOP, tc.z + ttz);
  const keys: Key[] = [
    { target: new THREE.Vector3(0, 20, 2), offset: new THREE.Vector3(128, 72, 190) }, // hero: the laptop
    { target: new THREE.Vector3(0, 6, 4), offset: new THREE.Vector3(-34, 58, 74) }, // over the keyboard
    { target: new THREE.Vector3(0, DIE_TOP, 0.4), offset: new THREE.Vector3(5.5, 13, 12) }, // processor, deck lifted
    { target: new THREE.Vector3(0.9, DIE_TOP, 0.5), offset: new THREE.Vector3(-1.3, 1.1, 1.8) }, // interconnect
    { target: coreC.clone(), offset: new THREE.Vector3(0.35, 0.85, 0.75) }, // compute core
    { target: tileC.clone(), offset: new THREE.Vector3(0.045, 0.06, 0.085) }, // transistors
  ];

  const tgt = new THREE.Vector3(), dir = new THREE.Vector3(), d2 = new THREE.Vector3();
  let progress = 0, px = 0, py = 0, sx = 0, sy = 0;
  const ease = (t: number) => t * t * (3 - 2 * t);
  const smooth = (a: number, b: number, t: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));

  // Wake: 0 = the laptop shut and centred (the intro), 1 = lid open and the laptop moved aside.
  // The lid swings open first, then the laptop glides over. Timed, so it plays the same on any frame rate.
  let wake = 1, wakeFrom = 1, wakeTo = 1, wakeT0 = 0, wakeDur = 1;
  const WAKE_MS = 1700;
  // Flip: 0 = right way up, 1 = turned over to show the label underneath. Only while shut.
  let flip = 0, flipFrom = 0, flipTo = 0, flipT0 = 0, flipDur = 1;
  const FLIP_MS = 1100;
  function stepFlip() {
    if (flip === flipTo) return;
    const t = Math.min(1, (performance.now() - flipT0) / flipDur);
    flip = flipFrom + (flipTo - flipFrom) * t;
    if (t >= 1) flip = flipTo;
  }
  function startFlip(v: number) {
    flipFrom = flip; flipTo = v; flipT0 = performance.now(); flipDur = Math.max(1, FLIP_MS * Math.abs(v - flip));
  }
  function stepWake() {
    if (wake === wakeTo) return;
    const t = Math.min(1, Math.max(0, (performance.now() - wakeT0) / wakeDur));
    wake = wakeFrom + (wakeTo - wakeFrom) * t;
    if (t >= 1) wake = wakeTo;
  }

  // Focus: fly the camera square onto the laptop screen (when someone clicks it to play)
  let focus = 0, focusTo = 0;
  const fPos = new THREE.Vector3(), fTgt = new THREE.Vector3(), fN = new THREE.Vector3();
  function screenPose() {
    laptop.updateMatrixWorld(true);
    screen.getWorldPosition(fTgt);
    fN.set(0, 0, 1).transformDirection(screen.matrixWorld);
    if (fN.dot(d2.copy(keys[0].offset)) < 0) fN.negate();
    const vfov = THREE.MathUtils.degToRad(camera.fov / 2);
    // frame the whole open laptop: the screen large, with its bezel and the keyboard below it
    const portrait = camera.aspect < 1;
    const dist = Math.max(40 / Math.tan(vfov), 50 / (Math.tan(vfov) * camera.aspect)) * (portrait ? 1.02 : 1.22);
    fPos.copy(fTgt).addScaledVector(fN, dist);
    fPos.y += dist * 0.16; // a touch from above, like sitting at a desk
    fTgt.y -= portrait ? 14 : 9;
  }
  const hitList = [screen, glass, lidShell, deck, floor, walls];
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  // On a tall phone screen the shut laptop (seen corner-on) is wider than the screen and sits off to one side.
  // While it's shut, pull the camera back until its outline fits with a margin and return the sideways
  // shift (px) that centres it. w blends this in only while shut, so opening the lid stays continuous.
  const fitBox = new THREE.Box3(), fitP = new THREE.Vector3(), fitView = new THREE.Vector3();
  function fitShutLaptop(w: number) {
    if (w <= 0 || vw / vh >= 1) return 0;
    camera.updateMatrixWorld();
    fitBox.setFromObject(laptop);
    const ty = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), tx = ty * camera.aspect;
    let lo = Infinity, hi = -Infinity;
    for (let c = 0; c < 8; c++) {
      fitP.set(c & 1 ? fitBox.max.x : fitBox.min.x, c & 2 ? fitBox.max.y : fitBox.min.y, c & 4 ? fitBox.max.z : fitBox.min.z);
      fitP.applyMatrix4(camera.matrixWorldInverse);
      const x = fitP.x / -fitP.z / tx;
      lo = Math.min(lo, x); hi = Math.max(hi, x);
    }
    const k = 1 + (Math.max(1, (hi - lo) / 1.72) - 1) * w; // 1.72 of the 2.0 NDC width: ~7% margin each side
    if (k > 1) {
      fitView.copy(camera.position).sub(tgt).multiplyScalar(k);
      camera.position.copy(tgt).add(fitView);
    }
    return ((lo + hi) / 2 / k) * (vw / 2) * w;
  }

  function placeCamera() {
    stepWake();
    stepFlip();
    // turn the shut laptop over on its long axis, lifting it a little as it rolls
    const fe = flip <= 0 ? 0 : flip >= 1 ? 1 : flip * flip * (3 - 2 * flip);
    laptop.rotation.z = Math.PI * fe;
    laptop.rotation.y = Math.sin(Math.PI * fe) * 0.28;
    laptop.position.y = Math.sin(Math.PI * fe) * 16 + 2 * fe;
    // lid: closed it lies on the deck (hinge raised a touch so it clears the keys), open at its usual angle
    const lidE = smooth(0, 0.62, wake);
    const swing = lidE < 1 ? 1 - Math.pow(1 - lidE, 3) : 1;
    hinge.rotation.x = THREE.MathUtils.lerp(0, -1.83, swing);
    hinge.position.y = 2.3 + 0.95 * (1 - smooth(0, 0.25, wake));
    const slide = smooth(0.38, 1, wake);
    const f = progress * (keys.length - 1);
    const i = Math.min(keys.length - 2, Math.floor(f));
    const t = ease(f - i);
    const A = keys[i], B = keys[i + 1];
    tgt.lerpVectors(A.target, B.target, t);
    const la = A.offset.length(), lb = B.offset.length();
    const len = Math.exp(THREE.MathUtils.lerp(Math.log(la), Math.log(lb), t));
    dir.copy(A.offset).normalize().lerp(d2.copy(B.offset).normalize(), t).normalize();
    // pointer / tilt parallax: orbit a little around the target
    sx += (px - sx) * 0.06;
    sy += (py - sy) * 0.06;
    dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), -sx * 0.12);
    dir.y += sy * 0.06 + 0.55 * (1 - slide); // shut: look down on the lid so its stickers read
    dir.normalize();
    camera.position.copy(tgt).addScaledVector(dir, len * (1 - 0.1 * (1 - slide)));
    focus += (focusTo - focus) * 0.08;
    if (Math.abs(focusTo - focus) < 0.001) focus = focusTo;
    if (focus > 0) {
      screenPose();
      const e = ease(focus);
      camera.position.lerp(fPos, e);
      tgt.lerp(fTgt, e);
    }
    camera.near = Math.max(0.0004, len * 0.02);
    camera.far = Math.max(60, len * 40);
    camera.updateProjectionMatrix();
    camera.lookAt(tgt);
    const shutX = fitShutLaptop(1 - slide);

    // Lift the keyboard deck away between the screen and the processor.
    const lift = smooth(0.21, 0.29, progress);
    deck.position.y = lift * 6;
    deckMats.forEach((m) => { m.opacity = 1 - lift; m.depthWrite = lift < 0.5; });
    deck.visible = lift < 0.99;
    // Open the target core, then the target tile, as the camera arrives.
    lidMat.opacity = 1 - smooth(0.66, 0.78, progress);
    lid.visible = lidMat.opacity > 0.01;
    tileLidMat.opacity = 1 - smooth(0.86, 0.95, progress);
    tileLid.visible = tileLidMat.opacity > 0.01;
    tr.visible = progress > 0.82;
    fog.near = len * 1.6;
    fog.far = len * 4.5;

    // particle weights: blend between the two nearest depth shapes
    const w = dustMat.uniforms.uW.value as number[];
    const fp = progress * 5, k = Math.min(4, Math.floor(fp)), kt = ease(fp - k);
    for (let j = 0; j < 6; j++) w[j] = j === k ? 1 - kt : j === k + 1 ? kt : 0;
    // the dust is only the intro's atmosphere: it fades out as the dive leaves the first screen
    dustMat.uniforms.uAlpha.value = 0.5 * (1 - smooth(0.015, 0.12, progress)) * (1 - ease(focus));

    // frame: on wide screens the laptop sits right of the intro, then the dive centres between HUD and panel
    if (vw / vh < 1) {
      camera.setViewOffset(vw, vh, shutX, vh * (0.22 * (1 - ease(focus)) * slide + 0.1 * (1 - slide)), vw, vh);
      dustCam.setViewOffset(vw, vh, 0, vh * 0.22, vw, vh);
      camera.updateProjectionMatrix();
    }
    if (vw / vh >= 1) {
      const ox = THREE.MathUtils.lerp(-0.22, 0.1, smooth(0.02, 0.2, progress)) * (1 - ease(focus)) * slide;
      camera.setViewOffset(vw, vh, vw * ox, vh * 0.12 * (1 - slide), vw, vh);
      dustCam.setViewOffset(vw, vh, vw * ox, 0, vw, vh);
      camera.updateProjectionMatrix();
    }
  }

  let lastT = 0;
  const tick = () => { const n = performance.now(); const d = lastT ? (n - lastT) / 1000 : 0; lastT = n; return d; };
  const a = new THREE.Vector3();
  function stepPulses(dt: number) {
    for (let i = 0; i < PULSES; i++) {
      const s = pulseState[i];
      s.t += s.v * dt;
      if (s.t > 1) {
        s.t = 0;
        s.seg = Math.floor(Math.random() * segs.length);
      }
      const [p0, p1] = segs[s.seg];
      a.lerpVectors(p0, p1, s.t);
      pulses.setMatrixAt(i, m4.makeTranslation(a.x, a.y + 0.004, a.z));
    }
    pulses.instanceMatrix.needsUpdate = true;
  }

  let raf = 0, running = false, animate = true, time = 0;
  function draw() {
    renderer.clear();
    // dust first, as the background; the laptop and the layers draw over it
    if ((dustMat.uniforms.uAlpha.value as number) > 0.003) {
      dustMat.uniforms.uTime.value = time;
      renderer.render(dustScene, dustCam);
      renderer.clearDepth();
    }
    renderer.render(scene, camera);
  }
  // a live screen: while someone plays, the screen shows a canvas that is redrawn every frame
  let liveTex: THREE.CanvasTexture | null = null, onFrame: ((t: number) => void) | null = null, liveN = 0;
  function frame() {
    const dt = Math.min(0.05, tick());
    // the screen is a 930×600 canvas: on the low tier, redraw and upload it every other frame (30 fps)
    if (liveTex && onFrame && (tier === "high" || (liveN++ & 1) === 0)) { onFrame(performance.now()); liveTex.needsUpdate = true; }
    if (animate) { stepPulses(dt); time += dt; }
    placeCamera();
    draw();
    raf = running ? requestAnimationFrame(frame) : 0;
  }

  let vw = 1, vh = 1;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    vw = w; vh = h;
    renderer.setSize(w, h, false);
    camera.aspect = dustCam.aspect = w / h;
    // keep the whole laptop in frame on tall phone screens
    camera.fov = w / h < 0.8 ? 54 : 38;
    dustCam.fov = w / h < 0.8 ? 70 : 45;
    // On tall screens the scene sits above the chapter panel.
    if (w / h < 1) {
      camera.setViewOffset(w, h, 0, h * 0.22, w, h);
      dustCam.setViewOffset(w, h, 0, h * 0.22, w, h);
    }
    camera.updateProjectionMatrix();
    dustCam.updateProjectionMatrix();
  }
  resize();
  stepPulses(0);
  placeCamera();
  draw();

  return {
    setProgress(p: number) { progress = Math.min(1, Math.max(0, p)); if (!running) frame(); },
    setPointer(x: number, y: number) { px = x; py = y; dustMat.uniforms.uPointer.value.set(x, -y); },
    /** Compile every shader up front so the dive doesn't hitch on first scroll. */
    compile() { renderer.compile(scene, camera); renderer.compile(dustScene, dustCam); },
    particles: N,
    webgl: renderer.capabilities.isWebGL2 ? "webgl2" : "webgl",
    setAnimate(on: boolean) { animate = on; },
    /** Is the laptop under this client point? Only near the top of the dive, where it is whole. */
    hitLaptop(clientX: number, clientY: number, any = false) {
      if (progress > 0.08 && !any) return false;
      const r = canvas.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      return ray.intersectObjects(hitList, true).length > 0;
    },
    /** Show a canvas on the laptop screen (redrawn by draw(t) every frame), or the code again with null. */
    setScreen(src: HTMLCanvasElement | null, draw?: (t: number) => void) {
      if (liveTex) { liveTex.dispose(); liveTex = null; }
      onFrame = null;
      if (src) {
        liveTex = new THREE.CanvasTexture(src);
        liveTex.colorSpace = THREE.SRGBColorSpace;
        liveTex.anisotropy = 4;
        screenMat.map = liveTex;
        onFrame = draw ?? null;
      } else screenMat.map = screenTex;
      screenMat.needsUpdate = true;
      if (!running) frame();
    },
    /** Where on the screen (0..1, top-left origin) a client point lands, or null if it misses the screen. */
    screenPoint(clientX: number, clientY: number) {
      const r = canvas.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObject(screen, false)[0];
      return hit?.uv ? { x: hit.uv.x, y: 1 - hit.uv.y } : null;
    },
    /** Fly onto the screen (true) or back out (false). Resolves when the move is nearly done. */
    focusScreen(on: boolean) {
      focusTo = on ? 1 : 0;
      if (!running) frame();
      return new Promise<void>((res) => {
        const t0 = performance.now();
        const wait = () => (Math.abs(focusTo - focus) < 0.04 || performance.now() - t0 > 1600 ? res() : requestAnimationFrame(wait));
        wait();
      });
    },
    /** Lid and position: 0 = shut and centred, 1 = open and aside. Animated unless `now`. */
    /** Turn the shut laptop over (true) to show its underside, or back (false). */
    setFlip(on: boolean) {
      startFlip(on ? 1 : 0);
      if (!running) frame();
      return new Promise<void>((res) => {
        const wait = () => (flip === flipTo ? res() : requestAnimationFrame(wait));
        wait();
      });
    },
    get flipped() { return flipTo === 1; },
    setWake(v: number, now = false) {
      // opening a flipped laptop: turn it back over first, then open the lid
      let delay = 0;
      if (v > 0 && (flip > 0 || flipTo > 0)) { startFlip(0); delay = flipDur; }
      wakeFrom = wake; wakeTo = v; wakeT0 = performance.now() + delay;
      wakeDur = now ? 1 : WAKE_MS * Math.max(0.2, Math.abs(v - wake));
      if (now) wake = v;
      if (!running) frame();
      return new Promise<void>((res) => {
        const wait = () => (wake === wakeTo ? res() : requestAnimationFrame(wait));
        wait();
      });
    },
    resize() { resize(); if (!running) frame(); },
    start() { if (running) return; running = true; tick(); raf = requestAnimationFrame(frame); },
    stop() { running = false; cancelAnimationFrame(raf); },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      disposables.forEach((d) => d.dispose());
      envRT.dispose();
      renderer.dispose();
    },
  };
}
