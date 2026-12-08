import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { PresetForm } from "@/components/admin/PresetForm";
import { fmtShutter } from "@/lib/exposure";

export default async function EditPresetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const preset = await prisma.simulatorPreset.findUnique({ where: { id: Number(id) } });
  if (!preset) notFound();

  return (
    <div>
      <PageHeader title="编辑预设" description={preset.name} />
      <PresetForm
        initial={{
          id: preset.id,
          name: preset.name,
          baseImage: preset.baseImage,
          shutterText: fmtShutter(preset.defaultShutter),
          aperture: preset.defaultAperture,
          iso: preset.defaultIso,
          published: preset.published,
        }}
      />
    </div>
  );
}
