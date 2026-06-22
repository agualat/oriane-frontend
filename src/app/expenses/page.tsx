"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { PageLayout } from "@/components/PageLayout";
import { Modal } from "@/components/ui/Modal";
import { StatCard } from "@/components/ui/StatCard";
import { expensesApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import Link from "next/link";

const statusBadge: Record<string, { label: string; variant: "neutral" | "warning" | "success" | "error" }> = {
  draft: { label: "Borrador", variant: "neutral" },
  pending: { label: "Pendiente", variant: "neutral" },
  approved: { label: "Aprobado", variant: "warning" },
  reimbursed: { label: "Reembolsado", variant: "success" },
  rejected: { label: "Rechazado", variant: "error" },
};

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function ExpensesPage() {
  const { data, loading, error, refetch } = useData(() => expensesApi.list(), []);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", amount: "" });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleCreate = async () => {
    setSubmitting(true);
    setMessage(null);
    try {
      await expensesApi.create({
        title: form.title || "Nuevo Gasto",
        description: form.description,
        items: [{ category: "general", date: new Date().toISOString().split("T")[0], description: form.title, amount: parseFloat(form.amount) || 0 }],
      });
      setMessage({ type: "success", text: "Gasto creado exitosamente" });
      setForm({ title: "", description: "", amount: "" });
      refetch();
      setTimeout(() => { setShowModal(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear gasto" });
    } finally {
      setSubmitting(false);
    }
  }

  const expenses = data?.data || [];
  const totalAmount = expenses.reduce((s, e) => s + e.total_amount, 0);

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar gastos..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Gastos</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Gestiona y da seguimiento a los gastos</p>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => setShowModal(true)}>
              <span className="material-symbols-outlined text-body-md">add</span>
              Nuevo Gasto
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <StatCard label="Pendientes" value={expenses.filter((e) => e.status === "pending" || e.status === "draft").length} />
            <StatCard label="Aprobados" value={expenses.filter((e) => e.status === "approved").length} circleColor="bg-primary-container/30" textColor="text-primary-container" />
            <StatCard label="Reembolsados" value={expenses.filter((e) => e.status === "reimbursed" || e.status === "paid").length} circleColor="bg-success-green/15" textColor="text-success-green" />
            <StatCard label="Total ($)" value={formatCurrency(totalAmount)} circleColor="bg-secondary-container" />
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">#</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Título</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Monto</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Fecha</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Solicitante</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={7} className="p-8 text-center text-on-surface-variant">Cargando gastos...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={7} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {expenses.map((e) => (
                    <tr key={e.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors">
                      <td className="p-4">
                        <Link href={`/expenses/${e.id}`} className="text-primary-container font-medium hover:underline">
                          EXP-{String(e.id).padStart(6, "0")}
                        </Link>
                      </td>
                      <td className="p-4 text-on-surface font-medium">{e.title}</td>
                      <td className="p-4 text-on-surface font-medium">{formatCurrency(e.total_amount)}</td>
                      <td className="p-4 text-on-surface-variant">{e.created_at?.split("T")[0] || "—"}</td>
                      <td className="p-4 text-on-surface-variant">{e.employee_name || e.created_by || "—"}</td>
                      <td className="p-4">
                        <Badge variant={(statusBadge[e.status] || statusBadge.pending).variant}>
                          {(statusBadge[e.status] || statusBadge.pending).label}
                        </Badge>
                      </td>
                      <td className="p-4 text-right">
                        <Link href={`/expenses/${e.id}`} className="text-primary-container hover:underline text-label-sm">Ver</Link>
                      </td>
                    </tr>
                  ))}
                  {!loading && !error && expenses.length === 0 && (
                    <tr><td colSpan={7} className="p-8 text-center text-on-surface-variant">No hay gastos registrados</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </PageLayout>

      <Modal open={showModal} onClose={() => { setShowModal(false); setMessage(null); }} title="Nuevo Gasto">
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Título</label>
            <Input
              placeholder="Nombre del gasto"
              value={form.title}
              onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Descripción</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
              className="w-full px-4 py-2 bg-surface-gray border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors resize-none"
              rows={3}
              placeholder="Descripción del gasto"
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Monto (USD)</label>
            <Input
              type="number"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => setForm(p => ({ ...p, amount: e.target.value }))}
            />
          </div>
          {message && (
            <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
          )}
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="secondary" size="sm" onClick={() => { setShowModal(false); setMessage(null); }}>Cancelar</Button>
            <Button variant="primary" size="sm" type="button" onClick={handleCreate} disabled={submitting}>{submitting ? "Creando..." : "Crear Gasto"}</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
