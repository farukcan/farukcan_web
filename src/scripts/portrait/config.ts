/**
 * Live-portrait rig constants. Pixel values are measured on the See-through
 * layer set in public/portrait (1005×917 canvas px); change them only together
 * with that image.
 */
export type Point = readonly [number, number];

export const MANIFEST_URL = "/portrait/layers.json";

/** px per unit of depth difference at full pointer deflection. */
export const PARALLAX = 22;
/** deg of CSS perspective tilt at full deflection. */
export const TILT = 4;
/** px a nose-depth part slides on a full head turn (x, y). */
export const TURN_PX: Point = [6, 3];
/** Extra px the irides slide, clipped to the eye whites. */
export const GAZE_PX: Point = [3, 1.2];

/**
 * Head-turn share per face part (nose = 1). Marigold depth orders layers rather
 * than measuring the face, so this profile is hand-tuned; unlisted head parts
 * move like the skull.
 */
export const TURN: ReadonlyArray<readonly [RegExp, number]> = [
  [/^nose/, 1],
  [/^mouth/, 0.6],
  [/brow/, 0.6],
  [/eye|irides|iris|lash/, 0.55],
  [/^(headwear|front hair)/, 0.45],
  [/^face/, 0.2],
  [/^ear/, -0.3],
  [/^back hair/, -0.7],
];

/**
 * Intro timeline in seconds of animation time: the room is dark and the
 * character types facing the monitors; the screens power on one by one, the
 * room light flickers on, then the character turns to the viewer and blinks.
 */
export const INTRO = {
  screens: [0.3, 0.55, 0.8],
  light: 1.3,
  eyes: [1.9, 2.1] as Point,
  turn: [2.0, 2.6] as Point,
  blink: 2.8,
  end: 3.0,
} as const;

/** Brightness of the dark room and of a switched-off screen. */
export const ROOM_DIM = 0.25;
export const SCREEN_OFF = 0.06;
/** Gaze vector toward the monitors while working. */
export const LOOK_AWAY: Point = [-1.3, 0.35];
/** One blink (close + open), in seconds. */
export const BLINK_S = 0.17;

/** Screen glass quads of the objects layer. */
export const SCREENS: ReadonlyArray<ReadonlyArray<Point>> = [
  [[262, 94], [468, 108], [468, 274], [268, 286]],
  [[487, 136], [668, 136], [668, 258], [487, 258]],
  [[416, 266], [518, 254], [535, 334], [440, 370]],
];

/** Portrait redraw interval: a 30 fps cap (its motion is slow); 4 ms slack absorbs rAF jitter. */
export const FRAME_MS: number = 1000 / 30 - 4;

/** Mug rim and steam behaviour. */
export const STEAM = { x: 337, y: 344, rise: 85, wisps: 3, speed: 0.45, alpha: 0.55 } as const;

/** While typing, the desk hand rocks `deg` degrees about the wrist `pivot` (limb bones: limbs.ts). */
export const HAND = { pivot: [606, 378] as Point, deg: 2.5 } as const;
