import { resolveNotionIconName } from "./notionIcons";

/** Resolved Notion icon names that have a Sculta-built model in public/icons3d. */
const ICONS_3D: ReadonlySet<string> = new Set([
  "puzzle",
  "erlenmeyer-flask",
  "robot",
  "code",
  "phone-smart",
  "wrench",
]);

/** URL of the 3D model for a Notion icon name, or null when none exists. */
export function resolveIcon3dUrl(name: string | null): string | null {
  const resolved: string = resolveNotionIconName(name);
  return ICONS_3D.has(resolved) ? `/icons3d/${resolved}.glb` : null;
}
