"use client";

import type { ComponentType } from "react";
import { ApertureDemo } from "./ApertureDemo";
import { ShutterDemo } from "./ShutterDemo";
import { WhiteBalanceDemo } from "./WhiteBalanceDemo";
import { ModeDialDemo } from "./ModeDialDemo";
import { FocusDemo } from "./FocusDemo";

/** 哪些教程带互动演示：教程 slug → 组件 */
const DEMOS: Record<string, ComponentType> = {
  "z30-mode-dial": ModeDialDemo,
  "z30-focus": FocusDemo,
  "z30-color": WhiteBalanceDemo,
  "aperture-depth": ApertureDemo,
  "shutter-motion": ShutterDemo,
};

/** 教程页内嵌的互动演示；没有对应演示时什么都不渲染 */
export function TutorialDemo({ slug }: { slug: string }) {
  const Demo = DEMOS[slug];
  if (!Demo) return null;
  return <Demo />;
}
