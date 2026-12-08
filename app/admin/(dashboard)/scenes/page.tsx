import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { sceneCategoryLabel } from "@/lib/scenes";

export default async function AdminScenesPage() {
  const scenes = await prisma.scene.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
  });

  return (
    <div>
      <PageHeader
        title="场景管理"
        description="前台的「拍照指南」就是这些内容"
        actions={
          <Link href="/admin/scenes/new" className={buttonVariants()}>
            + 新建场景
          </Link>
        }
      />

      <DataTable
        rows={scenes}
        rowKey={(row) => row.id}
        empty="还没有场景，点右上角新建一个"
        columns={[
          { header: "标题", cell: (row) => row.title },
          { header: "分类", cell: (row) => sceneCategoryLabel(row.category) },
          {
            header: "slug",
            cell: (row) => <span className="font-mono text-xs">{row.slug}</span>,
          },
          {
            header: "状态",
            cell: (row) => (
              <Badge variant={row.published ? "secondary" : "outline"}>
                {row.published ? "已发布" : "草稿"}
              </Badge>
            ),
          },
          {
            header: "操作",
            cell: (row) => (
              <div className="flex items-center gap-1">
                <Link
                  href={`/admin/scenes/${row.id}`}
                  className={buttonVariants({ variant: "ghost", size: "sm" })}
                >
                  编辑
                </Link>
                <DeleteButton url={`/api/admin/scenes/${row.id}`} />
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
