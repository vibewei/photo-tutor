/** 教程分类（与 Prisma 的 TutorialCategory 枚举保持一致） */
export type TutorialCategoryValue = "device" | "shooting";

export const TUTORIAL_CATEGORIES: { value: TutorialCategoryValue; label: string }[] = [
  { value: "device", label: "相机操作" },
  { value: "shooting", label: "拍摄技巧" },
];

/** 把 URL 参数转成合法分类，非法值一律当作「全部」 */
export function parseTutorialCategory(
  value: string | null | undefined
): TutorialCategoryValue | undefined {
  return TUTORIAL_CATEGORIES.find((item) => item.value === value)?.value;
}

export function tutorialCategoryLabel(value: string): string {
  return TUTORIAL_CATEGORIES.find((item) => item.value === value)?.label ?? value;
}
