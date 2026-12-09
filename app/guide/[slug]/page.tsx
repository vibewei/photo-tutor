import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, Play } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { buildSimulatorHref, sceneLightImage, sceneSampleImage } from "@/lib/scenes";

export default async function SceneDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const scene = await prisma.scene.findFirst({
    where: { slug, published: true },
  });

  if (!scene) notFound();

  const steps = (scene.steps as string[]) ?? [];
  const tips = (scene.tips as string[]) ?? [];
  const recParams = [
    { label: "推荐光圈", value: scene.recAperture },
    { label: "推荐快门", value: scene.recShutter },
    { label: "推荐 ISO", value: scene.recIso },
  ].filter((item) => item.value);
  const lightImage = sceneLightImage(scene.category);
  const sampleImage = sceneSampleImage(scene.slug);

  return (
    <div>
      <Link
        href="/guide"
        className={buttonVariants({ variant: "ghost", size: "sm", className: "mb-4 -ml-2" })}
      >
        <ArrowLeft className="mr-1 h-4 w-4" />
        返回场景
      </Link>

      <PageHeader title={scene.title} description={scene.summary ?? undefined} />

      {recParams.length > 0 && (
        <div className="mb-8 grid grid-cols-3 gap-3">
          {recParams.map((item) => (
            <Card key={item.label}>
              <CardContent className="text-center">
                <div className="text-xs text-muted-foreground">{item.label}</div>
                <div className="mt-1 text-lg font-semibold">{item.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {sampleImage && (
        <figure className="mb-6">
          <Image
            src={sampleImage}
            alt={`${scene.title}效果示意`}
            width={1200}
            height={900}
            sizes="(max-width: 768px) 100vw, 768px"
            className="w-full rounded-xl border object-cover"
            priority
          />
          <figcaption className="mt-2 text-center text-xs text-muted-foreground">
            效果示意（AI 生成，用于说明这套参数的观感，非 Z30 实拍）
          </figcaption>
        </figure>
      )}

      {lightImage && (
        <figure className="mb-8">
          <div className="overflow-x-auto rounded-lg border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightImage}
              alt={`${scene.title}的光位示意图`}
              className="block min-w-[48rem] sm:min-w-0 sm:w-full"
            />
          </div>
          <figcaption className="mt-2 text-center text-xs text-muted-foreground">
            光位示意：谁站在哪、光从哪里来（手机上可左右滑动）
          </figcaption>
        </figure>
      )}

      {steps.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-lg font-semibold">拍摄步骤</h2>
          <ol className="space-y-2">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {tips.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            注意事项
          </h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {tips.map((tip) => (
              <li key={tip}>• {tip}</li>
            ))}
          </ul>
        </section>
      )}

      <Link href={buildSimulatorHref(scene)} className={buttonVariants()}>
        <Play className="mr-2 h-4 w-4" />
        去模拟器试试这些参数
      </Link>
    </div>
  );
}
