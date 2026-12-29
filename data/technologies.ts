export type Category = "Frontend" | "Backend" | "Infrastructure";
export type Technology = {
  id: string;
  name: string;
  category: Category;
  about: string;
  /** Place in the constellation. Landscape: x right, y up, z toward you. Portrait: x, y. */
  at: [number, number, number];
  atTall: [number, number];
};

export const categories: readonly Category[] = ["Frontend", "Backend", "Infrastructure"];

export const technologies: readonly Technology[] = [
  { id: "react", name: "React", category: "Frontend", about: "Interfaces built from small, reusable parts. The base of everything I put on a screen.", at: [-0.35, 0.72, 0.3], atTall: [-0.42, 1.18] },
  { id: "next", name: "Next.js", category: "Frontend", about: "Routing, server rendering and fast first loads for React. It runs the MetaRecharge website and this one.", at: [0.42, 1.12, -0.2], atTall: [0.3, 1.34] },
  { id: "typescript", name: "TypeScript", category: "Frontend", about: "Types shared from the database to the button, so mistakes show up before customers do.", at: [0.32, 0.42, 0.55], atTall: [0.05, 0.98] },
  { id: "javascript", name: "JavaScript", category: "Frontend", about: "The language underneath it all, in the browser and on the server.", at: [-0.62, 0.05, -0.1], atTall: [-0.5, 0.74] },
  { id: "tailwind", name: "Tailwind CSS", category: "Frontend", about: "Design tokens and layout kept close to the markup. This site’s design system is built on it.", at: [-0.62, 1.3, -0.4], atTall: [-0.45, 1.5] },
  { id: "node", name: "Node.js", category: "Backend", about: "Servers and workers. MetaRecharge’s API and its background jobs run on it.", at: [0.55, -0.32, 0.2], atTall: [0.02, 0.52] },
  { id: "rest", name: "REST APIs", category: "Backend", about: "Clear contracts between clients, servers and outside services.", at: [1.18, 0.4, 0.45], atTall: [0.52, 0.82] },
  { id: "prisma", name: "Prisma", category: "Backend", about: "Typed database access and versioned schema changes.", at: [1.42, -0.18, -0.35], atTall: [0.5, 0.4] },
  { id: "postgres", name: "PostgreSQL", category: "Backend", about: "Where the facts live: orders, wallets and transactions.", at: [2.1, -0.52, 0.1], atTall: [0.44, -0.03] },
  { id: "redis", name: "Redis", category: "Backend", about: "Fast shared memory, for caching and for holding job queues.", at: [0.98, -0.98, 0.35], atTall: [-0.12, 0.2] },
  { id: "docker", name: "Docker", category: "Infrastructure", about: "The same environment on my machine and in production.", at: [-0.18, -0.78, -0.45], atTall: [-0.55, 0.36] },
  { id: "git", name: "Git", category: "Infrastructure", about: "Every change recorded, reviewed and reversible.", at: [1.62, 1.28, -0.5], atTall: [0.62, 1.16] },
  { id: "railway", name: "Railway", category: "Infrastructure", about: "Hosting for services, workers and databases. MetaRecharge runs here.", at: [1.72, -1.18, -0.3], atTall: [0.3, -0.2] },
  { id: "vercel", name: "Vercel", category: "Infrastructure", about: "Hosting and preview links for Next.js sites.", at: [1.18, 1.0, 0.1], atTall: [0.62, 1.52] },
  { id: "supabase", name: "Supabase", category: "Infrastructure", about: "Hosted PostgreSQL with sign-in and storage included.", at: [2.25, 0.3, -0.2], atTall: [-0.52, -0.02] },
  { id: "bullmq", name: "BullMQ", category: "Infrastructure", about: "Job queues with retries and schedules, for work that should not keep a customer waiting.", at: [0.28, -1.28, 0.1], atTall: [-0.35, -0.24] },
];

export const links: readonly (readonly [string, string])[] = [
  ["react", "next"], ["react", "typescript"], ["next", "typescript"], ["javascript", "typescript"], ["javascript", "react"], ["tailwind", "react"], ["tailwind", "next"],
  ["next", "vercel"], ["next", "rest"], ["typescript", "node"], ["javascript", "node"], ["node", "rest"], ["node", "prisma"], ["prisma", "postgres"], ["postgres", "supabase"],
  ["node", "redis"], ["redis", "bullmq"], ["node", "bullmq"], ["docker", "node"], ["docker", "railway"], ["railway", "postgres"], ["railway", "redis"], ["git", "vercel"], ["git", "railway"], ["rest", "supabase"],
];

/** Everything one step away, including itself. */
export const neighbours = (id: string) => new Set([id, ...links.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []))]);
