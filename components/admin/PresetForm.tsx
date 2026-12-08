"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/admin/Field";
import { saveResource } from "@/lib/admin-client";
import { parseShutterToSeconds } from "@/lib/scenes";

export type PresetFormValues = {
  id?: number;
  name: string;
  baseImage: string;
  /** 文本框里写 "1/125" 这种人类看得懂的形式 */
  shutterText: string;
  aperture: number;
  iso: number;
  published: boolean;
};

const EMPTY_VALUES: PresetFormValues = {
  name: "",
  baseImage: "/samples/sunset-scene.svg",
  shutterText: "1/125",
  aperture: 2.8,
  iso: 400,
  published: false,
};

export function PresetForm({ initial }: { initial?: PresetFormValues }) {
  const router = useRouter();
  const [values, setValues] = useState<PresetFormValues>(initial ?? EMPTY_VALUES);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const isEdit = initial?.id != null;

  function update<K extends keyof PresetFormValues>(key: K, value: PresetFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const shutter = parseShutterToSeconds(values.shutterText);
    if (!shutter) {
      setError("快门看不懂，写成 1/125 或 2s 都可以");
      return;
    }

    setError("");
    setSaving(true);
    try {
      await saveResource(
        isEdit ? `/api/admin/presets/${initial.id}` : "/api/admin/presets",
        isEdit ? "PUT" : "POST",
        {
          name: values.name,
          baseImage: values.baseImage,
          defaultAperture: values.aperture,
          defaultShutter: shutter,
          defaultIso: values.iso,
          published: values.published,
        }
      );
      router.push("/admin/presets");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
      <Field label="预设名称">
        <Input
          value={values.name}
          onChange={(event) => update("name", event.target.value)}
          required
        />
      </Field>

      <Field label="底图路径" hint="项目内路径（如 /samples/sunset-scene.svg）或图片网址">
        <Input
          value={values.baseImage}
          onChange={(event) => update("baseImage", event.target.value)}
          required
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="默认光圈" hint="如 2.8">
          <Input
            type="number"
            step="0.1"
            value={values.aperture}
            onChange={(event) => update("aperture", Number(event.target.value))}
          />
        </Field>
        <Field label="默认快门" hint="如 1/125 或 2s">
          <Input
            value={values.shutterText}
            onChange={(event) => update("shutterText", event.target.value)}
          />
        </Field>
        <Field label="默认 ISO">
          <Input
            type="number"
            step="100"
            value={values.iso}
            onChange={(event) => update("iso", Number(event.target.value))}
          />
        </Field>
      </div>

      <Field label="发布状态">
        <label className="flex h-9 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={values.published}
            onChange={(event) => update("published", event.target.checked)}
          />
          勾选后前台可用
        </label>
      </Field>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "保存中..." : isEdit ? "保存修改" : "创建预设"}
        </Button>
        <Link href="/admin/presets" className={buttonVariants({ variant: "outline" })}>
          取消
        </Link>
      </div>
    </form>
  );
}
