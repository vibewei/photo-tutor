import { deviceBasics } from "./device-basics";
import { deviceSettings } from "./device-settings";
import { shooting } from "./shooting";
import type { TutorialSeed, TutorialCategory } from "./types";

export type { TutorialSeed, TutorialCategory };

/** 全部教程种子：认识相机 8 篇 + 怎么拍 7 篇 */
export const tutorialSeeds: TutorialSeed[] = [
  ...deviceBasics,
  ...deviceSettings,
  ...shooting,
];
