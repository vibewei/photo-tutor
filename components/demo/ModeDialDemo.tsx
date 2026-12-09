"use client";

import { useState } from "react";
import { DemoShell } from "./DemoShell";

type Owner = "you" | "camera" | "locked";

interface ModeInfo {
  key: string;
  label: string;
  desc: string;
  aperture: Owner;
  shutter: Owner;
  iso: Owner;
  tip: string;
}

const MODES: ModeInfo[] = [
  {
    key: "AUTO",
    label: "AUTO",
    desc: "相机全包",
    aperture: "camera",
    shutter: "camera",
    iso: "camera",
    tip: "什么都不用管，但 RAW、白平衡、优化校准都被锁死。",
  },
  {
    key: "P",
    label: "P",
    desc: "程序自动",
    aperture: "camera",
    shutter: "camera",
    iso: "you",
    tip: "相机给出光圈快门组合，你能改 ISO 和曝光补偿，适合快速抓拍。",
  },
  {
    key: "S",
    label: "S",
    desc: "快门优先",
    aperture: "camera",
    shutter: "you",
    iso: "you",
    tip: "你定快门速度，拍跑步、骑车、流水时用。",
  },
  {
    key: "A",
    label: "A",
    desc: "光圈优先",
    aperture: "you",
    shutter: "camera",
    iso: "you",
    tip: "新手最该用的档：你只管背景虚不虚，快门交给相机。",
  },
  {
    key: "M",
    label: "M",
    desc: "全手动",
    aperture: "you",
    shutter: "you",
    iso: "you",
    tip: "三个参数全自己定。长曝光、棚拍、光线不变时用。",
  },
  {
    key: "SCN",
    label: "SCN",
    desc: "场景模式",
    aperture: "camera",
    shutter: "camera",
    iso: "camera",
    tip: "先选场景（人像/食物/夜景），相机再配参数。学不到东西，但省事。",
  },
  {
    key: "FX",
    label: "FX",
    desc: "创意滤镜",
    aperture: "camera",
    shutter: "camera",
    iso: "camera",
    tip: "玩具相机、模型效果等滤镜直出，拍完就是 JPEG，不能反悔。",
  },
  {
    key: "VIDEO",
    label: "🎬",
    desc: "视频",
    aperture: "you",
    shutter: "you",
    iso: "you",
    tip: "按红色录像键开始。拍视频建议用 M 档把快门锁在帧率的两倍。",
  },
];

/** 八个档位在圆盘上的坐标（从正上方顺时针） */
const POSITIONS = [
  { x: 160, y: 40 },
  { x: 245, y: 75 },
  { x: 280, y: 160 },
  { x: 245, y: 245 },
  { x: 160, y: 280 },
  { x: 75, y: 245 },
  { x: 40, y: 160 },
  { x: 75, y: 75 },
];

function OwnerTag({ label, owner }: { label: string; owner: Owner }) {
  const style =
    owner === "you"
      ? "bg-primary/12 text-primary border-primary/30"
      : "bg-muted text-muted-foreground border-transparent";
  return (
    <div className={`flex items-center justify-between rounded-md border px-3 py-2 text-sm ${style}`}>
      <span>{label}</span>
      <span className="text-xs font-medium">{owner === "you" ? "你控制" : "相机控制"}</span>
    </div>
  );
}

export function ModeDialDemo() {
  const [active, setActive] = useState("A");
  const mode = MODES.find((item) => item.key === active) ?? MODES[3];

  return (
    <DemoShell
      title="点一下模式拨盘，看你能控制什么"
      hint="拨盘上的每一档，决定了光圈、快门、ISO 谁说了算。"
      controls={
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <OwnerTag label="光圈" owner={mode.aperture} />
            <OwnerTag label="快门" owner={mode.shutter} />
            <OwnerTag label="ISO" owner={mode.iso} />
          </div>
          <p className="text-sm text-muted-foreground">{mode.tip}</p>
        </div>
      }
    >
      <div className="p-4">
        <svg
          viewBox="0 0 320 320"
          className="mx-auto h-64 w-64 sm:h-72 sm:w-72"
          role="group"
          aria-label="模式拨盘"
        >
          <circle cx="160" cy="160" r="132" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="2" />
          <circle cx="160" cy="160" r="86" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="2" />

          {MODES.map((item, index) => {
            const position = POSITIONS[index];
            const isActive = item.key === active;
            return (
              <g
                key={item.key}
                onClick={() => setActive(item.key)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") setActive(item.key);
                }}
                aria-label={`${item.desc}${isActive ? "（当前）" : ""}`}
              >
                <circle
                  cx={position.x}
                  cy={position.y}
                  r="26"
                  fill={isActive ? "var(--primary)" : "transparent"}
                  className="transition-colors"
                />
                <text
                  x={position.x}
                  y={position.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={item.key === "VIDEO" ? 20 : 17}
                  fontWeight={700}
                  fill={isActive ? "var(--primary-foreground)" : "currentColor"}
                  fillOpacity={isActive ? 1 : 0.82}
                >
                  {item.label}
                </text>
              </g>
            );
          })}

          <text x="160" y="150" textAnchor="middle" fontSize="13" fill="currentColor" fillOpacity="0.55">
            当前档位
          </text>
          <text x="160" y="184" textAnchor="middle" fontSize="30" fontWeight="700" fill="currentColor">
            {mode.label}
          </text>
          <text x="160" y="208" textAnchor="middle" fontSize="13" fill="currentColor" fillOpacity="0.55">
            {mode.desc}
          </text>
        </svg>
      </div>
    </DemoShell>
  );
}
