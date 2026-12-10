// Builds public/og.png (1200x630) from the Blender render. Run: node scripts/make-og.cjs
const sharp = require("sharp");
const path = require("path");
const root = path.join(__dirname, "..");

(async () => {
  const art = await sharp(path.join(root, "blender/renders/laptop_poster.png"))
    .resize({ height: 630, width: 700, fit: "cover", position: "right" })
    .toBuffer();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <style>
      .m{font:500 20px 'Consolas',monospace;fill:#9fa3ab;letter-spacing:2px}
      .h{font:600 64px 'Segoe UI',Arial,sans-serif;fill:#ecebe6;letter-spacing:-2px}
    </style>
    <text x="64" y="110" class="m">SOFTWARE ENGINEER · INDIA</text>
    <text x="64" y="224" class="h">I build what</text>
    <text x="64" y="300" class="h">people need, and the</text>
    <text x="64" y="376" class="h">systems that keep</text>
    <text x="64" y="452" class="h">it running.</text>
    <text x="64" y="560" class="m">KARTHICK SUBRAMANIAN</text>
  </svg>`;
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#0d0f11" } })
    .composite([{ input: art, left: 500, top: 0 }, { input: Buffer.from(svg), left: 0, top: 0 }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(root, "public/og.png"));
  console.log("og.png written");
})();
