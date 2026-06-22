"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { PageLayout } from "@/components/PageLayout";
import { budgetApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import { formatDate } from "@/lib/utils";
import { BUDGET_STATUS } from "@/lib/constants";
import type { BudgetVersion } from "@/lib/types";

export default function BudgetPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => budgetApi.listVersions(), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", fiscal_year: String(new Date().getFullYear()), description: "" });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const versions: BudgetVersion[] = data?.data ?? [];

  const handleCreate = async () => {
    setSubmitting(true);
    setMessage(null);
    try {
      await budgetApi.createVersion({
        name: form.name,
        fiscal_year: Number(form.fiscal_year),
        description: form.description,
      });
      setMessage({ type: "success", text: "Presupuesto creado exitosamente" });
      setForm({ name: "", fiscal_year: String(new Date().getFullYear()), description: "" });
      refetch();
      setTimeout(() => { setModalOpen(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear el presupuesto" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar presupuestos..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Presupuesto</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Versiones de presupuesto anual</p>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => setModalOpen(true)}>
              <span className="material-symbols-outlined text-body-md">add</span>
              Nuevo Presupuesto
            </Button>
          </div>

          <Modal open={modalOpen} onClose={() => { setModalOpen(false); setMessage(null); }} title="Nuevo Presupuesto">
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-label-caps text-on-surface-variant block mb-1">Nombre</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                  placeholder="Ej: Presupuesto General 2026"
                />
              </div>
              <div>
                <label className="text-label-caps text-on-surface-variant block mb-1">Año Fiscal</label>
                <input
                  required
                  type="number"
                  min={2000}
                  max={2100}
                  value={form.fiscal_year}
                  onChange={(e) => setForm({ ...form, fiscal_year: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                />
              </div>
              <div>
                <label className="text-label-caps text-on-surface-variant block mb-1">Descripción</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors min-h-[80px]"
                  placeholder="Descripción opcional del presupuesto"
                />
              </div>
              {message && (
                <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="secondary" size="sm" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
                <Button variant="primary" size="sm" type="button" onClick={handleCreate} disabled={submitting}>{submitting ? "Creando..." : "Crear Presupuesto"}</Button>
              </div>
            </div>
          </Modal>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">Nombre</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Año Fiscal</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Descripción</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Aprobado Por</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">Cargando presupuestos...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={6} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {versions.map((v) => (
                    <tr
                      key={v.id}
                      className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer"
                      onClick={() => router.push(`/budget/${v.id}`)}
                    >
                      <td className="p-4 text-on-surface font-medium">{v.name}</td>
                      <td className="p-4 text-on-surface-variant">{v.fiscal_year}</td>
                      <td className="p-4 text-on-surface-variant max-w-[200px] truncate">{v.description || "—"}</td>
                      <td className="p-4">
                        <Badge variant={(BUDGET_STATUS[v.status] || BUDGET_STATUS.draft).variant}>
                          {(BUDGET_STATUS[v.status] || BUDGET_STATUS.draft).label}
                        </Badge>
                      </td>
                      <td className="p-4 text-on-surface-variant">{v.approved_by || "—"}</td>
                      <td className="p-4 text-right text-label-sm text-on-surface-variant">Ver</td>
                    </tr>
                  ))}
                  {!loading && !error && versions.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">No hay presupuestos registrados</td></tr>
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
