import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { SceneCard } from "@/components/scene/SceneCard";
import { Empty } from "@/components/State";
import { FilterLink } from "@/components/FilterLink";
import { SCENE_CATEGORIES, parseSceneCategory } from "@/lib/scenes";

export default async function GuidePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category: rawCategory } = await searchParams;
  const category = parseSceneCategory(rawCategory);

  const scenes = await prisma.scene.findMany({
    where: { published: true, ...(category ? { category } : {}) },
    orderBy: [{ sortOrder: "asc" }],
  });

  return (
    <div>
      <PageHeader title="拍照指南" description="想拍什么就点什么，参数和步骤都给你写好了" />

      <div className="mb-6 flex flex-wrap gap-2">
        <FilterLink href="/guide" active={!category}>
          全部
        </FilterLink>
        {SCENE_CATEGORIES.map((item) => (
          <FilterLink
            key={item.value}
            href={`/guide?category=${item.value}`}
            active={category === item.value}
          >
            {item.label}
          </FilterLink>
        ))}
      </div>

      {scenes.length === 0 ? (
        <Empty message="这个分类下还没有场景" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {scenes.map((scene) => (
            <SceneCard key={scene.id} scene={scene} />
          ))}
        </div>
      )}
    </div>
  );
}
