"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Empty } from "@/components/State";
import { GLOSSARY, GLOSSARY_CATEGORIES, type GlossaryCategory } from "@/lib/glossary";

export function GlossaryClient() {
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState<GlossaryCategory | "all">("all");

  const items = useMemo(() => {
    const key = keyword.trim().toLowerCase();
    return GLOSSARY.filter((item) => {
      const matchCategory = category === "all" || item.category === category;
      if (!matchCategory) return false;
      if (!key) return true;
      return (
        item.term.toLowerCase().includes(key) ||
        item.en.toLowerCase().includes(key) ||
        item.desc.toLowerCase().includes(key)
      );
    });
  }, [keyword, category]);

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="搜术语，比如「景深」「AF-C」「色温」"
          className="pl-9"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
            category === "all"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border text-muted-foreground hover:bg-muted"
          }`}
        >
          全部 {GLOSSARY.length}
        </button>
        {GLOSSARY_CATEGORIES.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setCategory(item.value)}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
              category === item.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:bg-muted"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <Empty message="没找到这个术语，换个词试试" />
      ) : (
        <dl className="grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <div key={item.term} className="rounded-lg border bg-card p-4">
              <dt className="flex flex-wrap items-baseline gap-2">
                <span className="text-base font-semibold">{item.term}</span>
                <span className="text-xs text-muted-foreground">{item.en}</span>
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.desc}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
