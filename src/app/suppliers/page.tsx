"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { PageLayout } from "@/components/PageLayout";
import { suppliersApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import Link from "next/link";
import { useRouter } from "next/navigation";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function SuppliersPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => suppliersApi.list(), []);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", ruc: "", address: "", phone: "", email: "" });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleCreate = async () => {
    if (!form.name) return;
    setSubmitting(true);
    setMessage(null);
    try {
      await suppliersApi.create({
        name: form.name,
        ruc: form.ruc || undefined,
        address: form.address || undefined,
        phone: form.phone || undefined,
        email: form.email || undefined,
      });
      setMessage({ type: "success", text: "Proveedor creado exitosamente" });
      setForm({ name: "", ruc: "", address: "", phone: "", email: "" });
      refetch();
      setTimeout(() => { setModalOpen(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear el proveedor" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar proveedores..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Proveedores</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Gestión de proveedores y cuentas por pagar</p>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => setModalOpen(true)}>
              <span className="material-symbols-outlined text-body-md">add</span>
              Nuevo Proveedor
            </Button>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">#</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Proveedor</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">RUC</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Contacto</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Total Compras</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Acciones</th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">Cargando proveedores...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={6} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {data?.suppliers?.map((s) => (
                    <tr key={s.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => router.push(`/suppliers/${s.id}`)}>
                      <td className="p-4">
                        <span className="text-primary-container font-medium">
                          {s.id}
                        </span>
                      </td>
                      <td className="p-4 text-on-surface font-medium">{s.name}</td>
                      <td className="p-4 text-on-surface-variant font-mono">{s.ruc || "—"}</td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="text-on-surface">{s.email || "—"}</span>
                          <span className="text-label-sm text-on-surface-variant">{s.phone || ""}</span>
                        </div>
                      </td>
                      <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(0)}</td>
                      <td className="p-4">
                        <span className="text-primary-container hover:underline text-label-sm">Ver detalle</span>
                      </td>
                    </tr>
                  ))}
                  {data && !data.suppliers?.length && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">No hay proveedores registrados</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <Modal open={modalOpen} onClose={() => { setModalOpen(false); setMessage(null); }} title="Nuevo Proveedor">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Nombre</label>
              <Input placeholder="Nombre del proveedor" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">RUC</label>
              <Input placeholder="RUC del proveedor" value={form.ruc} onChange={(e) => setForm({ ...form, ruc: e.target.value })} />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Dirección</label>
              <Input placeholder="Dirección" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Teléfono</label>
              <Input placeholder="Teléfono" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Email</label>
              <Input placeholder="correo@ejemplo.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            {message && (
              <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" size="sm" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
              <Button variant="primary" size="sm" type="button" onClick={handleCreate} disabled={submitting}>{submitting ? "Creando..." : "Crear Proveedor"}</Button>
            </div>
          </div>
        </Modal>
      </PageLayout>
    </>
  );
}
