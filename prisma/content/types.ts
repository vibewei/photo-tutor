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
