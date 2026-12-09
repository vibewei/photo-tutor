import Link from "next/link";
import Image from "next/image";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { sceneCategoryLabel, sceneSampleImage } from "@/lib/scenes";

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
  const cover = sceneSampleImage(scene.slug);

  return (
    <Link href={`/guide/${scene.slug}`} className="block h-full">
      <Card className="h-full transition-shadow hover:shadow-md">
        {cover && (
          <Image
            src={cover}
            alt={`${scene.title}效果示意`}
            width={1120}
            height={840}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="aspect-[4/3] w-full object-cover"
          />
        )}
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
