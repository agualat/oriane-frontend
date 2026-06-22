"use client";

import { useSidebar } from "@/components/SidebarContext";

export function PageLayout({ children }: { children: React.ReactNode }) {
  const { isCollapsed } = useSidebar();
  return (
    <main
      className={`${isCollapsed ? "ml-0" : "ml-sidebar-width"} pt-row-height-standard min-h-screen bg-background transition-all duration-300`}
    >
      {children}
    </main>
  );
}
