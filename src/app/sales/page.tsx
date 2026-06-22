"use client";

import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";
import { PageLayout } from "@/components/PageLayout";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useData } from "@/hooks/useData";
import { invoicesApi, quotesApi, reportsApi } from "@/lib/services";
import { useMemo } from "react";

const quickLinks = [
  { label: "Facturación", href: "/sales/invoice", icon: "receipt_long", desc: "Facturas electrónicas" },
  { label: "Facturación Móvil", href: "/sales/mobile", icon: "phone_android", desc: "Pedidos desde dispositivo móvil" },
  { label: "Cotizaciones", href: "/quotes", icon: "request_quote", desc: "Cotizaciones a clientes" },
  { label: "Clientes", href: "/customers", icon: "people", desc: "Base de datos de clientes" },
  { label: "Notas de Crédito", href: "/credit-notes", icon: "currency_exchange", desc: "Devoluciones y ajustes" },
];

export default function SalesHub() {
  const router = useRouter();

  const { data: invoicesData } = useData(() => invoicesApi.list(), []);
  const { data: quotesData } = useData(() => quotesApi.list(), []);
  const dates = useMemo(() => {
    const now = new Date();
    const from = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
    const to = now.toISOString().split("T")[0];
    return { from, to };
  }, []);
  const { data: salesSummaryData } = useData(() => reportsApi.salesSummary(dates.from, dates.to), []);

  const invoices = (invoicesData as any)?.invoices || [];
  const quotes = (quotesData as any)?.data || [];
  const salesSummary = (salesSummaryData as any)?.data;

  const todayInvoices = invoices.filter((inv: any) => {
    if (!inv.date) return false;
    const today = new Date().toISOString().slice(0, 10);
    return inv.date.slice(0, 10) === today;
  });
  const pendingInvoices = invoices.filter((inv: any) => inv.status === "pending" || inv.status === "PENDING");
  const activeQuotes = quotes.filter((q: any) => q.status !== "cancelled" && q.status !== "CANCELLED" && q.status !== "accepted" && q.status !== "ACCEPTED");
  const pendingCount = pendingInvoices.length;
  const todayCount = todayInvoices.length;
  const activeCount = activeQuotes.length;

  const kpis = [
    { label: "Facturas de Hoy", value: String(todayCount), circleColor: "bg-primary-container/20", href: "/sales/invoice" },
    { label: "Facturas Pendientes", value: String(pendingCount), circleColor: "bg-error-container", href: "/sales/invoice" },
    { label: "Cotizaciones Activas", value: String(activeCount), circleColor: "bg-tertiary-fixed-dim/30", href: "/quotes" },
    { label: "Ingresos del Mes", value: salesSummary?.total_sales ? `$${Number(salesSummary.total_sales).toLocaleString()}` : "$0", circleColor: "bg-success-green/15", href: "/reports" },
  ];

  return (
    <>
      <Sidebar />
      <Navbar />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Ventas</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Panel principal del módulo de ventas</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="primary" size="sm" onClick={() => router.push("/sales/invoice")}>
                <span className="material-symbols-outlined text-body-md">add</span>
                Nueva Factura
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map((kpi) => (
              <StatCard key={kpi.label} label={kpi.label} value={kpi.value} circleColor={kpi.circleColor} href={kpi.href} />
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="flex items-center gap-4 p-5 bg-surface-container-lowest border border-border-subtle rounded-lg hover:border-primary-container hover:shadow-sm transition-all group"
              >
                <div className="w-12 h-12 rounded-lg bg-surface-container-low text-primary-container flex items-center justify-center group-hover:bg-primary-container group-hover:text-on-primary transition-colors flex-shrink-0">
                  <span className="material-symbols-outlined text-headline-lg-mobile">{link.icon}</span>
                </div>
                <div>
                  <p className="text-body-md text-on-surface font-medium">{link.label}</p>
                  <p className="text-label-sm text-on-surface-variant">{link.desc}</p>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant ml-auto group-hover:translate-x-1 transition-transform">chevron_right</span>
              </Link>
            ))}
          </div>

          <Card className="p-5">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-headline-md text-on-surface">Últimas Facturas</h3>
              <Link href="/sales/invoice" className="text-label-sm text-primary-container hover:underline">Ver todas</Link>
            </div>
            {invoices.length === 0 ? (
              <p className="text-body-md text-on-surface-variant text-center py-4">No hay facturas registradas</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-label-caps text-on-surface-variant border-b border-border-subtle">
                      <th className="pb-3 font-medium">#</th>
                      <th className="pb-3 font-medium">Cliente</th>
                      <th className="pb-3 font-medium">Fecha</th>
                      <th className="pb-3 font-medium">Total</th>
                      <th className="pb-3 font-medium">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.slice(0, 5).map((inv: any) => (
                      <tr
                        key={inv.id}
                        className="border-b border-border-subtle hover:bg-surface-container-low transition-colors cursor-pointer"
                        onClick={() => router.push(`/sales/invoice/${inv.id}`)}
                      >
                        <td className="py-3 text-body-md text-on-surface">{inv.invoice_number || `INV-${inv.id}`}</td>
                        <td className="py-3 text-body-md text-on-surface-variant">{inv.customer_name || inv.customer_id || "—"}</td>
                        <td className="py-3 text-body-md text-on-surface-variant">{inv.date ? new Date(inv.date).toLocaleDateString() : "—"}</td>
                        <td className="py-3 text-body-md text-on-surface font-medium">
                          ${Number(inv.total || inv.total_amount || 0).toLocaleString()}
                        </td>
                        <td className="py-3">
                          <Badge
                            variant={
                              inv.status === "paid" || inv.status === "PAID" ? "success" :
                              inv.status === "cancelled" || inv.status === "CANCELLED" || inv.status === "voided" || inv.status === "VOIDED" ? "error" :
                              "warning"
                            }
                          >
                            {inv.status || "—"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </PageLayout>
    </>
  );
}
