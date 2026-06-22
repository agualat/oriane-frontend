"use client";

import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";
import { PageLayout } from "@/components/PageLayout";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useData } from "@/hooks/useData";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { reportsApi, auditApi, dashboardApi } from "@/lib/services";

const quickLinks = [
  { label: "Inventario", href: "/inventory/stock", icon: "inventory" },
  { label: "Ventas", href: "/sales/invoice", icon: "point_of_sale" },
  { label: "Finanzas", href: "/finance", icon: "account_balance" },
  { label: "CRM", href: "/crm", icon: "groups" },
  { label: "RRHH", href: "/hr", icon: "badge" },
  { label: "Compras", href: "/purchase-orders", icon: "shopping_cart" },
  { label: "Requisiciones", href: "/purchase-requisitions", icon: "assignment" },
  { label: "Gastos", href: "/expenses", icon: "receipt" },
  { label: "Activos Fijos", href: "/fixed-assets", icon: "business_center" },
  { label: "Presupuesto", href: "/budget", icon: "account_balance" },
  { label: "Contabilidad", href: "/accounting", icon: "account_balance_wallet" },
  { label: "Clientes", href: "/customers", icon: "person" },
  { label: "Proveedores", href: "/suppliers", icon: "local_shipping" },
  { label: "Retenciones", href: "/retentions", icon: "receipt_long" },
  { label: "Notas de Débito", href: "/debit-notes", icon: "currency_exchange" },
  { label: "Guías de Remisión", href: "/dispatch-notes", icon: "local_shipping" },
  { label: "Reportes", href: "/reports", icon: "bar_chart" },
  { label: "Admin", href: "/admin", icon: "admin_panel_settings" },
];

export default function Home() {
  const router = useRouter();

  const today = new Date().toISOString().split("T")[0];
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0];

  const { data: salesData } = useData(() => reportsApi.salesSummary(monthStart, today), []);
  const { data: balanceData } = useData(() => reportsApi.balanceSheet(today), []);
  const { data: auditData } = useData(() => auditApi.logs({ limit: 6 }), []);
  const { data: dashboardData } = useData(() => dashboardApi.summary(), []);

  const salesSummary = (salesData as any)?.data;
  const balanceSheet = (balanceData as any)?.data;
  const recentActivity = (auditData as any)?.data?.logs || [];
  const dash = (dashboardData as any)?.data || {};

  const kpis = [
    { label: "Ingresos del Mes", value: formatCurrency(dash.monthly_revenue), href: "/reports", color: "text-success-green" },
    { label: "Gastos del Mes", value: formatCurrency(dash.monthly_expenses), href: "/expenses", color: "text-error-red" },
    { label: "Cuentas por Cobrar", value: formatCurrency(dash.total_receivables), href: "/accounts-receivable", color: "text-outline" },
    { label: "Stock Crítico", value: String(dash.low_stock_count ?? "—"), href: "/inventory/stock", color: "text-error-red" },
  ];

  return (
    <>
      <Sidebar />
      <Navbar />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Dashboard</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Resumen ejecutivo del sistema</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-success-green animate-pulse" />
              <span className="text-label-sm text-on-surface-variant">Sistema operativo</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map((kpi) => {
              const circleColor = kpi.color === "text-success-green" ? "bg-success-green/15" : kpi.color === "text-error-red" ? "bg-error-container" : "bg-outline/15";
              return (
                <StatCard key={kpi.label} label={kpi.label} value={kpi.value} circleColor={circleColor} href={kpi.href} />
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-5">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-headline-md text-on-surface">Actividad Reciente</h3>
                <Link href="/reports" className="text-label-sm text-primary-container hover:underline cursor-pointer">Ver todo</Link>
              </div>
              <div className="space-y-3">
                {recentActivity.length === 0 && (
                  <p className="text-body-md text-on-surface-variant text-center py-4">No hay actividad reciente</p>
                )}
                {recentActivity.map((act: any, i: number) => (
                  <div key={act.id || i} className="flex items-start gap-4 py-2 border-b border-border-subtle last:border-0 cursor-pointer hover:bg-surface-gray/30 rounded-lg px-2 -mx-2 transition-colors" onClick={() => router.push("#")}>
                    <div className="w-8 h-8 rounded-lg bg-primary-container/10 flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-primary-container text-body-md">history</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-body-md text-on-surface truncate">{act.action || act.table_name || "Acción"}</p>
                      <p className="text-label-sm text-on-surface-variant">{act.user_id || "Sistema"} · {act.created_at ? formatDateTime(act.created_at) : "—"}</p>
                    </div>
                    <Badge variant="neutral">{act.table_name || "Sistema"}</Badge>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-5">
              <h3 className="text-headline-md text-on-surface mb-4">Acceso Rápido</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {quickLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="flex flex-col items-center gap-2 p-4 rounded-lg border border-border-subtle hover:bg-surface-container-low hover:shadow-sm transition-all text-center group"
                  >
                    <span className="material-symbols-outlined text-headline-lg-mobile text-primary-container group-hover:scale-110 transition-transform">
                      {link.icon}
                    </span>
                    <span className="text-label-sm text-on-surface font-medium">{link.label}</span>
                  </Link>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </PageLayout>
    </>
  );
}
