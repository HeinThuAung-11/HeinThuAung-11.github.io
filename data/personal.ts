export type Personal = {
  name: string;
  role: string;
  headline: readonly string[];
  intro: string;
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
  github: "https://github.com/HeinThuAung-11",
  linkedin: "https://www.linkedin.com/in/hein-thu-aung/",
  email: "heinthu92001@gmail.com",
  cv: "https://rxresu.me/heinthuaung-11/frontend-developer",
};

export const contactHref = personal.email ? `mailto:${personal.email}` : personal.linkedin;
