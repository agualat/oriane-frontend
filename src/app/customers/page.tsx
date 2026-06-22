"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { PageLayout } from "@/components/PageLayout";
import { customersApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import Link from "next/link";
import { useRouter } from "next/navigation";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function CustomersPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => customersApi.list(), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", ruc: "", email: "", phone: "", credit_limit: "" });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleCreate = async () => {
    setSubmitting(true);
    setMessage(null);
    try {
      await customersApi.create({
        name: form.name,
        ruc: form.ruc || undefined,
        email: form.email || undefined,
        phone: form.phone || undefined,
        credit_limit: form.credit_limit ? Number(form.credit_limit) : undefined,
      });
      setMessage({ type: "success", text: "Cliente creado exitosamente" });
      setForm({ name: "", ruc: "", email: "", phone: "", credit_limit: "" });
      refetch();
      setTimeout(() => { setModalOpen(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear el cliente" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar clientes..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Clientes</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Gestión de clientes y límites de crédito</p>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => setModalOpen(true)}>
              <span className="material-symbols-outlined text-body-md">add</span>
              Nuevo Cliente
            </Button>
          </div>

          <Modal open={modalOpen} onClose={() => { setModalOpen(false); setMessage(null); }} title="Nuevo Cliente">
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-label-caps text-on-surface-variant block mb-1">Nombre</label>
                <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Razón social" />
              </div>
              <div>
                <label className="text-label-caps text-on-surface-variant block mb-1">RUC</label>
                <Input value={form.ruc} onChange={(e) => setForm({ ...form, ruc: e.target.value })} placeholder="1234567890001" />
              </div>
              <div>
                <label className="text-label-caps text-on-surface-variant block mb-1">Email</label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="cliente@ejemplo.com" />
              </div>
              <div>
                <label className="text-label-caps text-on-surface-variant block mb-1">Teléfono</label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+593 99 999 9999" />
              </div>
              <div>
                <label className="text-label-caps text-on-surface-variant block mb-1">Límite de Crédito</label>
                <Input type="number" min="0" value={form.credit_limit} onChange={(e) => setForm({ ...form, credit_limit: e.target.value })} placeholder="0.00" />
              </div>
              {message && (
                <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="secondary" size="sm" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
                <Button variant="primary" size="sm" type="button" onClick={handleCreate} disabled={submitting}>{submitting ? "Creando..." : "Crear Cliente"}</Button>
              </div>
            </div>
          </Modal>

          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">#</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Cliente</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">RUC</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Contacto</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Límite Crédito</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Crédito Usado</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Acciones</th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={7} className="p-8 text-center text-on-surface-variant">Cargando clientes...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={7} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {data?.customers?.map((c) => (
                    <tr key={c.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => router.push(`/customers/${c.id}`)}>
                      <td className="p-4 text-primary-container font-medium">{c.id}</td>
                      <td className="p-4 text-on-surface font-medium">{c.name}</td>
                      <td className="p-4 text-on-surface-variant font-mono">{c.ruc || "—"}</td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="text-on-surface">{c.email || "—"}</span>
                          <span className="text-label-sm text-on-surface-variant">{c.phone || ""}</span>
                        </div>
                      </td>
                      <td className="p-4 text-right text-on-surface">{formatCurrency(c.credit_limit)}</td>
                      <td className="p-4 text-right text-on-surface">{formatCurrency(c.current_debt)}</td>
                      <td className="p-4 text-label-sm text-on-surface-variant">Ver detalle</td>
                    </tr>
                  ))}
                  {data && !data.customers?.length && (
                    <tr><td colSpan={7} className="p-8 text-center text-on-surface-variant">No hay clientes registrados</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </PageLayout>
    </>
  );
}
