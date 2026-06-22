"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { PageLayout } from "@/components/PageLayout";
import { debitNotesApi, customersApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatCurrency, formatDate, idFormat } from "@/lib/utils";
import { DEBIT_NOTE_STATUS } from "@/lib/constants";

export default function DebitNotesPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => debitNotesApi.list(), []);
  const { data: customersData } = useData(() => customersApi.list(), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ customer_id: "", reason: "" });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const notes = data?.debit_notes || [];
  const customers = customersData?.customers || [];

  const handleCreate = async () => {
    setSubmitting(true);
    setMessage(null);
    try {
      await debitNotesApi.create({
        customer_id: Number(form.customer_id),
        reason: form.reason,
        items: [],
      });
      setMessage({ type: "success", text: "Nota de débito creada exitosamente" });
      setForm({ customer_id: "", reason: "" });
      refetch();
      setTimeout(() => { setModalOpen(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear la nota de débito" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar notas de débito..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Notas de Débito</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Gestiona incrementos y ajustes a facturas</p>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => setModalOpen(true)}>
              <span className="material-symbols-outlined text-body-md">add</span>
              Nueva Nota de Débito
            </Button>
          </div>

          <Modal open={modalOpen} onClose={() => { setModalOpen(false); setMessage(null); }} title="Nueva Nota de Débito">
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-label-caps text-on-surface-variant block mb-1">Cliente</label>
                <select
                  required
                  value={form.customer_id}
                  onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                >
                  <option value="">Seleccionar cliente</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-label-caps text-on-surface-variant block mb-1">Motivo</label>
                <textarea
                  required
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors min-h-[80px]"
                  placeholder="Describa el motivo de la nota de débito"
                />
              </div>
              {message && (
                <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="secondary" size="sm" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
                <Button variant="primary" size="sm" type="button" onClick={handleCreate} disabled={submitting}>{submitting ? "Creando..." : "Crear Nota"}</Button>
              </div>
            </div>
          </Modal>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">#</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Cliente</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Fecha</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Motivo</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Total</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Disponible</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={8} className="p-8 text-center text-on-surface-variant">Cargando notas de débito...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={8} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {notes.map((n) => (
                    <tr key={n.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => router.push(`/debit-notes/${n.id}`)}>
                      <td className="p-4 text-primary-container font-medium">{idFormat("ND", n.id)}</td>
                      <td className="p-4 text-on-surface font-medium">{n.customer?.name || `Cliente #${n.customer_id}`}</td>
                      <td className="p-4 text-on-surface-variant">{formatDate(n.date)}</td>
                      <td className="p-4 text-on-surface-variant">{n.reason}</td>
                      <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(n.total_amount)}</td>
                      <td className="p-4 text-right text-on-surface">{formatCurrency(n.available_amount)}</td>
                      <td className="p-4"><Badge variant={(DEBIT_NOTE_STATUS[n.status] || DEBIT_NOTE_STATUS.draft).variant}>{(DEBIT_NOTE_STATUS[n.status] || DEBIT_NOTE_STATUS.draft).label}</Badge></td>
                      <td className="p-4 text-right text-label-sm text-on-surface-variant">Ver</td>
                    </tr>
                  ))}
                  {!loading && !error && notes.length === 0 && (
                    <tr><td colSpan={8} className="p-8 text-center text-on-surface-variant">No hay notas de débito</td></tr>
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
