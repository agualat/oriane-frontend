"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PageLayout } from "@/components/PageLayout";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useData } from "@/hooks/useData";
import { mobileInvoicesApi } from "@/lib/services";

const statusLabels: Record<string, string> = {
  Pending: "Pendiente",
  Approved: "Aprobado",
  Rejected: "Rechazado",
};

function StatusBadge({ status }: { status: "Pending" | "Approved" | "Rejected" }) {
  const variantMap = {
    Pending: "neutral" as const,
    Approved: "success" as const,
    Rejected: "error" as const,
  };
  return <Badge variant={variantMap[status]}>{statusLabels[status] ?? status}</Badge>;
}

function StatusActions({ status, orderId, onApprove, onReject }: { status: "Pending" | "Approved" | "Rejected"; orderId: number; onApprove: (id: number) => void; onReject: (id: number) => void }) {
  return (
    <div className="flex justify-end gap-2">
      <Link href={`/sales/mobile/order/${orderId}`} className="text-primary text-label-sm hover:underline flex items-center gap-2">
        <span className="material-symbols-outlined text-body-lg">visibility</span>
        Revisar
      </Link>
      {status === "Pending" && (
        <>
          <button onClick={() => onApprove(orderId)} className="text-success-green text-label-sm hover:underline flex items-center gap-2">
            <span className="material-symbols-outlined text-body-lg">check_circle</span>
            Aprobar
          </button>
          <button onClick={() => onReject(orderId)} className="text-error-red text-label-sm hover:underline flex items-center gap-2">
            <span className="material-symbols-outlined text-body-lg">cancel</span>
            Rechazar
          </button>
        </>
      )}
    </div>
  );
}

export default function MobileBillingPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => mobileInvoicesApi.list(), []);
  const orders = data?.mobile_invoices || [];

  async function handleApprove(id: number) {
    try {
      await mobileInvoicesApi.approve(id);
      refetch();
      alert("Orden aprobada");
    } catch { alert("Error al aprobar orden"); }
  }

  async function handleReject(id: number) {
    try {
      await mobileInvoicesApi.update(id, { status: "Rejected" });
      refetch();
      alert("Orden rechazada");
    } catch { alert("Error al rechazar orden"); }
  }
  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar pedidos, clientes o montos..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="text-headline-lg text-on-surface mb-2">Facturación Móvil</h2>
              <p className="text-body-md text-on-surface-variant">
                Gestione pedidos móviles, revise productos y apruebe o rechace solicitudes de facturación.
              </p>
            </div>
            <div className="flex gap-4">
              <Button variant="secondary" size="sm">
                <span className="material-symbols-outlined text-body-md">filter_list</span>
                Filtrar
              </Button>
              <Button variant="secondary" size="sm">
                <span className="material-symbols-outlined text-body-md">download</span>
                Exportar
              </Button>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-border-subtle flex justify-between items-center bg-surface-gray">
              <h3 className="text-label-caps text-deep-charcoal uppercase">Lista de Pedidos Móviles</h3>
              <button className="text-primary text-label-sm hover:underline">Actualizar</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="px-4 py-2 text-label-caps text-on-surface-variant uppercase">ID Pedido</th>
                    <th className="px-4 py-2 text-label-caps text-on-surface-variant uppercase">Cliente</th>
                    <th className="px-4 py-2 text-label-caps text-on-surface-variant uppercase">Fecha</th>
                    <th className="px-4 py-2 text-label-caps text-on-surface-variant uppercase text-right">Monto</th>
                    <th className="px-4 py-2 text-label-caps text-on-surface-variant uppercase text-center">Estado</th>
                    <th className="px-4 py-2 text-label-caps text-on-surface-variant uppercase text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="text-table-data text-on-surface">
                  {loading && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">Cargando órdenes...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={6} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {!loading && !error && orders.map((order: any) => (
                    <tr key={order.id} className="border-b border-border-subtle hover:bg-surface-container-lowest transition-colors h-row-height-dense cursor-pointer" onClick={() => router.push(`/sales/mobile/order/${order.id}`)}>
                      <td className="px-4 py-2 font-medium">MO-{String(order.id).padStart(6, "0")}</td>
                      <td className="px-4 py-2 text-on-surface-variant">{order.customer_name || `Cliente #${order.customer_id}`}</td>
                      <td className="px-4 py-2 text-on-surface-variant">{order.created_at?.split("T")[0] || "—"}</td>
                      <td className="px-4 py-2 text-right font-medium">{order.total ? `$${Number(order.total).toFixed(2)}` : "—"}</td>
                      <td className="px-4 py-2 text-center">
                        <StatusBadge status={(order.status === "approved" ? "Approved" : order.status === "rejected" ? "Rejected" : "Pending") as "Pending" | "Approved" | "Rejected"} />
                      </td>
                      <td className="px-4 py-2">
                        <StatusActions
                          status={(order.status === "approved" ? "Approved" : order.status === "rejected" ? "Rejected" : "Pending") as "Pending" | "Approved" | "Rejected"}
                          orderId={order.id}
                          onApprove={handleApprove}
                          onReject={handleReject}
                        />
                      </td>
                    </tr>
                  ))}
                  {!loading && !error && orders.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">No hay órdenes registradas</td></tr>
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
