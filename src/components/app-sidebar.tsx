"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, PhoneCall } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/calls", label: "Calls", icon: PhoneCall },
  { href: "/leads", label: "Leads", icon: LayoutGrid },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="px-3 py-4">
        <Link
          href="/calls"
          className="flex items-center gap-2.5 rounded-[10px] px-1 py-0.5 outline-none ring-sidebar-ring focus-visible:ring-2"
        >
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-ai-gradient text-sm font-bold text-white shadow-soft">
            S
            <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-emerald-400" />
              <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-sidebar bg-emerald-500" />
            </span>
          </span>
          <span className="flex flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-semibold text-foreground">
              Summit Auto Sales
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">
              AI Call Assistant
            </span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            Sales floor
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {NAV.map((item) => {
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.label}
                      className={cn(
                        "h-9 rounded-full px-2.5 text-muted-foreground transition-colors",
                        "[&>svg]:size-4",
                        "hover:bg-nav-active/70 hover:text-nav-active-foreground",
                        "data-[active=true]:bg-nav-active data-[active=true]:font-semibold data-[active=true]:text-nav-active-foreground",
                        "data-[active=true]:[&>svg]:text-nav-active-foreground",
                      )}
                    >
                      <Link href={item.href}>
                        <item.icon strokeWidth={1.8} />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        <div className="rounded-[18px] border border-sidebar-border bg-white p-3 shadow-soft group-data-[collapsible=icon]:hidden">
          <div className="flex items-start gap-2.5">
            <span className="relative mt-1 flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                Pipeline active
              </p>
              <p className="mt-0.5 text-[11px] leading-snug font-medium text-muted-foreground">
                Recording → Transcribe → Analyze
              </p>
            </div>
          </div>
        </div>
        <span className="relative mx-auto hidden h-2.5 w-2.5 group-data-[collapsible=icon]:flex">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
        </span>
      </SidebarFooter>
    </Sidebar>
  );
}