// Writes the smaller copies that lib/imageLoader.ts asks for. Run after adding or changing a picture: pnpm images
import { readdir } from "node:fs/promises";
import sharp from "sharp";

const files = (await readdir("public/images", { recursive: true })).filter((f) => f.endsWith(".webp") && !/-(640|1080)\.webp$/.test(f) && !f.includes("grain-"));
await Promise.all(files.flatMap((f) => [640, 1080].map((w) =>
  sharp(`public/images/${f}`).resize(w, null, { withoutEnlargement: true }).webp({ quality: 78, alphaQuality: 85 }).toFile(`public/images/${f.replace(".webp", `-${w}.webp`)}`),
)));
console.log(`${files.length} pictures, ${files.length * 2} smaller copies`);
