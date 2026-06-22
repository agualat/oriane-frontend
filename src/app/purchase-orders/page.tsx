"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { PageLayout } from "@/components/PageLayout";
import { purchaseOrdersApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import { StatCard } from "@/components/ui/StatCard";
import Link from "next/link";
import { useRouter } from "next/navigation";

const statusBadge: Record<string, { label: string; variant: "neutral" | "info" | "warning" | "success" | "error" }> = {
  draft: { label: "Borrador", variant: "neutral" },
  approved: { label: "Aprobada", variant: "info" },
  sent: { label: "Enviada", variant: "warning" },
  received: { label: "Recibida", variant: "success" },
  cancelled: { label: "Cancelada", variant: "error" },
};

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function PurchaseOrdersPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => purchaseOrdersApi.list(), []);

  const orders = data?.purchase_orders || [];
  const totalAmount = orders.reduce((s, o) => s + o.total, 0);

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [formSupplier, setFormSupplier] = useState("");
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [formNotes, setFormNotes] = useState("");

  const handleCreate = async () => {
    if (!formSupplier) return;
    setSubmitting(true);
    setMessage(null);
    try {
      await purchaseOrdersApi.create({
        supplier_id: Number(formSupplier),
        order_date: formDate,
        note: formNotes || undefined,
        items: [],
      });
      setMessage({ type: "success", text: "Orden creada exitosamente" });
      setFormSupplier("");
      setFormNotes("");
      refetch();
      setTimeout(() => { setModalOpen(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear la orden" });
    } finally {
      setSubmitting(false);
    }
  };

  const statusMap: Record<string, string> = {
    draft: "borradores",
    sent: "enviadas",
    received: "recibidas",
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar órdenes..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Órdenes de Compra</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Gestiona las órdenes de compra a proveedores</p>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="primary" size="sm" className="gap-2" onClick={() => setModalOpen(true)}>
                <span className="material-symbols-outlined text-body-md">add</span>
                Nueva Orden
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <StatCard label="Borradores" value={orders.filter((o) => o.status === "draft").length} href="/purchase-orders?status=draft" />
            <StatCard label="Enviadas" value={orders.filter((o) => o.status === "sent").length} circleColor="bg-primary-container/30" textColor="text-primary-container" href="/purchase-orders?status=sent" />
            <StatCard label="Recibidas" value={orders.filter((o) => o.status === "received").length} circleColor="bg-success-green/15" textColor="text-success-green" href="/purchase-orders?status=received" />
            <StatCard label="Total ($)" value={formatCurrency(totalAmount)} circleColor="bg-secondary-container" />
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant"># Orden</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Proveedor</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Fecha</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Total</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">Cargando órdenes...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={6} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {orders.map((o) => {
                    const dateStr = typeof o.order_date === "string" ? o.order_date.split("T")[0] : "";
                    return (
                      <tr key={o.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => router.push(`/purchase-orders/${o.id}`)}>
                        <td className="p-4">
                          <span className="text-primary-container font-medium">
                            PO-{String(o.id).padStart(6, "0")}
                          </span>
                        </td>
                        <td className="p-4 text-on-surface font-medium">Proveedor #{o.supplier_id}</td>
                        <td className="p-4 text-on-surface-variant">{dateStr}</td>
                        <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(o.total)}</td>
                        <td className="p-4">
                          <Badge variant={(statusBadge[o.status] || statusBadge.draft).variant}>
                            {(statusBadge[o.status] || statusBadge.draft).label}
                          </Badge>
                        </td>
                        <td className="p-4 text-right">
                          <span className="text-primary-container hover:underline text-label-sm">Ver</span>
                        </td>
                      </tr>
                    );
                  })}
                  {!loading && !error && orders.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">No hay órdenes de compra</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <Modal open={modalOpen} onClose={() => { setModalOpen(false); setMessage(null); }} title="Nueva Orden de Compra">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">ID del Proveedor</label>
              <Input type="number" placeholder="Ingresa el ID del proveedor" value={formSupplier} onChange={(e) => setFormSupplier(e.target.value)} />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Fecha de Orden</label>
              <input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors text-on-surface"
              />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Notas</label>
              <textarea
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors text-on-surface resize-none"
                placeholder="Notas opcionales..."
              />
            </div>
            {message && (
              <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" size="sm" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
              <Button variant="primary" size="sm" type="button" onClick={handleCreate} disabled={submitting}>{submitting ? "Creando..." : "Crear Orden"}</Button>
            </div>
          </div>
        </Modal>
      </PageLayout>
    </>
  );
}
