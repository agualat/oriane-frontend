"use client";

import { createContext, useContext, useState, useRef, useCallback, ReactNode, Dispatch, SetStateAction } from "react";
import { usePathname } from "next/navigation";

interface SidebarContextValue {
  isCollapsed: boolean;
  setIsCollapsed: Dispatch<SetStateAction<boolean>>;
  isHoverExpanded: boolean;
  handleMouseEnter: () => void;
  handleMouseLeave: () => void;
  collapseOnNav: () => void;
  expandedGroups: Set<string>;
  toggleGroup: (label: string) => void;
  sidebarScrollRef: React.MutableRefObject<number>;
}

const initialGroups: { label: string; items: { href: string }[] }[] = [
  { label: "Ventas", items: [{ href: "/sales/invoice" }, { href: "/quotes" }, { href: "/customers" }, { href: "/credit-notes" }] },
  { label: "CRM", items: [{ href: "/crm" }] },
  { label: "Compras", items: [{ href: "/purchase-orders" }, { href: "/suppliers" }, { href: "/accounts-payable" }] },
  { label: "Inventario", items: [{ href: "/products" }, { href: "/inventory/stock" }, { href: "/inventory/kardex" }, { href: "/inventory/transfers" }, { href: "/inventory/adjustments" }] },
  { label: "Finanzas y Contabilidad", items: [{ href: "/finance" }, { href: "/bank-accounts" }, { href: "/accounts-receivable" }, { href: "/advances" }, { href: "/expenses" }, { href: "/accounting" }] },
  { label: "RRHH", items: [{ href: "/hr" }] },
  { label: "Administración", items: [{ href: "/admin" }, { href: "/reports" }] },
];

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isHoverExpanded, setIsHoverExpanded] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => {
    const expanded = new Set<string>();
    initialGroups.forEach((group) => {
      if (group.items.some((sub) => sub.href !== "#" && pathname.startsWith(sub.href))) {
        expanded.add(group.label);
      }
    });
    if (expanded.size === 0) expanded.add("Ventas");
    return expanded;
  });
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sidebarScrollRef = useRef(0);

  const handleMouseEnter = useCallback(() => {
    if (!isCollapsed) return;
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHoverExpanded(true);
    }, 500);
  }, [isCollapsed]);

  const handleMouseLeave = useCallback(() => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setIsHoverExpanded(false);
  }, []);

  const collapseOnNav = useCallback(() => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setIsHoverExpanded(false);
  }, []);

  const toggleGroup = useCallback((label: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  }, []);

  return (
    <SidebarContext.Provider value={{ isCollapsed, setIsCollapsed, isHoverExpanded, handleMouseEnter, handleMouseLeave, collapseOnNav, expandedGroups, toggleGroup, sidebarScrollRef }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used within SidebarProvider");
  return ctx;
}
