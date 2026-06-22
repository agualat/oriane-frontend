"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { Modal } from "@/components/ui/Modal";
import { advancesApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import Link from "next/link";

const statusBadge: Record<string, { label: string; variant: "neutral" | "success" | "warning" | "info" }> = {
  pending: { label: "Pendiente", variant: "neutral" },
  approved: { label: "Aprobado", variant: "info" },
  partial: { label: "Parcial", variant: "warning" },
  settled: { label: "Liquidado", variant: "success" },
};

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function AdvancesPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => advancesApi.list(), []);
  const [showModal, setShowModal] = useState(false);
  const [formType, setFormType] = useState("employee");
  const [formEntityId, setFormEntityId] = useState("");
  const [formAmount, setFormAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const advances = data?.advances || [];
  const totalAmount = advances.reduce((s, a) => s + a.amount, 0);

  const handleCreate = async () => {
    if (!formEntityId || !formAmount) return;
    setSubmitting(true);
    setMessage(null);
    try {
      await advancesApi.create({
        type: formType,
        entity_id: formEntityId,
        amount: Number(formAmount),
      });
      setMessage({ type: "success", text: "Anticipo creado exitosamente" });
      setFormType("employee");
      setFormEntityId("");
      setFormAmount("");
      refetch();
      setTimeout(() => { setShowModal(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear el anticipo" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar anticipos..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Anticipos</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Gestión de anticipos a empleados</p>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => setShowModal(true)}>
              <span className="material-symbols-outlined text-body-md">add</span>
              Nuevo Anticipo
            </Button>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">#</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Tipo</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Referencia</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Monto</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Disponible</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">Cargando anticipos...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={6} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {advances.map((a) => (
                    <tr key={a.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => router.push(`/advances/${a.id}`)}>
                      <td className="p-4">
                        <span className="text-primary-container font-medium">ADV-{String(a.id).padStart(6, "0")}</span>
                      </td>
                      <td className="p-4 text-on-surface font-medium capitalize">{a.type}</td>
                      <td className="p-4 text-on-surface-variant max-w-xs truncate">{a.reference || "—"}</td>
                      <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(a.amount)}</td>
                      <td className="p-4 text-right text-on-surface">{formatCurrency(a.remaining_amount)}</td>
                      <td className="p-4 text-right text-label-sm text-on-surface-variant">Ver</td>
                    </tr>
                  ))}
                  {!loading && !error && advances.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">No hay anticipos registrados</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </PageLayout>

      <Modal open={showModal} onClose={() => { setShowModal(false); setMessage(null); }} title="Nuevo Anticipo">
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Tipo</label>
            <select
              className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
              value={formType}
              onChange={(e) => setFormType(e.target.value)}
            >
              <option value="employee">Empleado</option>
              <option value="customer">Cliente</option>
              <option value="supplier">Proveedor</option>
            </select>
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">ID de Entidad *</label>
            <input
              className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
              placeholder="ID del empleado, cliente o proveedor"
              value={formEntityId}
              onChange={(e) => setFormEntityId(e.target.value)}
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Monto *</label>
            <input
              className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
              type="number"
              placeholder="0.00"
              value={formAmount}
              onChange={(e) => setFormAmount(e.target.value)}
            />
          </div>
          {message && (
            <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
          )}
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="secondary" size="sm" type="button" onClick={() => { setShowModal(false); setMessage(null); }}>Cancelar</Button>
            <Button variant="primary" size="sm" type="button" onClick={handleCreate} disabled={submitting}>{submitting ? "Creando..." : "Crear Anticipo"}</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
