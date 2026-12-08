import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { SceneForm } from "@/components/admin/SceneForm";

export default async function EditScenePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const scene = await prisma.scene.findUnique({ where: { id: Number(id) } });
  if (!scene) notFound();

  return (
    <div>
      <PageHeader title="编辑场景" description={scene.title} />
      <SceneForm
        initial={{
          id: scene.id,
          title: scene.title,
          slug: scene.slug,
          category: scene.category,
          summary: scene.summary ?? "",
          recAperture: scene.recAperture ?? "",
          recShutter: scene.recShutter ?? "",
          recIso: scene.recIso ?? "",
          steps: (scene.steps as string[]) ?? [],
          tips: (scene.tips as string[]) ?? [],
          published: scene.published,
        }}
      />
    </div>
  );
}
