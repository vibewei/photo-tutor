import { PageHeader } from "@/components/PageHeader";
import { Empty } from "@/components/State";
import { PracticeCard, type PracticeScene } from "@/components/practice/PracticeCard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "今日练习 | 相机教程",
  description: "每次抽一个拍摄题材，照着参数去拍一张。",
};

/** 用当天日期算一个固定下标，同一天打开看到的是同一个任务 */
function todayIndex(length: number) {
  const day = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Shanghai" });
  let hash = 0;
  for (const char of day) hash = (hash * 31 + char.charCodeAt(0)) % 100000;
  return hash % length;
}

function toPracticeScene(scene: {
  slug: string;
  title: string;
  category: string;
  recAperture: string | null;
  recShutter: string | null;
  recIso: string | null;
  steps: unknown;
}): PracticeScene {
  const steps = Array.isArray(scene.steps) ? scene.steps : [];
  return {
    slug: scene.slug,
    title: scene.title,
    category: scene.category,
    recAperture: scene.recAperture,
    recShutter: scene.recShutter,
    recIso: scene.recIso,
    firstStep: typeof steps[0] === "string" ? steps[0] : "",
  };
}

export default async function PracticePage() {
  const scenes = await prisma.scene.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    select: {
      slug: true,
      title: true,
      category: true,
      recAperture: true,
      recShutter: true,
      recIso: true,
      steps: true,
    },
  });

  if (scenes.length === 0) {
    return (
      <div>
        <PageHeader title="今日练习" description="每次抽一个题材，照着参数去拍一张。" />
        <Empty message="还没有可练习的题材，等后台补充场景后再来。" />
      </div>
    );
  }

  const items = scenes.map(toPracticeScene);

  return (
    <div>
      <PageHeader
        title="今日练习"
        description="每天一个题材，照着参数去拍一张。不用追求完美，拍出来就算完成。"
      />
      <PracticeCard scenes={items} initialIndex={todayIndex(items.length)} />
    </div>
  );
}
