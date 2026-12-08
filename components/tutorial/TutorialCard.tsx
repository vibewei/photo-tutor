import Link from "next/link";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { tutorialCategoryLabel } from "@/lib/tutorials";

export function TutorialCard({
  tutorial,
}: {
  tutorial: {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    category: string;
  };
}) {
  return (
    <Link href={`/tutorials/${tutorial.slug}`} className="block h-full">
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardHeader>
          <Badge variant="secondary" className="mb-1 w-fit">
            {tutorialCategoryLabel(tutorial.category)}
          </Badge>
          <CardTitle>{tutorial.title}</CardTitle>
          {tutorial.excerpt && (
            <CardDescription className="line-clamp-2">{tutorial.excerpt}</CardDescription>
          )}
        </CardHeader>
      </Card>
    </Link>
  );
}
