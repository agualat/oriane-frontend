"use client";

import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { quotesApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import { StatCard } from "@/components/ui/StatCard";
import Link from "next/link";
import { useRouter } from "next/navigation";

const statusBadge: Record<string, { label: string; variant: "info" | "warning" | "success" | "error" | "neutral" }> = {
  draft: { label: "Borrador", variant: "neutral" },
  sent: { label: "Enviada", variant: "info" },
  negotiating: { label: "Negociando", variant: "warning" },
  accepted: { label: "Aceptada", variant: "success" },
  lost: { label: "Perdida", variant: "error" },
};

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function QuotesPage() {
  const router = useRouter();
  const { data, loading, error } = useData(() => quotesApi.list(), []);

  const quotes = data?.data || [];
  const totalAmount = quotes.reduce((s, q) => s + q.total, 0);
  const draftCount = quotes.filter((q) => q.status === "draft").length;
  const sentCount = quotes.filter((q) => q.status === "sent").length;
  const acceptedCount = quotes.filter((q) => q.status === "accepted").length;

  const statusFilterMap: Record<string, string> = {
    Borradores: "?status=draft",
    Enviadas: "?status=sent",
    Aceptadas: "?status=accepted",
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar cotizaciones..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Cotizaciones</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Gestiona tus propuestas comerciales y cotizaciones</p>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/quotes/new">
                <Button variant="primary" size="sm" className="gap-2">
                  <span className="material-symbols-outlined text-body-md">add</span>
                  Nueva Cotización
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <StatCard label="Borradores" value={draftCount} href={statusFilterMap.Borradores} />
            <StatCard label="Enviadas" value={sentCount} circleColor="bg-primary-container/30" textColor="text-primary-container" href={statusFilterMap.Enviadas} />
            <StatCard label="Aceptadas" value={acceptedCount} circleColor="bg-success-green/15" textColor="text-success-green" href={statusFilterMap.Aceptadas} />
            <StatCard label="Total ($)" value={formatCurrency(totalAmount)} circleColor="bg-secondary-container" />
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant"># Cotización</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Cliente</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Fecha</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Válida Hasta</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Total</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={7} className="p-8 text-center text-on-surface-variant">Cargando cotizaciones...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={7} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {quotes.map((q) => (
                    <tr key={q.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => router.push(`/quotes/${q.id}`)}>
                      <td className="p-4 text-primary-container font-medium">
                        COT-{String(q.quote_number).padStart(6, "0")}
                      </td>
                      <td className="p-4 text-on-surface font-medium">{q.customer?.name || `Cliente #${q.customer_id}`}</td>
                      <td className="p-4 text-on-surface-variant">{q.date}</td>
                      <td className="p-4 text-on-surface-variant">{q.valid_until || "—"}</td>
                      <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(q.total)}</td>
                      <td className="p-4">
                        <Badge variant={(statusBadge[q.status] || statusBadge.draft).variant}>
                          {(statusBadge[q.status] || statusBadge.draft).label}
                        </Badge>
                      </td>
                      <td className="p-4 text-right text-label-sm text-on-surface-variant">Ver</td>
                    </tr>
                  ))}
                  {!loading && !error && quotes.length === 0 && (
                    <tr><td colSpan={7} className="p-8 text-center text-on-surface-variant">No hay cotizaciones</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </PageLayout>
    </>
  );
}
