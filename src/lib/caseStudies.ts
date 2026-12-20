/** Hand-written part of a project page; stack, details and screenshots come from Notion. */
export type CaseStudy = {
  title: string;
  /** Meta description, also shown as the lead under the heading. */
  description: string;
  problem: string;
  role: string;
  result: string;
};

/** Keyed by Notion row id. Projects without an entry show only their Notion text. */
export const CASE_STUDIES: Record<string, CaseStudy> = {
  "d41b4e80-124e-41ed-ac2d-818f10581fe0": {
    title: "Visual PowerShell — Open Source PowerShell GUI for Windows",
    description:
      "Run PowerShell scripts from a Windows GUI instead of memorizing commands. Open source .NET 7 app with GitHub Gist script packages and a Telegram bot.",
    problem:
      "PowerShell can automate most of a Windows machine, but only if you remember the command and its parameters. Beginners get stuck there, and useful scripts are easy to lose.",
    role: "I designed and built the whole app on my own: the WinForms interface, the embedded PowerShell host, the script package format and the Telegram bot.",
    result:
      "Scripts run from a GUI that asks for each input and streams the output into a built-in terminal. The app is open source under the MIT license, with a Windows installer on GitHub.",
  },
  "4211c6fe-9815-81ae-aef8-f487cb828888": {
    title: "Auction Wars — Live 1v1 Bidding Game with an AI Judge",
    description:
      "How I built a realtime 1v1 auction game: an authoritative Go server over WebSocket, a React PWA, and an AI judge that rates every card.",
    problem:
      "A live auction between two players only works if both see the same price at the same moment, and if a dropped connection does not end the match. The winner also has to be decided when the question has no single correct answer.",
    role: "I built the game on my own: the Go API and auction engine, the React client, the AI judging and story pipeline, the in-browser video studio and the deployment.",
    result:
      "The game is live in English and Turkish as an installable PWA. Matches survive disconnects and server restarts, and players can add their own questions and card sets.",
  },
  "3e61c6fe-9815-81ea-9fc8-c830e085a13a": {
    title: "Address Book — Streamlit Desktop App with an MCP Server",
    description:
      "A local contact manager built with Streamlit, SQLite and pywebview. AI agents list, create, update and delete the same contacts over MCP.",
    problem:
      "AI agents cannot reach the data inside an ordinary desktop app. I wanted an app where a person and an agent edit the same contacts, without moving that data to a cloud service.",
    role: "I built it on my own: the Streamlit interface, the SQLite data layer, the pywebview launcher, the MCP server and the tests.",
    result:
      "People and agents work on the same local file, and a change made by an agent shows up in the open window at once. The code is open source under the MIT license, with an end-to-end test that connects an MCP client.",
  },
  "3ca1c6fe-9815-81d1-8f4d-e5bfe2dfc9f2": {
    title: "Living Mars Machine — Mars Colony Simulator in Three.js",
    description:
      "A browser Mars colony simulator with a deterministic resource simulation and fully procedural 3D, built with TypeScript, React Three Fiber and Three.js.",
    problem:
      "A colony simulation has to stay exact while a 3D scene renders on the same thread. If ticks depend on the frame rate or trigger re-renders, the result is slow and cannot be reproduced.",
    role: "I designed and built it on my own: the simulation core, the procedural terrain and buildings, the rendering and the HUD.",
    result:
      "The colony is playable in the browser. One simulation tick takes 0.116 ms with 197 buildings, and every model and icon is generated in code.",
  },
  "3cf1c6fe-9815-81a0-b457-eb04ae94e6bf": {
    title: "Chat SDK for n8n — Community Node for 11 Chat Platforms",
    description:
      "An n8n community node for Vercel's Chat SDK. One workflow answers mentions on Slack, Teams, Telegram, Discord, WhatsApp and six more platforms.",
    problem:
      "Each chat platform has its own events and message format. Without a shared model, a bot that answers on Slack, Teams and Telegram needs the same n8n workflow built three times.",
    role: "I built and published the package on my own: the three nodes, the credentials, the webhook and socket transports, the tests and the CI.",
    result:
      "One workflow answers mentions on eleven platforms. The package is on npm under the MIT license and runs on self-hosted n8n.",
  },
};
