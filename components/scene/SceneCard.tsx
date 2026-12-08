import Link from "next/link";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { sceneCategoryLabel } from "@/lib/scenes";

export function SceneCard({
  scene,
}: {
  scene: {
    id: number;
    title: string;
    slug: string;
    category: string;
    summary: string | null;
    recAperture: string | null;
    recShutter: string | null;
    recIso: string | null;
  };
}) {
  const params = [scene.recAperture, scene.recShutter, scene.recIso].filter(Boolean);

  return (
    <Link href={`/guide/${scene.slug}`} className="block h-full">
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardHeader>
          <Badge variant="secondary" className="mb-1 w-fit">
            {sceneCategoryLabel(scene.category)}
          </Badge>
          <CardTitle>{scene.title}</CardTitle>
          {scene.summary && (
            <CardDescription className="line-clamp-2">{scene.summary}</CardDescription>
          )}
          {params.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5 text-xs text-muted-foreground">
              {params.map((item) => (
                <span key={item} className="rounded border px-1.5 py-0.5">
                  {item}
                </span>
              ))}
            </div>
          )}
        </CardHeader>
      </Card>
    </Link>
  );
}
