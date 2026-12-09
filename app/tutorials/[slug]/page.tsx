import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { tutorialCategoryLabel } from "@/lib/tutorials";
import { TutorialDemo } from "@/components/demo/TutorialDemo";

export default async function TutorialDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const tutorial = await prisma.tutorial.findFirst({
    where: { slug, published: true },
  });

  if (!tutorial) notFound();

  return (
    <article className="mx-auto max-w-3xl">
      <Link
        href="/tutorials"
        className={buttonVariants({ variant: "ghost", size: "sm", className: "mb-4 -ml-2" })}
      >
        <ArrowLeft className="mr-1 h-4 w-4" />
        返回教程
      </Link>

      <div className="mb-6">
        <Badge variant="secondary" className="mb-3">
          {tutorialCategoryLabel(tutorial.category)}
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight">{tutorial.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {tutorial.createdAt.toLocaleDateString("zh-CN")}
        </p>
      </div>

      <TutorialDemo slug={tutorial.slug} />

      <div className="prose prose-neutral max-w-none dark:prose-invert">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            img: ({ src, alt }) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={typeof src === "string" ? src : undefined}
                alt={alt ?? ""}
                loading="lazy"
                className="rounded-xl border bg-white"
              />
            ),
          }}
        >
          {tutorial.content}
        </ReactMarkdown>
      </div>
    </article>
  );
}
