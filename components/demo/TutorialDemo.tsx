"use client";

import type { ComponentType } from "react";
import { tutorialHasDemo, type DemoSlug } from "@/lib/demos";
import { ApertureDemo } from "./ApertureDemo";
import { ShutterDemo } from "./ShutterDemo";
import { WhiteBalanceDemo } from "./WhiteBalanceDemo";
import { ModeDialDemo } from "./ModeDialDemo";
import { FocusDemo } from "./FocusDemo";

/** 教程 slug → 演示组件（类型保证与 lib/demos.ts 的 slug 一一对应） */
const DEMOS: Record<DemoSlug, ComponentType> = {
  "z30-mode-dial": ModeDialDemo,
  "z30-focus": FocusDemo,
  "z30-color": WhiteBalanceDemo,
  "aperture-depth": ApertureDemo,
  "shutter-motion": ShutterDemo,
};

/** 教程页内嵌的互动演示；没有对应演示时什么都不渲染 */
export function TutorialDemo({ slug }: { slug: string }) {
  if (!tutorialHasDemo(slug)) return null;
  const Demo = DEMOS[slug];
  return <Demo />;
}
