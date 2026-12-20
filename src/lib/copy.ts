/** Hand-written on-page copy (title, meta description, hero tagline, About). Edit the strings here. */
export type Copy = {
  title: string;
  description: string;
  tagline: string;
  aboutHeading: string;
  aboutBio: string[];
  /** schema.org Person.knowsAbout topics for JSON-LD. */
  knowsAbout: string[];
};

/** Focus shown after the role in the page title. Change this to shift the SEO focus. */
const TITLE_FOCUS = "Unity & Multiplayer Games";

export function buildCopy(
  name: string,
  role: string,
  projectCount: number,
  gameCount: number,
): Copy {
  return {
    title: `${name} — ${role}, ${TITLE_FOCUS}`,
    description: `Software engineer with 10+ years in Unity games, realtime multiplayer and backend systems. ${projectCount} projects, Top Rated Plus on Upwork. See the work, get in touch.`,
    tagline:
      "I build multiplayer games, backend systems and AI agents. 10+ years across web, mobile and desktop.",
    aboutHeading:
      "I build games people play together, and the systems that keep them running.",
    aboutBio: [
      `I'm ${name}, a software engineer with more than ten years of professional work in game and backend development. I have shipped ${gameCount}+ games across mobile, browser and PC with Unity, LibGDX, Phaser and Three.js.`,
      "Much of that work is realtime multiplayer: io games, matchmaking and cloud save on Node.js, socket.io and WebSocket. The same backend skills carry into web and mobile apps with React, Next.js, React Native and PostgreSQL, and into AI agents with tool use, MCP integrations and RAG pipelines.",
      "Clients on Upwork rate my work Top Rated Plus with 100% Job Success. Browse the projects, or get in touch to talk about yours.",
    ],
    knowsAbout: [
      "Unity",
      "Multiplayer games",
      "Realtime multiplayer",
      "Backend systems",
      "Node.js",
      "React",
      "Three.js",
      "AI agents",
    ],
  };
}
