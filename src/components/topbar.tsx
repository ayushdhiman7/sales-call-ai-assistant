"use client";

import { usePathname } from "next/navigation";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { TestCallPanel } from "@/components/test-call-panel";

const TITLES: Record<string, string> = {
  "/calls": "Calls",
  "/leads": "Leads",
};

export function Topbar() {
  const pathname = usePathname();
  const title =
    TITLES[pathname] ??
    (pathname.startsWith("/calls/") ? "Call detail" : "Dashboard");

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-white/80 px-4 backdrop-blur-sm">
      <SidebarTrigger className="-ml-1 rounded-[10px]" />
      <Separator orientation="vertical" className="h-5" />
      <nav aria-label="Breadcrumb" className="min-w-0">
        <ol className="flex items-center gap-1.5 text-sm">
          <li className="hidden text-muted-foreground sm:inline">Sales floor</li>
          <li className="hidden text-muted-foreground sm:inline" aria-hidden>
            /
          </li>
          <li className="truncate font-semibold text-foreground">{title}</li>
        </ol>
      </nav>
      <div className="ml-auto flex items-center gap-3">
        <span className="hidden text-xs font-medium text-muted-foreground sm:inline">
          Main line (555) 014-0100
        </span>
        <TestCallPanel />
      </div>
    </header>
  );
}
