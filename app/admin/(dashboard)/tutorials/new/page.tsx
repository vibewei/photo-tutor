import { PageHeader } from "@/components/PageHeader";
import { TutorialForm } from "@/components/admin/TutorialForm";

export default function NewTutorialPage() {
  return (
    <div>
      <PageHeader title="新建教程" description="填完记得勾选「发布」，前台才会显示" />
      <TutorialForm />
    </div>
  );
}
