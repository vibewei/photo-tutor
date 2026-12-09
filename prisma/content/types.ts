/** 教程种子数据的统一类型 */
export type TutorialCategory = "device" | "shooting";

export interface TutorialSeed {
  slug: string;
  title: string;
  category: TutorialCategory;
  excerpt: string;
  sortOrder: number;
  /** Markdown 正文 */
  content: string;
  coverImage?: string;
}

/** 拍照场景种子数据的类型 */
export interface SceneSeed {
  slug: string;
  title: string;
  /** portrait / landscape / night / food / street / pets / kids / architecture / backlight / star */
  category: string;
  summary: string;
  recAperture: string;
  recShutter: string;
  recIso: string;
  sortOrder: number;
  steps: string[];
  tips: string[];
}
