import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppSidebar } from "@/components/app-sidebar";
import { Topbar } from "@/components/topbar";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Summit Auto Sales · AI Call Assistant",
  description: "Every sales call summarized, scored, and ready for follow-up.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${plusJakarta.variable} h-full antialiased`}>
      <body className="app-ambient min-h-full bg-background font-sans">
        <TooltipProvider delayDuration={0}>
          <SidebarProvider>
            <Suspense fallback={<Skeleton className="h-screen w-16 rounded-none" />}>
              <AppSidebar />
            </Suspense>
            <div className="flex min-h-screen w-full flex-col">
              <Suspense fallback={<Skeleton className="h-14 w-full rounded-none" />}>
                <Topbar />
              </Suspense>
              <main className="flex-1">{children}</main>
              <Toaster position="bottom-right" richColors />
            </div>
          </SidebarProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
