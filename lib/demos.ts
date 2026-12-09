/** 所有互动演示的 key。教程正文用 <!--demo:key--> 精确指定，<!--demo--> 则用 slug 的默认演示 */
export type DemoKey =
  | "mode-dial"
  | "focus"
  | "white-balance"
  | "aperture"
  | "shutter"
  | "iso-noise"
  | "setup"
  | "buttons"
  | "screen"
  | "menu"
  | "exposure-steps"
  | "exposure-pair"
  | "composition"
  | "composition-advanced"
  | "light"
  | "lens"
  | "lens-wide"
  | "color-warm"
  | "raw"
  | "flash"
  | "gear"
  | "filter-polarizer"
  | "transfer"
  | "edit-pair"
  | "portrait"
  | "street"
  | "video"
  | "practice";

/** 每篇教程默认挂哪个演示 */
export const SLUG_DEMOS: Record<string, DemoKey> = {
  "z30-first-shot": "setup",
  "z30-buttons": "buttons",
  "z30-screen": "screen",
  "z30-mode-dial": "mode-dial",
  "z30-menu-settings": "menu",
  "z30-focus": "focus",
  "z30-color": "white-balance",
  "z30-video": "video",

  "exposure-triangle": "exposure-steps",
  "metering-ev": "exposure-pair",
  "aperture-depth": "aperture",
  "shutter-motion": "shutter",
  "composition-basics": "composition",
  "light-basics": "light",
  "focal-length": "lens",

  "gear-storage": "gear",
  "gear-filters": "filter-polarizer",
  "post-transfer": "transfer",
  "post-edit-mobile": "edit-pair",
  "practice-plan": "practice",

  "composition-advanced": "composition-advanced",
  "color-advanced": "color-warm",
  "iso-noise": "iso-noise",
  "raw-workflow": "raw",
  "flash-basics": "flash",
  "accessories": "gear",
  "portrait-guide": "portrait",
  "street-photography": "street",
  "video-advanced": "video",
  "lens-choice": "lens-wide",
};

/** 这篇教程是否带互动演示 */
export function tutorialHasDemo(slug: string): boolean {
  return slug in SLUG_DEMOS;
}

/** 取这篇教程的默认演示 key */
export function demoKeyForSlug(slug: string): DemoKey | undefined {
  return SLUG_DEMOS[slug];
}
