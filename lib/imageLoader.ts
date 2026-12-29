/** The site is plain files, so pictures are sized ahead of time by scripts/images.mjs. */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  if (!src.endsWith(".webp") || width > 1080) return src;
  return src.replace(/\.webp$/, `-${width <= 640 ? 640 : 1080}.webp`);
}
