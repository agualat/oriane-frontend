"use client";

import { useCallback, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useSidebar } from "@/components/SidebarContext";
import { useAuth } from "@/contexts/AuthContext";



interface NavItem {
  label: string;
  href: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

function isGroup(item: NavItem | NavGroup): item is NavGroup {
  return "items" in item;
}

const mainNav: (NavItem | NavGroup)[] = [
  {
      label: "Ventas",
      items: [
        { label: "Panel de Ventas", href: "/sales" },
        { label: "Facturación", href: "/sales/invoice" },
        { label: "Facturación Móvil", href: "/sales/mobile" },
      { label: "Cotizaciones", href: "/quotes" },
      { label: "Clientes", href: "/customers" },
      { label: "Notas de Crédito", href: "/credit-notes" },
      { label: "Notas de Débito", href: "/debit-notes" },
      { label: "Guias de Remisión", href: "/dispatch-notes" },
    ],
  },
  {
    label: "CRM",
    items: [
      { label: "Pipeline", href: "/crm" },
    ],
  },
  {
    label: "Compras",
    items: [
      { label: "Órdenes de Compra", href: "/purchase-orders" },
      { label: "Requisiciones", href: "/purchase-requisitions" },
      { label: "Proveedores", href: "/suppliers" },
      { label: "Cuentas por Pagar", href: "/accounts-payable" },
      { label: "Retenciones", href: "/retentions" },
    ],
  },
  {
    label: "Inventario",
    items: [
      { label: "Stock General", href: "/inventory/stock" },
      { label: "Kardex", href: "/inventory/kardex" },
      { label: "Transferencias", href: "/inventory/transfers" },
      { label: "Ajustes", href: "/inventory/adjustments" },
    ],
  },
  {
    label: "Finanzas y Contabilidad",
    items: [
      { label: "Dashboard Financiero", href: "/finance" },
      { label: "Caja / Arqueo", href: "/finance/cash-register" },
      { label: "Conciliación", href: "/finance/reconciliation" },
      { label: "Estado de Cuenta", href: "/finance/statement" },
      { label: "Cuentas Bancarias", href: "/bank-accounts" },
      { label: "Cuentas por Cobrar", href: "/accounts-receivable" },
      { label: "Anticipos", href: "/advances" },
      { label: "Gastos", href: "/expenses" },
      { label: "Activos Fijos", href: "/fixed-assets" },
      { label: "Presupuesto", href: "/budget" },
      { label: "Catálogo de Cuentas", href: "/accounting" },
      { label: "Diario General", href: "/accounting/journal" },
      { label: "Años Fiscales", href: "/accounting/fiscal-years" },
    ],
  },
  {
    label: "RRHH",
    items: [
      { label: "Empleados", href: "/hr" },
    ],
  },
  {
    label: "Administración",
    items: [
      { label: "Usuarios", href: "/admin" },
      { label: "Auditoría", href: "/admin/audit" },
      { label: "Reportes", href: "/reports" },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { isCollapsed, setIsCollapsed, isHoverExpanded, handleMouseEnter, handleMouseLeave, collapseOnNav, expandedGroups, toggleGroup, sidebarScrollRef } = useSidebar();
  const { user, logout } = useAuth();

  useEffect(() => {
    if (scrollRef.current && sidebarScrollRef.current > 0) {
      scrollRef.current.scrollTop = sidebarScrollRef.current;
    }
  }, [sidebarScrollRef]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handler = () => { sidebarScrollRef.current = el.scrollTop; };
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, [sidebarScrollRef]);

  useEffect(() => {
    return () => {
      if (scrollRef.current) {
        sidebarScrollRef.current = scrollRef.current.scrollTop;
      }
    };
  }, [sidebarScrollRef]);

  const isActive = useCallback(
    (href: string) => {
      if (href === "/") return pathname === "/";
      return pathname.startsWith(href);
    },
    [pathname],
  );

  const expanded = !isCollapsed || isHoverExpanded;

  return (
    <>
      {!expanded && (
        <div
          className="fixed left-0 top-0 w-5 h-screen z-30 cursor-default"
          onMouseEnter={handleMouseEnter}
        />
      )}
      <nav
        className={`h-screen fixed left-0 top-0 flex flex-col py-8 z-40 transition-all duration-300 ease-in-out ${
          expanded
            ? "translate-x-0 w-sidebar-width bg-surface-container-lowest/70 backdrop-blur-sm border-r border-border-subtle/30 shadow-lg shadow-black/10"
            : "-translate-x-full"
        }`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div className="px-8 mb-12">
          <Link href="/" className="text-headline-md font-bold text-deep-charcoal tracking-tight no-underline">
            Oriane
          </Link>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden">
          <ul className="space-y-4">
            {mainNav.map((item) => {
              if (isGroup(item)) {
                const isGroupExpanded = expandedGroups.has(item.label);
                const hasActiveChild = item.items.some((sub) => isActive(sub.href) && sub.href !== "#");
                return (
                  <li key={item.label}>
                    <button
                      onClick={() => toggleGroup(item.label)}
                      className={`w-full flex items-center px-8 py-2 justify-between transition-colors duration-200 relative ${
                        hasActiveChild
                          ? "text-deep-charcoal font-semibold"
                          : "text-on-surface-variant hover:text-deep-charcoal"
                      }`}
                    >
                      {hasActiveChild && (
                        <span className="absolute left-4 w-1.5 h-1.5 bg-deep-charcoal rounded-full" />
                      )}
                      <span className="text-body-md tracking-wide">{item.label}</span>
                      <span
                        className={`material-symbols-outlined text-body-lg transition-transform duration-200 ${
                          isGroupExpanded ? "rotate-180" : ""
                        }`}
                      >
                        expand_more
                      </span>
                    </button>
                    <div
                      className={`overflow-hidden transition-all duration-300 ease-in-out ${
                        isGroupExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                      }`}
                    >
                      <ul className="mt-2 space-y-2 mb-2">
                        {item.items.map((sub) => (
                          <li key={sub.label}>
                            <Link
                              href={sub.href}
                              className={`flex items-center pl-12 pr-8 py-1 transition-all duration-200 relative ${
                                isActive(sub.href) && sub.href !== "#"
                                  ? "text-deep-charcoal font-semibold"
                                  : "text-on-surface-variant hover:text-deep-charcoal hover:bg-white/40 hover:shadow-sm hover:-translate-y-px"
                              }`}
                            >
                              {isActive(sub.href) && sub.href !== "#" && (
                                <span className="absolute left-6 w-1.5 h-1.5 bg-deep-charcoal rounded-full" />
                              )}
                              <span className="text-table-data tracking-wide">{sub.label}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                );
              }

              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className={`flex items-center px-8 py-2 relative transition-colors duration-200 ${
                      isActive(item.href)
                        ? "text-deep-charcoal font-semibold"
                        : "text-on-surface-variant hover:text-deep-charcoal hover:bg-white/40 hover:shadow-sm hover:-translate-y-px"
                    }`}
                  >
                    {isActive(item.href) && (
                      <span className="absolute left-4 w-1.5 h-1.5 bg-deep-charcoal rounded-full" />
                    )}
                    <span className="text-body-md tracking-wide">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="px-8 pt-8 space-y-4 border-t border-border-subtle/30 mt-auto">
          {user && (
            <div className="flex items-center gap-3 py-2">
              <div className="w-8 h-8 rounded-full bg-primary-container/20 flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-primary-container text-body-md">person</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-body-md text-deep-charcoal truncate">{user.username}</p>
                <p className="text-label-sm text-on-surface-variant truncate">{user.role}</p>
              </div>
            </div>
          )}
          <button
            onClick={() => logout()}
            className="flex items-center py-1 text-on-surface-variant hover:text-error-red transition-colors duration-200 w-full"
          >
            <span className="material-symbols-outlined text-body-md mr-2">logout</span>
            <span className="text-table-data tracking-wide">Cerrar Sesión</span>
          </button>
        </div>

        {expanded && (
          <button
            onClick={() => {
              setIsCollapsed((prev) => !prev);
              collapseOnNav();
            }}
            className="absolute -right-3 top-8 w-6 h-6 bg-surface-container-lowest border border-border-subtle rounded-full flex items-center justify-center hover:bg-surface-container-low transition-colors duration-200 shadow-sm z-50"
          >
            <span className="material-symbols-outlined text-body-md">chevron_left</span>
          </button>
        )}
      </nav>
    </>
  );
}
