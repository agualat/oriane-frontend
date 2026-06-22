"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { PageLayout } from "@/components/PageLayout";
import { Modal } from "@/components/ui/Modal";
import { journalApi } from "@/lib/services";
import { useData } from "@/hooks/useData";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function JournalPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => journalApi.list(), []);
  const [showModal, setShowModal] = useState(false);
  const [formDate, setFormDate] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formReference, setFormReference] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const entries = data?.entries || [];

  const handleCreate = async () => {
    if (!formDate || !formDescription) return;
    setSubmitting(true);
    setMessage(null);
    try {
      await journalApi.create({
        date: formDate,
        description: formDescription,
        reference: formReference || undefined,
        created_by: "1",
        lines: [],
      });
      setMessage({ type: "success", text: "Asiento creado exitosamente" });
      setFormDate("");
      setFormDescription("");
      setFormReference("");
      refetch();
      setTimeout(() => { setShowModal(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear el asiento" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar asientos..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/accounting" className="hover:text-primary transition-colors">Catálogo de Cuentas</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">Diario General</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Diario General</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Registro cronológico de transacciones</p>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => setShowModal(true)}>
              <span className="material-symbols-outlined text-body-md">add</span>
              Nuevo Asiento
            </Button>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant"># Asiento</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Fecha</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Descripción</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Referencia</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Líneas</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">Cargando asientos...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={6} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {entries.map((e) => {
                    const totalDebit = e.lines?.reduce((s, l) => s + l.debit, 0) || 0;
                    return (
                      <tr key={e.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => router.push(`/accounting/journal/${e.id}`)}>
                        <td className="p-4 text-primary-container font-medium">DJ-{String(e.id).padStart(6, "0")}</td>
                        <td className="p-4 text-on-surface">{typeof e.date === "string" ? e.date.split("T")[0] : ""}</td>
                        <td className="p-4 text-on-surface">{e.description}</td>
                        <td className="p-4 text-on-surface-variant">{e.reference || "—"}</td>
                        <td className="p-4 text-right text-on-surface-variant">{e.lines?.length || 0}</td>
                        <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(totalDebit)}</td>
                      </tr>
                    );
                  })}
                  {!loading && !error && entries.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">No hay asientos contables</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </PageLayout>

      <Modal open={showModal} onClose={() => { setShowModal(false); setMessage(null); }} title="Nuevo Asiento Contable">
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Fecha *</label>
            <Input
              type="date"
              value={formDate}
              onChange={(e) => setFormDate(e.target.value)}
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Descripción *</label>
            <textarea
              className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
              rows={3}
              placeholder="Descripción del asiento"
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Referencia</label>
            <Input
              placeholder="FAC-2023-001"
              value={formReference}
              onChange={(e) => setFormReference(e.target.value)}
            />
          </div>
          {message && (
            <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
          )}
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="secondary" size="sm" onClick={() => { setShowModal(false); setMessage(null); }}>Cancelar</Button>
            <Button variant="primary" size="sm" type="button" onClick={handleCreate} disabled={submitting}>{submitting ? "Creando..." : "Crear Asiento"}</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
