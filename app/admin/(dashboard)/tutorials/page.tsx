import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { tutorialCategoryLabel } from "@/lib/tutorials";

export default async function AdminTutorialsPage() {
  const tutorials = await prisma.tutorial.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
  });

  return (
    <div>
      <PageHeader
        title="教程管理"
        description="正文用 Markdown 写，右侧能实时看到效果"
        actions={
          <Link href="/admin/tutorials/new" className={buttonVariants()}>
            + 新建教程
          </Link>
        }
      />

      <DataTable
        rows={tutorials}
        rowKey={(row) => row.id}
        empty="还没有教程，点右上角新建一篇"
        columns={[
          { header: "标题", cell: (row) => row.title },
          { header: "分类", cell: (row) => tutorialCategoryLabel(row.category) },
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
                  href={`/admin/tutorials/${row.id}`}
                  className={buttonVariants({ variant: "ghost", size: "sm" })}
                >
                  编辑
                </Link>
                <DeleteButton url={`/api/admin/tutorials/${row.id}`} />
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
