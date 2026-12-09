"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Camera, RefreshCw, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { sceneCategoryLabel, sceneSampleImage } from "@/lib/scenes";

export interface PracticeScene {
  slug: string;
  title: string;
  category: string;
  recAperture: string | null;
  recShutter: string | null;
  recIso: string | null;
  firstStep: string;
}

const STORAGE_KEY = "photo-tutor-practice-done";

export function PracticeCard({
  scenes,
  initialIndex,
}: {
  scenes: PracticeScene[];
  initialIndex: number;
}) {
  const [index, setIndex] = useState(initialIndex);
  const [done, setDone] = useState<string[]>([]);

  // 打卡记录只存在本地，不上服务器
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setDone(JSON.parse(raw) as string[]);
    } catch {
      setDone([]);
    }
  }, []);

  const scene = scenes[index];
  if (!scene) return null;

  const cover = sceneSampleImage(scene.slug);
  const params = [scene.recAperture, scene.recShutter, scene.recIso].filter(Boolean);
  const isDone = done.includes(scene.slug);

  function nextScene() {
    if (scenes.length < 2) return;
    let next = index;
    while (next === index) next = Math.floor(Math.random() * scenes.length);
    setIndex(next);
  }

  function markDone() {
    const next = isDone ? done.filter((slug) => slug !== scene.slug) : [...done, scene.slug];
    setDone(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* 隐私模式下写不进去，忽略 */
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Card className="overflow-hidden">
        {cover && (
          <Image
            src={cover}
            alt={`${scene.title}效果示意`}
            width={1120}
            height={840}
            sizes="(max-width: 768px) 100vw, 672px"
            className="aspect-[4/3] w-full object-cover"
            priority
          />
        )}

        <CardHeader>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{sceneCategoryLabel(scene.category)}</Badge>
            {isDone && (
              <Badge className="gap-1">
                <Check className="h-3 w-3" />
                已打卡
              </Badge>
            )}
          </div>
          <CardTitle className="text-xl">{scene.title}</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div>
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">今天的参数</p>
            <div className="flex flex-wrap gap-2">
              {params.map((item) => (
                <span key={item} className="rounded-md border bg-muted/50 px-2.5 py-1 font-mono text-sm">
                  {item}
                </span>
              ))}
            </div>
          </div>

          {scene.firstStep && (
            <div>
              <p className="mb-1.5 text-xs font-medium text-muted-foreground">第一步就这么做</p>
              <p className="rounded-md border-l-2 border-primary bg-muted/40 px-3 py-2 text-sm">
                {scene.firstStep}
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <Link href={`/guide/${scene.slug}`} className={buttonVariants()}>
              <Camera className="h-4 w-4" />
              看完整步骤
            </Link>
            <button type="button" onClick={nextScene} className={buttonVariants({ variant: "outline" })}>
              <RefreshCw className="h-4 w-4" />
              换一个任务
            </button>
            <button
              type="button"
              onClick={markDone}
              className={buttonVariants({ variant: isDone ? "secondary" : "ghost" })}
            >
              {isDone ? "撤销打卡" : "我拍完了"}
            </button>
          </div>
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground">
        已完成 {done.length} / {scenes.length} 个题材
        {done.length === scenes.length && done.length > 0 && " · 全部练过一遍，再来一轮"}
      </p>

      {done.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1.5">
          {scenes.map((item) => (
            <span
              key={item.slug}
              className={`rounded-full border px-2.5 py-0.5 text-xs ${
                done.includes(item.slug)
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "text-muted-foreground"
              }`}
            >
              {item.title}
            </span>
          ))}
        </div>
      )}

      <p className="text-center">
        <Link href="/guide" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          浏览全部题材
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </p>
    </div>
  );
}
