"use client";

import Image from "next/image";
import type { ScenePreset } from "@/lib/scene-presets";

/** 场景切换：换场景等于换一套「拍什么」的语境，缩略图用真实照片 */
export function ScenarioPicker({
  scenes,
  activeId,
  onSelect,
}: {
  scenes: ScenePreset[];
  activeId: string;
  onSelect: (scene: ScenePreset) => void;
}) {
  return (
    <div>
      <div className="mb-2 text-sm font-medium">拍摄场景</div>
      <div className="grid grid-cols-2 gap-2">
        {scenes.map((scene) => {
          const active = scene.id === activeId;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => onSelect(scene)}
              className={`flex items-center gap-2 rounded-lg border p-2 text-left transition-colors ${
                active ? "border-primary bg-primary/10" : "hover:bg-muted/60"
              }`}
            >
              <span className="relative h-11 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                <Image
                  src={scene.image}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{scene.name}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{scene.tip}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
