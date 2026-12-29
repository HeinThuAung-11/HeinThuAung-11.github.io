export type Shot = { src: string; alt: string; label: string; width: number; height: number };

/** A box in the system map. x and y run 0..1 across the board. */
export type SystemNode = { id: string; name: string; note: string; at: [number, number]; atTall: [number, number] };
export type Highlight = { name: string; detail: string; nodes: readonly string[] };

export type Project = {
  slug: string;
  name: string;
  category: string;
  platforms: readonly string[];
  /** One sentence for the showcase, a little more for the details page. */
  description: string;
  story: readonly string[];
  technologies: readonly string[];
  /** The project’s own colour. Used only inside its showcase. */
  accent: string;
  screenshots: { web: readonly Shot[]; android: readonly Shot[] };
  /** The picture for shared links, 1200 by 630. Without one, the home picture is used. */
  share?: string;
  /** Small versions the particles take their colours from. */
  grain?: { web: string; android: string };
  videos: readonly { src: string; poster: string; label: string }[];
  highlights: readonly Highlight[];
  system?: { nodes: readonly SystemNode[]; links: readonly (readonly [string, string])[] };
  liveUrl: string | null;
  playUrl: string | null;
  /** Public repositories only. */
  githubUrl: string | null;
  featured: boolean;
};

const web = { width: 2000, height: 1250 };
const wide = { width: 1800, height: 1125 };
const phone = { width: 900, height: 1950 };
const mr = "/images/metarecharge";

/** Add a project here and it appears on the site, with its own page. */
export const projects: readonly Project[] = [
  {
    slug: "metarecharge",
    name: "MetaRecharge",
    category: "Gaming Top-up & Digital Marketplace",
    platforms: ["Web", "Android"],
    description: "A real-world gaming top-up and digital gift-card platform serving Myanmar and international customers.",
    story: [
      "MetaRecharge sells game credit and gift cards to customers in Myanmar and abroad. People add money to a wallet, choose a game or a card, and the order is delivered to their account.",
      "I built it and I run it: the storefront, the Android app, the API behind them, the admin dashboard, and the background jobs that carry each order from payment to delivery.",
    ],
    technologies: ["Next.js", "React", "React Native", "TypeScript", "Node.js", "Prisma", "PostgreSQL", "Redis", "BullMQ", "API integrations", "Telegram integrations"],
    accent: "#b06cff",
    share: "/images/share/metarecharge.jpg",
    screenshots: {
      web: [
        { src: `${mr}/web-games.webp`, label: "Games", alt: "MetaRecharge website, games page: a grid of games including Mobile Legends, PUBG Mobile and Valorant.", ...web },
        { src: `${mr}/web-home.webp`, label: "Home", alt: "MetaRecharge website, home page: shortcuts to top up, orders and contact above a row of popular games.", ...web },
        { src: `${mr}/web-cards.webp`, label: "Gift cards", alt: "MetaRecharge website, gift cards page: categories including iTunes, Steam, Razer Gold and Roblox.", ...web },
      ],
      android: [
        { src: `${mr}/android-start.webp`, label: "Home", alt: "MetaRecharge Android app, home screen: wallet balance, six shortcuts and featured games.", ...phone },
        { src: `${mr}/android-games.webp`, label: "Games", alt: "MetaRecharge Android app, games screen: a searchable grid of games.", ...phone },
        { src: `${mr}/android-cards.webp`, label: "Gift cards", alt: "MetaRecharge Android app, gift cards screen: a searchable grid of card categories.", ...phone },
      ],
    },
    grain: { web: `${mr}/grain-web.webp`, android: `${mr}/grain-phone.webp` },
    videos: [],
    highlights: [
      { name: "Digital product purchasing", detail: "Game credit and gift cards bought from one wallet, on the web or in the app.", nodes: ["web", "android", "api", "db"] },
      { name: "Gaming top-up integrations", detail: "Orders are passed to top-up providers and tracked until they are delivered. If one fails, the money is refunded.", nodes: ["api", "redis", "queue", "partners"] },
      { name: "Wallet and transactions", detail: "Balances and the record of every change to them, kept in PostgreSQL.", nodes: ["api", "db"] },
      { name: "Payment receipt processing", detail: "Customers upload a transfer receipt, and the wallet is credited once it is checked.", nodes: ["web", "android", "api", "db", "admin"] },
      { name: "Promotions and rewards", detail: "Offers and rewards that apply across the website and the app.", nodes: ["web", "android", "api", "db"] },
      { name: "Background job processing", detail: "Slow or repeatable work runs in BullMQ queues, away from the customer’s request.", nodes: ["api", "redis", "queue"] },
      { name: "Administrative dashboard", detail: "One place to manage products, orders, wallets and customers.", nodes: ["admin", "api", "db"] },
      { name: "Telegram notifications", detail: "Messages sent from background jobs when something needs attention.", nodes: ["queue", "telegram"] },
      { name: "External API integrations", detail: "Outside services sit behind the queue, so a slow one does not hold up checkout.", nodes: ["queue", "partners"] },
    ],
    system: {
      nodes: [
        { id: "web", name: "Website", note: "Next.js, React", at: [0.1, 0.24], atTall: [0.2, 0.05] },
        { id: "android", name: "Android app", note: "React Native", at: [0.1, 0.66], atTall: [0.8, 0.05] },
        { id: "admin", name: "Admin dashboard", note: "Orders, wallets", at: [0.4, 0.12], atTall: [0.2, 0.29] },
        { id: "api", name: "API", note: "Node.js, TypeScript", at: [0.4, 0.5], atTall: [0.62, 0.29] },
        { id: "db", name: "PostgreSQL", note: "Through Prisma", at: [0.74, 0.2], atTall: [0.2, 0.55] },
        { id: "redis", name: "Redis", note: "Cache, queue store", at: [0.67, 0.55], atTall: [0.82, 0.5] },
        { id: "queue", name: "BullMQ", note: "Background jobs", at: [0.6, 0.86], atTall: [0.52, 0.68] },
        { id: "partners", name: "External APIs", note: "Top-up providers", at: [0.92, 0.7], atTall: [0.8, 0.86] },
        { id: "telegram", name: "Telegram", note: "Notifications", at: [0.27, 0.9], atTall: [0.2, 0.86] },
      ],
      links: [["web", "api"], ["android", "api"], ["admin", "api"], ["api", "db"], ["api", "redis"], ["redis", "queue"], ["queue", "partners"], ["queue", "telegram"], ["queue", "db"]],
    },
    liveUrl: "https://metarecharge.com",
    playUrl: "https://play.google.com/store/apps/details?id=com.metarecharge.app",
    githubUrl: null,
    featured: true,
  },
  {
    slug: "ecommerce-analytics",
    name: "E-Commerce Analytics",
    category: "Analytics Dashboard",
    platforms: ["Web"],
    description: "A reporting dashboard for online stores: revenue, orders and products, with filters and CSV export.",
    story: [
      "A full-stack reporting tool. The API groups and adds up order data, keeps the results in Redis so repeat views are quick, and gives admins, managers and analysts different access.",
      "The live version opens in demo mode, so every figure on it is sample data.",
    ],
    technologies: ["Node.js", "Express", "TypeScript", "PostgreSQL", "Prisma", "Redis", "React", "Tailwind CSS", "Docker", "Playwright"],
    accent: "#2fd27a",
    share: "/images/share/ecommerce-analytics.jpg",
    screenshots: {
      web: [
        { src: "/images/analytics/overview.webp", label: "Overview", alt: "Analytics dashboard in demo mode: filters, four headline totals and two revenue charts.", ...wide },
        { src: "/images/analytics/charts.webp", label: "Charts", alt: "Analytics dashboard in demo mode: order status, product category and order trend charts.", ...wide },
        { src: "/images/analytics/orders.webp", label: "Orders", alt: "Analytics dashboard in demo mode: a table of recent orders and a product list.", ...wide },
      ],
      android: [],
    },
    videos: [],
    highlights: [
      { name: "Access by role", detail: "Admins, managers and analysts sign in with short-lived tokens that are replaced as they are used.", nodes: [] },
      { name: "Cached reports", detail: "Redis holds each report for a set time, and clears it when the data behind it changes.", nodes: [] },
      { name: "Filters you can share", detail: "The chosen filters live in the page address, so a link opens the same view.", nodes: [] },
      { name: "CSV export", detail: "Panels on the dashboard can be downloaded as spreadsheets.", nodes: [] },
      { name: "Built to be watched", detail: "Health checks, structured logs and request IDs make problems easy to trace.", nodes: [] },
    ],
    liveUrl: "https://e-commerce-analytic-platform.vercel.app",
    playUrl: null,
    githubUrl: "https://github.com/HeinThuAung-11/E-commerce-Analytic-Platform",
    featured: false,
  },
  {
    slug: "job-tracker",
    name: "Job Tracker",
    category: "Productivity",
    platforms: ["Web"],
    description: "Keeps every job application, its status and your notes in one place. Try it without an account.",
    story: [
      "A full-stack app for anyone applying to several jobs at once. Each application has a status, from applied to accepted, and its own notes.",
      "Guests can start straight away: their entries stay in their own browser until they sign in. The jobs in these screenshots are made up.",
    ],
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Redux Toolkit", "Tailwind CSS", "NextAuth"],
    accent: "#38a9f5",
    share: "/images/share/job-tracker.jpg",
    screenshots: {
      web: [
        { src: "/images/job-tracker/applications.webp", label: "Applications", alt: "Job Tracker, applications page, listing sample jobs with their statuses.", ...wide },
        { src: "/images/job-tracker/dashboard.webp", label: "Dashboard", alt: "Job Tracker, dashboard: totals by status and recent sample applications.", ...wide },
        { src: "/images/job-tracker/add.webp", label: "Add a job", alt: "Job Tracker, a form for adding a job application.", ...wide },
      ],
      android: [],
    },
    videos: [],
    highlights: [
      { name: "Works without an account", detail: "Guest entries are saved in the browser, with no sign-up needed.", nodes: [] },
      { name: "Accounts", detail: "Sign-in is handled by NextAuth, and each person sees only their own applications.", nodes: [] },
      { name: "Statuses and notes", detail: "Seven stages, from applied to accepted, with notes on each application.", nodes: [] },
    ],
    liveUrl: "https://job-application-tracking-nine.vercel.app",
    playUrl: null,
    githubUrl: "https://github.com/HeinThuAung-11/JobApplicationTracking",
    featured: false,
  },
];

export const featured = projects.filter((p) => p.featured);
export const others = projects.filter((p) => !p.featured);
export const findProject = (slug: string) => projects.find((p) => p.slug === slug);
