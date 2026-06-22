"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { PageLayout } from "@/components/PageLayout";
import { useData } from "@/hooks/useData";
import { creditNotesApi } from "@/lib/services";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function CreditNoteDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const { data: response, loading, error, refetch } = useData(() => creditNotesApi.get(id), [id]);
  const note = response?.credit_note;
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyInvoiceId, setApplyInvoiceId] = useState("");
  const [applyAmount, setApplyAmount] = useState("");

  const handleApplyToInvoice = async () => {
    if (!applyInvoiceId || !applyAmount) return;
    try {
      await creditNotesApi.apply(id, { invoice_id: Number(applyInvoiceId), amount: Number(applyAmount) });
      setShowApplyModal(false);
      setApplyInvoiceId("");
      setApplyAmount("");
      alert("Nota de crédito aplicada correctamente");
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al aplicar la nota de crédito");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleEdit = () => {
    alert("Funcionalidad de edición próximamente");
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar notas de crédito..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-on-surface-variant">Cargando...</p>
          </div>
        </PageLayout>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar notas de crédito..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-error-red">{error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  const statusVariant = (status: string) => {
    switch (status) {
      case "applied": return "success";
      case "available": return "info";
      case "voided": return "error";
      default: return "neutral";
    }
  };

  const statusText = (status: string) => {
    switch (status) {
      case "applied": return "Aplicada";
      case "available": return "Disponible";
      case "voided": return "Anulada";
      default: return status;
    }
  };

  const items = note?.items ?? [];

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar notas de crédito..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/credit-notes" className="hover:text-primary transition-colors">Notas de Crédito</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">{`NC-${note?.id ?? "—"}`}</span>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-headline-lg text-on-surface">{`NC-${note?.id ?? "—"}`}</h2>
                  <Badge variant={statusVariant(note?.status ?? "available")}>{statusText(note?.status ?? "available")}</Badge>
                </div>
                <p className="text-body-md text-on-surface-variant mt-2">
                  Cliente: <span className="text-on-surface font-medium">{note?.customer?.name ?? `ID: ${note?.customer_id ?? "—"}`}</span>
                </p>
                <p className="text-body-md text-on-surface-variant">
                  RUC: {note?.customer?.ruc ?? "—"} · Factura: #{note?.original_invoice_id ?? "—"}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-headline-lg text-error-red">-{formatCurrency(note?.total_amount ?? 0)}</span>
                <span className="text-label-sm text-on-surface-variant">{note?.date ? new Date(note.date).toLocaleDateString("es-EC") : "—"}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
              <Button variant="primary" size="sm" className="gap-2" onClick={() => { setApplyInvoiceId(""); setApplyAmount(""); setShowApplyModal(true); }}>
                <span className="material-symbols-outlined text-body-md">check</span>
                Aplicar a Factura
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handlePrint}>
                <span className="material-symbols-outlined text-body-md">print</span>
                Imprimir
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleEdit}>
                <span className="material-symbols-outlined text-body-md">edit</span>
                Editar
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border-subtle">
              {[
                { label: "Motivo", value: note?.reason ?? "—" },
                { label: "Subtotal", value: formatCurrency(note?.total_amount ?? 0) },
                { label: "Disponible", value: formatCurrency(note?.available_amount ?? 0) },
                { label: "Total", value: `-${formatCurrency(note?.total_amount ?? 0)}` },
              ].map((i) => (
                <div key={i.label}>
                  <p className="text-label-sm text-on-surface-variant">{i.label}</p>
                  <p className="text-body-md text-on-surface font-medium">{i.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="p-4 border-b border-border-subtle bg-surface-gray">
              <h3 className="text-label-caps text-on-surface">Items</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">Producto</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Cant.</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">P. Unitario</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-on-surface-variant">Sin items disponibles</td>
                    </tr>
                  ) : items.map((item: any, i: number) => (
                    <tr key={i} className="border-b border-border-subtle">
                      <td className="p-4 text-on-surface">{`Producto #${item.product_id}`}</td>
                      <td className="p-4 text-right text-on-surface">{item.quantity}</td>
                      <td className="p-4 text-right text-on-surface-variant">{formatCurrency(item.unit_price)}</td>
                      <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(item.unit_price * item.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="text-table-data">
                  <tr className="border-t border-border-subtle">
                    <td colSpan={3} className="p-4 text-right text-headline-md text-on-surface">Total</td>
                    <td className="p-4 text-right text-headline-md text-error-red">-{formatCurrency(note?.total_amount ?? 0)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <h3 className="text-headline-md text-on-surface mb-4">Historial</h3>
            <div className="space-y-3">
              {note?.applications && note.applications.length > 0 ? (
                note.applications.map((app: any, i: number) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-primary-container mt-2" />
                      {i < (note.applications?.length ?? 0) - 1 && <div className="w-px h-full bg-border-subtle mt-2" />}
                    </div>
                    <div>
                      <p className="text-body-md text-on-surface">Aplicado a factura #{app.invoice_id}</p>
                      <p className="text-label-sm text-on-surface-variant">{app.applied_at ? new Date(app.applied_at).toLocaleDateString("es-EC") : "—"} · {formatCurrency(app.amount)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-body-md text-on-surface-variant">Sin aplicaciones registradas</p>
              )}
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <h3 className="text-headline-md text-on-surface mb-4">Notas</h3>
            <p className="text-body-md text-on-surface-variant">{note?.reason ?? "—"}</p>
          </div>
        </div>

        <Modal open={showApplyModal} onClose={() => setShowApplyModal(false)} title="Aplicar a Factura">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">ID de la Factura</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="number"
                value={applyInvoiceId}
                onChange={(e) => setApplyInvoiceId(e.target.value)}
                placeholder="Ingrese el ID de la factura"
              />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Monto a aplicar</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="number"
                value={applyAmount}
                onChange={(e) => setApplyAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" onClick={() => setShowApplyModal(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={handleApplyToInvoice}>Aplicar</Button>
            </div>
          </div>
        </Modal>
      </PageLayout>
    </>
  );
}
