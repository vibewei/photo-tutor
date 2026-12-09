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
import { tutorialHasDemo } from "@/lib/demos";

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

  const segments = splitContent(tutorial.content);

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
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>{tutorial.createdAt.toLocaleDateString("zh-CN")}</span>
          {tutorialHasDemo(tutorial.slug) && (
            <span className="rounded bg-muted px-2 py-0.5 text-xs">含可手操演示</span>
          )}
        </div>
      </div>

      {segments.map((segment, index) =>
        segment.demo === undefined ? (
          <MarkdownBlock key={index} content={segment.text} />
        ) : (
          <TutorialDemo
            key={index}
            slug={tutorial.slug}
            demoKey={segment.demo ?? undefined}
          />
        )
      )}
    </article>
  );
}

type Segment = { text: string; demo?: undefined } | { demo: string | null; text?: undefined };

/** 正文里写 <!--demo--> 或 <!--demo:key-->，演示就插在那个位置 */
const DEMO_PATTERN = /<!--demo(?::([a-z-]+))?-->/g;

/** 把正文按演示标记切成若干段，没有标记时只有一整段文字 */
function splitContent(content: string): Segment[] {
  const segments: Segment[] = [];
  let cursor = 0;

  for (const match of content.matchAll(DEMO_PATTERN)) {
    const index = match.index ?? 0;
    if (index > cursor) segments.push({ text: content.slice(cursor, index) });
    segments.push({ demo: match[1] ?? null });
    cursor = index + match[0].length;
  }

  if (cursor < content.length) segments.push({ text: content.slice(cursor) });
  return segments;
}

function MarkdownBlock({ content }: { content: string }) {
  return (
    <div className="prose prose-neutral max-w-none dark:prose-invert">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // 手机屏放不下 820px 宽的图解，缩到底文字只有 5px。
          // 保持一个可读的最小宽度，让用户横向滑动看完整图。
          img: ({ src, alt }) => (
            <span className="my-4 block">
              <span className="block overflow-x-auto rounded-xl border bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={typeof src === "string" ? src : undefined}
                  alt={alt ?? ""}
                  loading="lazy"
                  className="block min-w-[48rem] sm:min-w-0 sm:w-full"
                />
              </span>
              <span className="mt-2 block text-center text-xs text-muted-foreground sm:hidden">
                左右滑动查看完整图解
              </span>
            </span>
          ),
          // 12 列的档位表在手机上会把页面撑宽，收进自己的滚动区。
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table className="[&_th]:whitespace-nowrap">{children}</table>
            </div>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
