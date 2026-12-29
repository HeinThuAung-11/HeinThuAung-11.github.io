import type { Metadata } from "next";
import { personal } from "@/data/personal";

type Page = { path: string; title: string; description: string; image?: string; alt?: string };

/** Title, summary and picture for search results and for links shared in messages and on social sites. */
export function shareable({ path, title, description, image = "/images/share/home.jpg", alt = `${personal.headline.join(" ")} A black hole made of particles of light.` }: Page): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: personal.name, locale: "en_GB", url: path, title, description, images: [{ url: image, width: 1200, height: 630, alt, type: "image/jpeg" }] },
    twitter: { card: "summary_large_image", title, description, images: [{ url: image, alt }] },
  };
}
