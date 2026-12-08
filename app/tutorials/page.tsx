import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { TutorialCard } from "@/components/tutorial/TutorialCard";
import { Empty } from "@/components/State";
import { TUTORIAL_CATEGORIES, parseTutorialCategory } from "@/lib/tutorials";

export default async function TutorialsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category: rawCategory } = await searchParams;
  const category = parseTutorialCategory(rawCategory);

  const tutorials = await prisma.tutorial.findMany({
    where: { published: true, ...(category ? { category } : {}) },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div>
      <PageHeader title="摄影教程" description="从认识相机到拍出好照片" />

      <div className="mb-6 flex flex-wrap gap-2">
        <FilterLink href="/tutorials" active={!category}>
          全部
        </FilterLink>
        {TUTORIAL_CATEGORIES.map((item) => (
          <FilterLink
            key={item.value}
            href={`/tutorials?category=${item.value}`}
            active={category === item.value}
          >
            {item.label}
          </FilterLink>
        ))}
      </div>

      {tutorials.length === 0 ? (
        <Empty message="这个分类下还没有教程" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tutorials.map((tutorial) => (
            <TutorialCard key={tutorial.id} tutorial={tutorial} />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-foreground"
      }`}
    >
      {children}
    </Link>
  );
}
