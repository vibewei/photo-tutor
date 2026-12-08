/** 后台表单统一的提交封装，出错时抛出可展示的消息 */
export async function saveResource(
  url: string,
  method: "POST" | "PUT",
  body: unknown
): Promise<void> {
  const res = await fetch(url, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.ok) return;

  const data = await res.json().catch(() => ({}));
  throw new Error(data.error ?? "保存失败");
}

/** 删除资源，成功返回 true */
export async function deleteResource(url: string): Promise<boolean> {
  const res = await fetch(url, { method: "DELETE" });
  return res.ok;
}
