import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { GlossaryClient } from "@/components/glossary/GlossaryClient";

export const metadata: Metadata = {
  title: "摄影术语表 | 相机教程",
  description: "光圈、景深、AF-C、色温……用一句人话解释新手最常卡住的摄影术语。",
};

export default function GlossaryPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="摄影术语表"
        description="看不懂教程里的词时，来这里查一句人话解释"
      />
      <GlossaryClient />
    </div>
  );
}
