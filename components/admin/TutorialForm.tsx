"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, selectClassName } from "@/components/admin/Field";
import { saveResource } from "@/lib/admin-client";
import { TUTORIAL_CATEGORIES } from "@/lib/tutorials";

export type TutorialFormValues = {
  id?: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  published: boolean;
};

const EMPTY_VALUES: TutorialFormValues = {
  title: "",
  slug: "",
  category: "device",
  excerpt: "",
  content: "",
  published: false,
};

export function TutorialForm({ initial }: { initial?: TutorialFormValues }) {
  const router = useRouter();
  const [values, setValues] = useState<TutorialFormValues>(initial ?? EMPTY_VALUES);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const isEdit = initial?.id != null;

  function update<K extends keyof TutorialFormValues>(key: K, value: TutorialFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await saveResource(
        isEdit ? `/api/admin/tutorials/${initial.id}` : "/api/admin/tutorials",
        isEdit ? "PUT" : "POST",
        values
      );
      router.push("/admin/tutorials");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="标题">
          <Input
            value={values.title}
            onChange={(event) => update("title", event.target.value)}
            required
          />
        </Field>
        <Field label="slug" hint="网址里的英文标识，如 z30-buttons">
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
            {TUTORIAL_CATEGORIES.map((item) => (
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

      <Field label="摘要" hint="列表页展示的一两句话">
        <Textarea
          value={values.excerpt}
          onChange={(event) => update("excerpt", event.target.value)}
          rows={2}
        />
      </Field>

      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="正文（Markdown）" hint="支持标题、列表、表格、引用">
          <Textarea
            value={values.content}
            onChange={(event) => update("content", event.target.value)}
            rows={20}
            className="font-mono text-xs"
          />
        </Field>
        <div>
          <div className="mb-1.5 text-sm font-medium">实时预览</div>
          <div className="prose prose-neutral max-h-[32rem] max-w-none overflow-y-auto rounded-md border p-4 dark:prose-invert">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{values.content}</ReactMarkdown>
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "保存中..." : isEdit ? "保存修改" : "创建教程"}
        </Button>
        <Link href="/admin/tutorials" className={buttonVariants({ variant: "outline" })}>
          取消
        </Link>
      </div>
    </form>
  );
}
