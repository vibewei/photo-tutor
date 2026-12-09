import { deviceBasics } from "./device-basics";
import { deviceSettings } from "./device-settings";
import { extras } from "./extras";
import { shooting } from "./shooting";
import type { TutorialSeed, TutorialCategory } from "./types";

export type { TutorialSeed, TutorialCategory };

/** 全部教程种子：相机基础 13 篇 + 怎么拍 7 篇 */
export const tutorialSeeds: TutorialSeed[] = [
  ...deviceBasics,
  ...deviceSettings,
  ...extras,
  ...shooting,
];
