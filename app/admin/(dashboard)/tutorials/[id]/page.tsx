import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { TutorialForm } from "@/components/admin/TutorialForm";

export default async function EditTutorialPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tutorial = await prisma.tutorial.findUnique({ where: { id: Number(id) } });
  if (!tutorial) notFound();

  return (
    <div>
      <PageHeader title="编辑教程" description={tutorial.title} />
      <TutorialForm
        initial={{
          id: tutorial.id,
          title: tutorial.title,
          slug: tutorial.slug,
          category: tutorial.category,
          excerpt: tutorial.excerpt ?? "",
          content: tutorial.content,
          published: tutorial.published,
        }}
      />
    </div>
  );
}
