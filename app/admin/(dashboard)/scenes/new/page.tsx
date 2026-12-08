import { PageHeader } from "@/components/PageHeader";
import { SceneForm } from "@/components/admin/SceneForm";

export default function NewScenePage() {
  return (
    <div>
      <PageHeader title="新建场景" description="填完记得勾选「发布」，前台才会显示" />
      <SceneForm />
    </div>
  );
}
