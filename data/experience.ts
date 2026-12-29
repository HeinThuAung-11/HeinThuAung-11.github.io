export type Chapter = { year: string; period: string; title: string; place: string; body: string; kind: "Work" | "Education" };

/** Newest first. */
export const chapters: readonly Chapter[] = [
  { year: "2026", period: "Mar 2026 to now", kind: "Work", title: "Building and running MetaRecharge", place: "Independent", body: "A gaming top-up and gift-card marketplace on web and Android. I design it, build it and keep it running." },
  { year: "2024", period: "Nov 2024 to Jan 2025", kind: "Work", title: "React Developer, internship", place: "Team Oreo, London", body: "Admin dashboard screens in React and TypeScript: data tables, filters and multi-step workflows." },
  { year: "2024", period: "Jan 2024 to Jan 2025", kind: "Education", title: "MSc Computer Science, Distinction", place: "Coventry University", body: "For my dissertation I built a platform that matches mentors with mentees, ranked by a Python machine learning model." },
  { year: "2022", period: "Jan 2022 to Feb 2023", kind: "Work", title: "Frontend Developer", place: "Juncture, Singapore", body: "A recruitment platform in Next.js and TypeScript, and an online store in React with cart, checkout and Stripe payments." },
  { year: "2019", period: "Dec 2019 to Dec 2021", kind: "Education", title: "BSc Computing, First Class Honours", place: "Edinburgh Napier University", body: "Advanced web technologies, secure software development, data analytics, DevOps and network services." },
  { year: "2017", period: "2017 to 2019", kind: "Education", title: "Higher National Diploma", place: "Info Myanmar University", body: "The first step, before my degree at Edinburgh Napier." },
];
