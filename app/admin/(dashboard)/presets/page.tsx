import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { fmtShutter } from "@/lib/exposure";

export default async function AdminPresetsPage() {
  const presets = await prisma.simulatorPreset.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
  });

  return (
    <div>
      <PageHeader
        title="预设管理"
        description="模拟器的底图和默认参数"
        actions={
          <Link href="/admin/presets/new" className={buttonVariants()}>
            + 新建预设
          </Link>
        }
      />

      <DataTable
        rows={presets}
        rowKey={(row) => row.id}
        empty="还没有预设，点右上角新建一个"
        columns={[
          { header: "名称", cell: (row) => row.name },
          {
            header: "底图",
            cell: (row) => (
              <span className="font-mono text-xs break-all">{row.baseImage}</span>
            ),
          },
          {
            header: "默认参数",
            cell: (row) => (
              <span className="font-mono text-xs">
                f/{row.defaultAperture} · {fmtShutter(row.defaultShutter)} · ISO{" "}
                {row.defaultIso}
              </span>
            ),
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
                  href={`/admin/presets/${row.id}`}
                  className={buttonVariants({ variant: "ghost", size: "sm" })}
                >
                  编辑
                </Link>
                <DeleteButton url={`/api/admin/presets/${row.id}`} />
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
