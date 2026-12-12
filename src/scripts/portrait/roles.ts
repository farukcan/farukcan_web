import { TURN } from "./config";

/** Layer roles by See-through tag name. */
export const isEyeball = (n: string): boolean => /eyewhite|irides|iris/.test(n);
export const isLash = (n: string): boolean => /lash/.test(n);

export const isHead = (n: string): boolean =>
  /^(face|front hair|back hair|hair|head|headwear|ears|earwear|nose|mouth|eyewear)/.test(n) ||
  /eye|irides|iris|brow|lash/.test(n);

export const isTorso = (n: string): boolean => /^(neck|neckwear|topwear|handwear)/.test(n);

export const isBody = (n: string): boolean =>
  isTorso(n) || /^(bottomwear|legwear|footwear|tail|wings)/.test(n);

/** The chair and the body sitting in it (they sway together). */
export const onChair = (n: string): boolean => /^chair/.test(n) || isHead(n) || isTorso(n);

/** Head-turn share of a face part (see TURN). */
export function turnOf(n: string): number {
  const hit: readonly [RegExp, number] | undefined = TURN.find(([re]) => re.test(n));
  return hit ? hit[1] : 0;
}
