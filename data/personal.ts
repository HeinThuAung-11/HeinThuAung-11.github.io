export type Personal = {
  name: string;
  role: string;
  headline: readonly string[];
  intro: string;
  /** Shown under the title in search results and shared links. */
  summary: string;
  /** Where the site is published. */
  site: string;
  github: string;
  linkedin: string;
  email: string | null;
  /** A PDF in /public, or a public page that offers one. */
  cv: string | null;
};

export const personal: Personal = {
  name: "Hein Thu Aung",
  role: "Independent Software Engineer / Creative Developer",
  headline: ["I build things", "that exist beyond", "the ordinary."],
  intro:
    "Engineering ambitious ideas into meaningful digital experiences, products and systems.",
  summary: "The portfolio of Hein Thu Aung, the software engineer who built and runs MetaRecharge, a gaming top-up and gift-card platform for web and Android.",
  site: "https://heinthuaung-11.github.io",
  github: "https://github.com/HeinThuAung-11",
  linkedin: "https://www.linkedin.com/in/hein-thu-aung/",
  email: "heinthu92001@gmail.com",
  cv: "https://rxresu.me/heinthuaung-11/frontend-developer",
};

export const contactHref = personal.email ? `mailto:${personal.email}` : personal.linkedin;
