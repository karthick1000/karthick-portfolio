// Turns a Blender PNG render into AVIF + WebP sizes for the web.
// Usage: node scripts/optimize-render.cjs <src.png> <outDir> <baseName> <width,width,...>
// e.g.   node scripts/optimize-render.cjs blender/renders/chip_poster.png public/media chip-poster 900,1800
const sharp = require("sharp");
const [src, out, base, widths = "900,1800"] = process.argv.slice(2);

(async () => {
  for (const w of widths.split(",").map(Number)) {
    await sharp(src).resize({ width: w }).avif({ quality: 55, effort: 6 }).toFile(`${out}/${base}-${w}.avif`);
    await sharp(src).resize({ width: w }).webp({ quality: 78 }).toFile(`${out}/${base}-${w}.webp`);
  }
  console.log("done");
})();
