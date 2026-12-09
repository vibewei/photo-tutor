"use client";

import type { ComponentType } from "react";
import { demoKeyForSlug, type DemoKey } from "@/lib/demos";
import { COMPARE_SCRIPTS, STEP_SCRIPTS } from "@/lib/demo-scripts";
import { ApertureDemo } from "@/components/demo/ApertureDemo";
import { ShutterDemo } from "@/components/demo/ShutterDemo";
import { WhiteBalanceDemo } from "@/components/demo/WhiteBalanceDemo";
import { ModeDialDemo } from "@/components/demo/ModeDialDemo";
import { FocusDemo } from "@/components/demo/FocusDemo";
import { StepPlayer } from "@/components/tutorial/StepPlayer";
import { CompareSlider } from "@/components/tutorial/CompareSlider";
import { IsoNoiseDemo } from "@/components/tutorial/IsoNoiseDemo";

/** 单独特制的演示 */
const BESPOKE: Partial<Record<DemoKey, ComponentType>> = {
  "mode-dial": ModeDialDemo,
  focus: FocusDemo,
  "white-balance": WhiteBalanceDemo,
  aperture: ApertureDemo,
  shutter: ShutterDemo,
  "iso-noise": IsoNoiseDemo,
};

/**
 * 教程页内嵌的互动演示。
 * 优先用正文里 <!--demo:key--> 指定的 key，没写就用 slug 的默认演示。
 */
export function TutorialDemo({ slug, demoKey }: { slug: string; demoKey?: string }) {
  const key = (demoKey as DemoKey | undefined) ?? demoKeyForSlug(slug);
  if (!key) return null;

  const Bespoke = BESPOKE[key];
  if (Bespoke) return <Bespoke />;

  const stepScript = STEP_SCRIPTS[key];
  if (stepScript) return <StepPlayer script={stepScript} />;

  const compareScript = COMPARE_SCRIPTS[key];
  if (compareScript) return <CompareSlider script={compareScript} />;

  return null;
}
