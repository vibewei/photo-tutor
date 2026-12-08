"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** 一行一条的字符串数组编辑器（拍摄步骤、注意事项用） */
export function ListEditor({
  label,
  items,
  onChange,
  placeholder,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="text-sm font-medium">{label}</div>

      {items.map((item, index) => (
        <div key={index} className="flex gap-2">
          <Input
            value={item}
            placeholder={placeholder}
            onChange={(event) =>
              onChange(items.map((value, i) => (i === index ? event.target.value : value)))
            }
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange(items.filter((_, i) => i !== index))}
          >
            删除
          </Button>
        </div>
      ))}

      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, ""])}>
        + 添加一行
      </Button>
    </div>
  );
}
