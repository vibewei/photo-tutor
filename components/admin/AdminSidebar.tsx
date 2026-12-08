"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, BookOpen, Camera, SlidersHorizontal, LogOut } from "lucide-react";

const NAV = [
  { href: "/admin", label: "概览", icon: LayoutDashboard },
  { href: "/admin/scenes", label: "场景", icon: Camera },
  { href: "/admin/tutorials", label: "教程", icon: BookOpen },
  { href: "/admin/presets", label: "预设", icon: SlidersHorizontal },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <aside className="shrink-0 md:w-48">
      <nav className="flex gap-1 overflow-x-auto md:flex-col">
        {NAV.map((item) => {
          const active =
            item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:mt-4"
        >
          <LogOut className="h-4 w-4" />
          退出登录
        </button>
      </nav>
    </aside>
  );
}
