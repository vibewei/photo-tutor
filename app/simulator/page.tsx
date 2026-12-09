import { PageHeader } from "@/components/PageHeader";
import { SimulatorClient } from "@/components/simulator/SimulatorClient";
import {
  APERTURE_STOPS,
  DEFAULT_EXPOSURE,
  ISO_STOPS,
  SHUTTER_STOPS,
  readStopParam,
  type ExposureParams,
} from "@/lib/exposure";

/** 服务端先读 URL 参数，省得客户端再改一次状态导致闪一下 */
export default async function SimulatorPage({
  searchParams,
}: {
  searchParams: Promise<{ aperture?: string; shutter?: string; iso?: string }>;
}) {
  const query = await searchParams;
  const initial: ExposureParams = {
    aperture: readStopParam(query.aperture, APERTURE_STOPS, DEFAULT_EXPOSURE.aperture),
    shutter: readStopParam(query.shutter, SHUTTER_STOPS, DEFAULT_EXPOSURE.shutter),
    iso: readStopParam(query.iso, ISO_STOPS, DEFAULT_EXPOSURE.iso),
  };

  return (
    <div>
      <PageHeader
        title="参数模拟器"
        description="换场景、拖滑块，直接看景深、拖影、噪点和直方图怎么变"
      />
      <SimulatorClient initial={initial} />
    </div>
  );
}
