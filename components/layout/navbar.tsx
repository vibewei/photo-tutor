import Link from "next/link";
import { Camera as CameraIcon } from "lucide-react";

const NAV = [
  { href: "/guide", label: "拍照指南", short: "指南" },
  { href: "/practice", label: "今日练习", short: "练习" },
  { href: "/simulator", label: "参数模拟器", short: "模拟器" },
  { href: "/tutorials", label: "摄影教程", short: "教程" },
  { href: "/glossary", label: "术语表", short: "术语" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <CameraIcon className="h-5 w-5" />
          <span className="hidden sm:inline">相机教程</span>
        </Link>
        <nav className="flex items-center gap-0.5 sm:gap-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:px-3"
            >
              <span className="sm:hidden">{item.short}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-muted-foreground sm:inline">尼康 Z30</span>
          <Link
            href="/admin"
            className="whitespace-nowrap text-sm text-muted-foreground hover:text-foreground"
          >
            管理
          </Link>
        </div>
      </div>
    </header>
  );
}
