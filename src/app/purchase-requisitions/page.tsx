"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { PageLayout } from "@/components/PageLayout";
import { purchaseRequisitionsApi, productsApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import { useRouter } from "next/navigation";
import { formatCurrency, formatDate, idFormat } from "@/lib/utils";
import type { PurchaseRequisition } from "@/lib/types";
import { REQUISITION_STATUS, PRIORITY_CONFIG } from "@/lib/constants";

interface ItemRow {
  product_id: string;
  description: string;
  quantity: string;
  estimated_unit_price: string;
}

export default function PurchaseRequisitionsPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => purchaseRequisitionsApi.list(), []);
  const { data: productsData } = useData(() => productsApi.list(), []);

  const requisitions = data?.data || [];
  const products = productsData?.data?.products || [];

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [form, setForm] = useState({
    requested_by: "",
    department: "",
    required_date: "",
    priority: "medium",
    notes: "",
  });
  const [items, setItems] = useState<ItemRow[]>([
    { product_id: "", description: "", quantity: "1", estimated_unit_price: "0" },
  ]);

  const addItemRow = () => {
    setItems([...items, { product_id: "", description: "", quantity: "1", estimated_unit_price: "0" }]);
  };

  const removeItemRow = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof ItemRow, value: string) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  const totalEstimated = (req: PurchaseRequisition) => {
    const reqItems = req.items || [];
    if (reqItems.length === 0) return 0;
    return reqItems.reduce((sum: number, item: any) => sum + (item.estimated_total ?? item.quantity * item.estimated_unit_price), 0);
  };

  const handleCreate = async () => {
    setSubmitting(true);
    setMessage(null);
    try {
      await purchaseRequisitionsApi.create({
        ...form,
        required_date: form.required_date || undefined,
        items: items.map((item) => ({
          product_id: item.product_id ? Number(item.product_id) : undefined,
          description: item.description,
          quantity: Number(item.quantity),
          estimated_unit_price: Number(item.estimated_unit_price),
        })),
      });
      setMessage({ type: "success", text: "Requisición creada exitosamente" });
      setForm({ requested_by: "", department: "", required_date: "", priority: "medium", notes: "" });
      setItems([{ product_id: "", description: "", quantity: "1", estimated_unit_price: "0" }]);
      refetch();
      setTimeout(() => { setModalOpen(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear la requisición" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar requisiciones..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Requisiciones de Compra</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Solicitudes internas de compra</p>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => setModalOpen(true)}>
              <span className="material-symbols-outlined text-body-md">add</span>
              Nueva Requisición
            </Button>
          </div>

          <Modal open={modalOpen} onClose={() => { setModalOpen(false); setMessage(null); }} title="Nueva Requisición de Compra">
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="text-label-sm text-on-surface-variant block mb-1">Solicitante</label>
                  <input
                    required
                    value={form.requested_by}
                    onChange={(e) => setForm({ ...form, requested_by: e.target.value })}
                    className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                    placeholder="Nombre del solicitante"
                  />
                </div>
                <div>
                  <label className="text-label-sm text-on-surface-variant block mb-1">Departamento</label>
                  <input
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                    placeholder="Ej: Producción, Logística"
                  />
                </div>
                <div>
                  <label className="text-label-sm text-on-surface-variant block mb-1">Fecha requerida</label>
                  <input
                    type="date"
                    value={form.required_date}
                    onChange={(e) => setForm({ ...form, required_date: e.target.value })}
                    className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="text-label-sm text-on-surface-variant block mb-1">Prioridad</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                  >
                    <option value="low">Baja</option>
                    <option value="medium">Media</option>
                    <option value="high">Alta</option>
                    <option value="urgent">Urgente</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Notas</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors min-h-[60px]"
                  placeholder="Notas o comentarios adicionales"
                />
              </div>

              <div className="border-t border-border-subtle pt-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-label-caps text-on-surface">Items</span>
                  <Button variant="ghost" size="sm" type="button" className="gap-1" onClick={addItemRow}>
                    <span className="material-symbols-outlined text-body-md">add</span>
                    Agregar Item
                  </Button>
                </div>
                <div className="flex flex-col gap-3">
                  {items.map((item, idx) => (
                    <div key={idx} className="flex flex-wrap items-end gap-2 p-3 bg-surface-gray rounded-lg">
                      <div className="flex-1 min-w-[140px]">
                        <label className="text-label-sm text-on-surface-variant block mb-1">Producto</label>
                        <select
                          value={item.product_id}
                          onChange={(e) => updateItem(idx, "product_id", e.target.value)}
                          className="w-full px-3 py-1.5 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors text-table-data"
                        >
                          <option value="">Seleccionar</option>
                          {products.map((p: any) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="flex-1 min-w-[100px]">
                        <label className="text-label-sm text-on-surface-variant block mb-1">Descripción</label>
                        <input
                          value={item.description}
                          onChange={(e) => updateItem(idx, "description", e.target.value)}
                          className="w-full px-3 py-1.5 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors text-table-data"
                          placeholder="Descripción"
                        />
                      </div>
                      <div className="w-20">
                        <label className="text-label-sm text-on-surface-variant block mb-1">Cant.</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateItem(idx, "quantity", e.target.value)}
                          className="w-full px-3 py-1.5 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors text-table-data"
                        />
                      </div>
                      <div className="w-28">
                        <label className="text-label-sm text-on-surface-variant block mb-1">P. Est.</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.estimated_unit_price}
                          onChange={(e) => updateItem(idx, "estimated_unit_price", e.target.value)}
                          className="w-full px-3 py-1.5 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors text-table-data"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItemRow(idx)}
                        className="p-1.5 text-on-surface-variant hover:text-error-red transition-colors mb-0.5"
                        disabled={items.length <= 1}
                      >
                        <span className="material-symbols-outlined text-body-md">remove_circle</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {message && (
                <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="secondary" size="sm" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
                <Button variant="primary" size="sm" type="button" onClick={handleCreate} disabled={submitting}>{submitting ? "Creando..." : "Crear Requisición"}</Button>
              </div>
            </div>
          </Modal>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">#</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Solicitante</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Departamento</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Fecha</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Prioridad</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Total Est.</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={8} className="p-8 text-center text-on-surface-variant">Cargando requisiciones...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={8} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {requisitions.map((n: PurchaseRequisition) => {
                    const status = REQUISITION_STATUS[n.status] || REQUISITION_STATUS.draft;
                    const priority = PRIORITY_CONFIG[n.priority] || PRIORITY_CONFIG.low;
                    return (
                      <tr key={n.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => router.push(`/purchase-requisitions/${n.id}`)}>
                        <td className="p-4 text-primary-container font-medium">{idFormat("REQ", n.id)}</td>
                        <td className="p-4 text-on-surface font-medium">{n.requested_by}</td>
                        <td className="p-4 text-on-surface-variant">{n.department || "—"}</td>
                        <td className="p-4 text-on-surface-variant">{formatDate(n.requisition_date)}</td>
                        <td className="p-4"><Badge variant={priority.variant}>{priority.label}</Badge></td>
                        <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(totalEstimated(n))}</td>
                        <td className="p-4"><Badge variant={status.variant}>{status.label}</Badge></td>
                        <td className="p-4 text-right text-label-sm text-on-surface-variant">Ver</td>
                      </tr>
                    );
                  })}
                  {!loading && !error && requisitions.length === 0 && (
                    <tr><td colSpan={8} className="p-8 text-center text-on-surface-variant">No hay requisiciones de compra</td></tr>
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
