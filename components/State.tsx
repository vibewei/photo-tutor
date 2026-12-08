import { Loader2 } from "lucide-react";

export function Loading({ label = "加载中..." }: { label?: string }) {
  return (
    <div className="flex items-center justify-center py-12 text-muted-foreground">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function Empty({ message = "暂无内容" }: { message?: string }) {
  return (
    <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
      {message}
    </div>
  );
}

export function ErrorState({ message = "加载失败，请稍后重试" }: { message?: string }) {
  return (
    <div className="flex items-center justify-center py-16 text-sm text-destructive">
      {message}
    </div>
  );
}
