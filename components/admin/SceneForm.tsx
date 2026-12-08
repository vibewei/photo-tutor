"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, selectClassName } from "@/components/admin/Field";
import { ListEditor } from "@/components/admin/ListEditor";
import { saveResource } from "@/lib/admin-client";
import { SCENE_CATEGORIES } from "@/lib/scenes";

export type SceneFormValues = {
  id?: number;
  title: string;
  slug: string;
  category: string;
  summary: string;
  recAperture: string;
  recShutter: string;
  recIso: string;
  steps: string[];
  tips: string[];
  published: boolean;
};

const EMPTY_VALUES: SceneFormValues = {
  title: "",
  slug: "",
  category: "portrait",
  summary: "",
  recAperture: "",
  recShutter: "",
  recIso: "",
  steps: [""],
  tips: [""],
  published: false,
};

export function SceneForm({ initial }: { initial?: SceneFormValues }) {
  const router = useRouter();
  const [values, setValues] = useState<SceneFormValues>(initial ?? EMPTY_VALUES);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const isEdit = initial?.id != null;

  function update<K extends keyof SceneFormValues>(key: K, value: SceneFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await saveResource(
        isEdit ? `/api/admin/scenes/${initial.id}` : "/api/admin/scenes",
        isEdit ? "PUT" : "POST",
        values
      );
      router.push("/admin/scenes");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="标题">
          <Input
            value={values.title}
            onChange={(event) => update("title", event.target.value)}
            required
          />
        </Field>
        <Field label="slug" hint="网址里的英文标识，如 portrait-window-light">
          <Input
            value={values.slug}
            onChange={(event) => update("slug", event.target.value)}
            required
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="分类">
          <select
            className={selectClassName}
            value={values.category}
            onChange={(event) => update("category", event.target.value)}
          >
            {SCENE_CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="发布状态">
          <label className="flex h-9 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={values.published}
              onChange={(event) => update("published", event.target.checked)}
            />
            勾选后前台可见
          </label>
        </Field>
      </div>

      <Field label="一句话简介">
        <Textarea
          value={values.summary}
          onChange={(event) => update("summary", event.target.value)}
          rows={2}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="推荐光圈" hint="如 f/2.8">
          <Input
            value={values.recAperture}
            onChange={(event) => update("recAperture", event.target.value)}
          />
        </Field>
        <Field label="推荐快门" hint="如 1/250s">
          <Input
            value={values.recShutter}
            onChange={(event) => update("recShutter", event.target.value)}
          />
        </Field>
        <Field label="推荐 ISO" hint="如 ISO 400">
          <Input
            value={values.recIso}
            onChange={(event) => update("recIso", event.target.value)}
          />
        </Field>
      </div>

      <ListEditor
        label="拍摄步骤"
        items={values.steps}
        onChange={(steps) => update("steps", steps)}
        placeholder="一步一句话"
      />
      <ListEditor
        label="注意事项"
        items={values.tips}
        onChange={(tips) => update("tips", tips)}
        placeholder="一条一个提醒"
      />

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "保存中..." : isEdit ? "保存修改" : "创建场景"}
        </Button>
        <Link href="/admin/scenes" className={buttonVariants({ variant: "outline" })}>
          取消
        </Link>
      </div>
    </form>
  );
}
