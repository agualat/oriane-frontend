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
import { advancesApi } from "@/lib/services";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function AdvanceDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: response, loading, error, refetch } = useData(() => advancesApi.get(id), [id]);
  const advance = response?.advance;
  const [showLiquidateModal, setShowLiquidateModal] = useState(false);
  const [liquidateInvoiceId, setLiquidateInvoiceId] = useState("");
  const [liquidateAmount, setLiquidateAmount] = useState("");

  const handleApprove = async () => {
    try {
      alert("Anticipo aprobado correctamente (simulado)");
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al aprobar el anticipo");
    }
  };

  const handleLiquidate = async () => {
    if (!liquidateInvoiceId || !liquidateAmount) return;
    try {
      await advancesApi.apply(id, { invoice_id: liquidateInvoiceId, applied_amount: Number(liquidateAmount) });
      setShowLiquidateModal(false);
      setLiquidateInvoiceId("");
      setLiquidateAmount("");
      alert("Liquidación registrada correctamente");
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al liquidar el anticipo");
    }
  };

  const handleEdit = () => {
    alert("Funcionalidad de edición próximamente");
  };

  const handleReject = async () => {
    try {
      alert("Anticipo rechazado (simulado)");
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al rechazar el anticipo");
    }
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar anticipos..." />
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
        <Navbar searchPlaceholder="Buscar anticipos..." />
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
      case "approved": return "success";
      case "rejected": return "error";
      case "applied": return "success";
      default: return "neutral";
    }
  };

  const statusText = (status: string) => {
    switch (status) {
      case "approved": return "Aprobado";
      case "rejected": return "Rechazado";
      case "applied": return "Liquidado";
      default: return "Pendiente";
    }
  };

  const settled = advance?.applications?.reduce((sum: number, a: any) => sum + Number(a.applied_amount), 0) ?? 0;
  const balance = (advance?.amount ?? 0) - settled;

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar anticipos..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/advances" className="hover:text-primary transition-colors">Anticipos</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">{advance?.reference ?? `#${advance?.id ?? "—"}`}</span>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-headline-lg text-on-surface">{advance?.reference ?? "—"}</h2>
                  <Badge variant={statusVariant(advance?.type ?? "pending")}>{statusText(advance?.type ?? "pending")}</Badge>
                </div>
                <p className="text-body-md text-on-surface-variant mt-2">
                  Tipo: <span className="text-on-surface font-medium">{advance?.type ?? "—"}</span>
                </p>
                <p className="text-body-md text-on-surface-variant">Referencia: {advance?.reference ?? "—"}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-label-sm text-on-surface-variant">Monto</span>
                <span className="text-headline-lg text-primary-container">{formatCurrency(advance?.amount ?? 0)}</span>
                <span className="text-label-sm text-on-surface-variant">{advance?.created_at ? new Date(advance.created_at).toLocaleDateString("es-EC") : "—"}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
              <Button variant="primary" size="sm" className="gap-2" onClick={handleApprove}>
                <span className="material-symbols-outlined text-body-md">check</span>
                Aprobar
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={() => { setLiquidateInvoiceId(""); setLiquidateAmount(""); setShowLiquidateModal(true); }}>
                <span className="material-symbols-outlined text-body-md">payments</span>
                Liquidar
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleEdit}>
                <span className="material-symbols-outlined text-body-md">edit</span>
                Editar
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleReject}>
                <span className="material-symbols-outlined text-body-md">close</span>
                Rechazar
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border-subtle">
              {[
                { label: "Monto Entregado", value: formatCurrency(advance?.amount ?? 0) },
                { label: "Liquidado", value: formatCurrency(settled) },
                { label: "Saldo Pendiente", value: formatCurrency(balance) },
                { label: "Moneda", value: advance?.currency ?? "USD" },
              ].map((i) => (
                <div key={i.label}>
                  <p className="text-label-sm text-on-surface-variant">{i.label}</p>
                  <p className="text-body-md text-on-surface font-medium">{i.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">Liquidaciones</h3>
              {(!advance?.applications || advance.applications.length === 0) ? (
                <p className="text-body-md text-on-surface-variant">Sin liquidaciones registradas</p>
              ) : (
                <div className="space-y-3">
                  {advance.applications.map((s: any, i: number) => (
                    <div key={i} className="flex justify-between items-center p-4 rounded-lg border border-border-subtle">
                      <div>
                        <p className="text-body-md text-on-surface">{formatCurrency(s.applied_amount)}</p>
                        <p className="text-label-sm text-on-surface-variant">{s.applied_at ? new Date(s.applied_at).toLocaleDateString("es-EC") : "—"}</p>
                      </div>
                      <Badge variant="success">Liquidado</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">Historial</h3>
              <p className="text-body-md text-on-surface-variant">Sin historial disponible</p>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <h3 className="text-headline-md text-on-surface mb-4">Notas</h3>
            <p className="text-body-md text-on-surface-variant">{advance?.reference ?? "—"}</p>
          </div>
        </div>

        <Modal open={showLiquidateModal} onClose={() => setShowLiquidateModal(false)} title="Liquidar Anticipo">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">ID de la Factura</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="text"
                value={liquidateInvoiceId}
                onChange={(e) => setLiquidateInvoiceId(e.target.value)}
                placeholder="Ingrese el ID de la factura"
              />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Monto a liquidar</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="number"
                value={liquidateAmount}
                onChange={(e) => setLiquidateAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" onClick={() => setShowLiquidateModal(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={handleLiquidate}>Liquidar</Button>
            </div>
          </div>
        </Modal>
      </PageLayout>
    </>
  );
}
