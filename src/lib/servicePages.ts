// Over 100 lines: hand-written page copy only; one file keeps all six pages reviewable in one read.

/** An example project on a service page, with what it shows for that service. */
export type ServiceWork = {
  /** Notion row id of the project. */
  projectId: string;
  note: string;
};

/** Older projects named in one sentence under the examples. */
export type EarlierWork = {
  label: string;
  projectIds: string[];
  note: string;
};

/** Hand-written part of a service page; the name comes from Notion. */
export type ServicePage = {
  /** /services/{slug}/. Fixed here so links sent in proposals survive a rename in Notion. */
  slug: string;
  title: string;
  /** Meta description, also shown as the lead under the heading. */
  description: string;
  scope: string[];
  work: ServiceWork[];
  earlier: EarlierWork | null;
};

/** How every project runs; the same on each service page. */
export const PROCESS: { name: string; text: string }[] = [
  { name: "Call", text: "We talk about what you want to build and when you need it." },
  { name: "Written scope", text: "I send a short scope: what I will build, split into milestones." },
  { name: "Working builds", text: "Every milestone ends with a build you can run and test yourself." },
  { name: "Handoff", text: "You get the source code, setup notes and the deployed app." },
];

const REAL_CAR_PARKING = "abde1036-178c-4d84-b63f-be0489bf075b";
const BUS_SIMULATOR = "866c81df-2aea-4392-8ce2-5a82bb9eb11e";
const AUCTION_WARS = "4211c6fe-9815-81ae-aef8-f487cb828888";

/** Keyed by Notion row id of the service. Services without an entry get no page. */
export const SERVICE_PAGES: Record<string, ServicePage> = {
  "3a41c6fe-9815-813c-904e-e93a941bdab4": {
    slug: "game-development",
    title: "Game Development — Unity, Three.js and Browser Games",
    description:
      "I build mobile, browser and PC games from prototype to release. 30+ shipped games, including a Unity parking game with 10M+ installs.",
    scope: [
      "Complete games, from first prototype to store or web release",
      "Unity games for iOS, Android and PC",
      "Browser games with Three.js, Phaser or HTML5 canvas",
      "Hypercasual games for publishers. I have built them for Leyla Games, Brat Games, Ela Games and Foxpider Games",
      "Unity plugins, including native plugins written in Rust",
    ],
    work: [
      { projectId: REAL_CAR_PARKING, note: "Realistic 3D parking simulation in Unity with 10M+ installs. I was the only developer on the team." },
      { projectId: BUS_SIMULATOR, note: "3D bus simulation in Unity with 3M+ installs. I was the only developer on the team." },
      { projectId: AUCTION_WARS, note: "Live 1v1 auction game with an AI judge. Installable PWA in English and Turkish." },
      { projectId: "3b21c6fe-9815-814b-b52b-ee3733fc02d2", note: "Rust native plugin that renders terminal UIs inside Unity on six platforms, WebGL included." },
    ],
    earlier: null,
  },
  "3a41c6fe-9815-815d-971e-e245b87fbee3": {
    slug: "multiplayer-realtime",
    title: "Multiplayer & Realtime Development — WebSocket Game Servers",
    description:
      "I build realtime multiplayer games and live apps: authoritative servers, WebSocket and socket.io backends, and matches that survive a dropped connection.",
    scope: [
      "Authoritative servers that keep every player on the same state",
      "WebSocket and socket.io backends in Go and Node.js",
      "Reconnects: a dropped connection or a server restart does not end the match",
      "Browser clients in Three.js, HTML5 canvas or React",
    ],
    work: [
      { projectId: AUCTION_WARS, note: "An authoritative Go server runs every match and streams versioned snapshots over WebSocket. Matches survive disconnects and server restarts." },
      { projectId: "332b075c-c0f8-4423-924f-8137a146fc48", note: "Realtime multiplayer nuclear war game in the browser. Three.js client, Node.js and socket.io server." },
    ],
    earlier: {
      label: "Earlier realtime games",
      // Muhasara Online, Who is Vampire?, kartal.io
      projectIds: ["fef84596-bffe-46cb-b43a-0278a75717eb", "a33cef6f-2f21-424e-86bc-955ecad85724", "9ddb64d9-8de0-4d0e-9768-82549f7fc765"],
      note: "all on Node.js and socket.io",
    },
  },
  "3a41c6fe-9815-8133-a30f-d44e97de4269": {
    slug: "ai-agents",
    title: "AI Agent Development — MCP Servers, n8n and LLM Apps",
    description:
      "I build AI agents that work with your tools and data: MCP servers, n8n workflows and nodes, chat bots on eleven platforms, and LLM features in products.",
    scope: [
      "MCP servers that let AI agents read and change your app's data",
      "n8n workflows and custom n8n community nodes",
      "Chat bots that answer on Slack, Teams, Telegram, Discord, WhatsApp and more from one workflow",
      "LLM features inside a product, such as judging, scoring, writing and moderation",
      "Automated content pipelines with n8n, Firecrawl and Notion",
    ],
    work: [
      { projectId: "3cf1c6fe-9815-81a0-b457-eb04ae94e6bf", note: "n8n community node: one workflow answers mentions on eleven chat platforms. Published on npm under the MIT license." },
      { projectId: "3e61c6fe-9815-81ea-9fc8-c830e085a13a", note: "Desktop app with an MCP server. A person and an AI agent edit the same local contacts, and the agent's changes show up in the open window at once." },
      { projectId: "3061c6fe-9815-80ae-879a-fd20ba6797e2", note: "News agency workflow run by agents, built with n8n, Firecrawl, MCP and Notion." },
      { projectId: AUCTION_WARS, note: "An AI judge picks the winner of every match and rates each card. An LLM then tells the match as an illustrated story." },
    ],
    earlier: null,
  },
  "3ae1c6fe-9815-8088-a019-f90f4a84c4ab": {
    slug: "mobile-development",
    title: "Mobile App Development — React Native, Expo and Unity",
    description:
      "I build iOS and Android apps with React Native and Expo, and mobile games in Unity. One of my games passed 10M installs.",
    scope: [
      "iOS and Android apps from one codebase with React Native and Expo",
      "Offline apps that keep data on the device, with no account needed",
      "Mobile games in Unity",
    ],
    work: [
      { projectId: "3b21c6fe-9815-8178-8b48-c4055c036338", note: "React Native and Expo app that calculates a natal chart and draws it in SVG. Works offline, no account. Open source on GitHub." },
      { projectId: REAL_CAR_PARKING, note: "Unity mobile game with 10M+ installs." },
      { projectId: BUS_SIMULATOR, note: "Unity mobile game with 3M+ installs." },
    ],
    earlier: null,
  },
  "3a41c6fe-9815-819a-9be7-dc90c2dbcd8c": {
    slug: "fullstack-development",
    title: "Fullstack Web Development — From Database to Live Product",
    description:
      "I build complete web products on my own: frontend, API, database, background workers and deployment, with React, Next.js, Go, Node.js and PostgreSQL.",
    scope: [
      "Web apps and PWAs with React, Next.js and Astro",
      "APIs and background workers in Go, Node.js, .NET and Python",
      "PostgreSQL, Redis and S3-compatible storage such as Cloudflare R2",
      "Integrations with third-party APIs such as Notion, Cloudflare and GitHub",
      "Chrome extensions with sign-in and sync",
      "Docker builds and deployment",
    ],
    work: [
      { projectId: "3b21c6fe-9815-816b-83ce-d689c3ea5730", note: "Removes silence from voiceovers and short videos. Next.js PWA, Go API, Python worker, PostgreSQL, Redis and R2." },
      { projectId: "34d58222-985d-446f-9d63-312781b8b8da", note: "Turns a Notion workspace into a static website. .NET 7, PostgreSQL and the Notion, Cloudflare and GitHub APIs." },
      { projectId: "3b21c6fe-9815-8166-9583-e6c95456b5ff", note: "Chrome extension for sticky notes with a markdown editor, 16 languages and encrypted sync over a Go backend." },
      { projectId: AUCTION_WARS, note: "React PWA, Go API, PostgreSQL and Redis, live in English and Turkish." },
    ],
    earlier: null,
  },
  "3a41c6fe-9815-8115-93df-ddb5b934105e": {
    slug: "performance-audit",
    title: "Performance Audit — Faster Games, Backends and Databases",
    description:
      "I find what makes your game or backend slow, measure it and fix it: profiling, frame rate, query tuning and indexing, for code already in production.",
    scope: [
      "Profiling to find where the time actually goes: CPU, GPU and memory",
      "Frame rate on low-end Android and iOS phones",
      "Load time and build size",
      "Database query tuning and indexing for backends",
      "Game and simulation loops that must hold their frame rate",
      "A written report with measured numbers before and after each fix",
    ],
    work: [
      { projectId: REAL_CAR_PARKING, note: "Realistic 3D parking simulation in Unity with 10M+ installs, tuned to run on low-end phones." },
      { projectId: BUS_SIMULATOR, note: "Realistic 3D bus simulation in Unity with 3M+ installs, tuned to run on low-end phones." },
      { projectId: "3ca1c6fe-9815-81d1-8f4d-e5bfe2dfc9f2", note: "The simulation core runs 197 buildings at 0.116 ms per tick, kept apart from rendering by a lint rule." },
    ],
    earlier: null,
  },
};

/** A page whose Notion row is gone, or that shares a slug, would vanish and break links already sent. */
export function assertServicePages(serviceIds: string[]): void {
  const slugs = new Set<string>();
  for (const [id, page] of Object.entries(SERVICE_PAGES)) {
    if (!serviceIds.includes(id)) {
      throw new Error(`Service page "/services/${page.slug}/" belongs to Notion service ${id}, which is not in api.json. Fix its key in src/lib/servicePages.ts.`);
    }
    if (slugs.has(page.slug)) {
      throw new Error(`Two service pages use "/services/${page.slug}/". Give one another slug in src/lib/servicePages.ts.`);
    }
    slugs.add(page.slug);
  }
}
