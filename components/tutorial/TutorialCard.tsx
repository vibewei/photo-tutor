import Link from "next/link";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { tutorialCategoryLabel } from "@/lib/tutorials";

export function TutorialCard({
  tutorial,
  order,
}: {
  tutorial: {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    category: string;
  };
  /** 建议阅读顺序，从 1 开始；不传则不显示 */
  order?: number;
}) {
  return (
    <Link href={`/tutorials/${tutorial.slug}`} className="block h-full">
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardHeader>
          <div className="mb-1 flex items-center gap-2">
            {order !== undefined && (
              <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                {String(order).padStart(2, "0")}
              </span>
            )}
            <Badge variant="secondary" className="w-fit">
              {tutorialCategoryLabel(tutorial.category)}
            </Badge>
          </div>
          <CardTitle>{tutorial.title}</CardTitle>
          {tutorial.excerpt && (
            <CardDescription className="line-clamp-2">{tutorial.excerpt}</CardDescription>
          )}
        </CardHeader>
      </Card>
    </Link>
  );
}
