"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { deleteResource } from "@/lib/admin-client";

/** 列表里的删除按钮：确认后调接口并刷新列表 */
export function DeleteButton({
  url,
  confirmText = "确定删除吗？删除后前台就看不到了。",
}: {
  url: string;
  confirmText?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    if (!window.confirm(confirmText)) return;
    setBusy(true);
    const ok = await deleteResource(url);
    setBusy(false);

    if (ok) {
      router.refresh();
    } else {
      window.alert("删除失败，请稍后重试");
    }
  }

  return (
    <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={handleClick}>
      {busy ? "删除中..." : "删除"}
    </Button>
  );
}
