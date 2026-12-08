import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export default async function AdminOverviewPage() {
  const [sceneTotal, scenePublished, tutorialTotal, tutorialPublished, presetTotal, presetPublished] =
    await Promise.all([
      prisma.scene.count(),
      prisma.scene.count({ where: { published: true } }),
      prisma.tutorial.count(),
      prisma.tutorial.count({ where: { published: true } }),
      prisma.simulatorPreset.count(),
      prisma.simulatorPreset.count({ where: { published: true } }),
    ]);

  const stats = [
    { label: "场景", total: sceneTotal, published: scenePublished },
    { label: "教程", total: tutorialTotal, published: tutorialPublished },
    { label: "模拟器预设", total: presetTotal, published: presetPublished },
  ];

  return (
    <div>
      <PageHeader title="内容概览" description="改完内容记得到前台刷新看看效果" />
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
              <div className="mt-1 text-3xl font-bold">{stat.total}</div>
              <div className="mt-1 text-xs text-muted-foreground">
                已发布 {stat.published} 篇
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
