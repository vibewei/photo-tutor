"use client";

import type { ScenePreset } from "@/lib/scene-presets";

/** 场景切换：换场景等于换一套「拍什么」的语境 */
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
              className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                active
                  ? "border-primary bg-primary/10"
                  : "hover:bg-muted/60"
              }`}
            >
              <div className="text-sm font-medium">{scene.name}</div>
              <div className="mt-0.5 text-xs text-muted-foreground">{scene.tip}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
