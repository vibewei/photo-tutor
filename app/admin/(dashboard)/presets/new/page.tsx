import { PageHeader } from "@/components/PageHeader";
import { PresetForm } from "@/components/admin/PresetForm";

export default function NewPresetPage() {
  return (
    <div>
      <PageHeader title="新建预设" description="填完记得勾选「发布」" />
      <PresetForm />
    </div>
  );
}
