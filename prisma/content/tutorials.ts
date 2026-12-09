import { deviceBasics } from "./device-basics";
import { deviceSettings } from "./device-settings";
import { extras } from "./extras";
import { shooting } from "./shooting";
import { advancedPart1 } from "./advanced";
import { advancedPart2 } from "./advanced-2";
import type { TutorialSeed, TutorialCategory } from "./types";

export type { TutorialSeed, TutorialCategory };

/** 全部教程种子：相机基础 15 篇 + 怎么拍 15 篇 */
export const tutorialSeeds: TutorialSeed[] = [
  ...deviceBasics,
  ...deviceSettings,
  ...extras,
  ...shooting,
  ...advancedPart1,
  ...advancedPart2,
];
