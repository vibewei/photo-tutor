/** 带互动演示的教程 slug（纯数据，服务端也能引用） */
export const DEMO_SLUGS = [
  "z30-mode-dial",
  "z30-focus",
  "z30-color",
  "aperture-depth",
  "shutter-motion",
] as const;

export type DemoSlug = (typeof DEMO_SLUGS)[number];

/** 这篇教程是否带互动演示 */
export function tutorialHasDemo(slug: string): slug is DemoSlug {
  return (DEMO_SLUGS as readonly string[]).includes(slug);
}
