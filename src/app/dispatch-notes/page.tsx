"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { PageLayout } from "@/components/PageLayout";
import { dispatchNotesApi, productsApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import { useRouter } from "next/navigation";
import type { DispatchNoteItem } from "@/lib/types";
import { formatDate, idFormat } from "@/lib/utils";
import { DISPATCH_STATUS } from "@/lib/constants";

const emptyForm = {
  dispatch_date: new Date().toISOString().split("T")[0],
  carrier_name: "",
  carrier_ruc: "",
  carrier_phone: "",
  license_plate: "",
  origin_address: "",
  destination_address: "",
  recipient_name: "",
  recipient_ruc: "",
  reason_for_transfer: "",
};

export default function DispatchNotesPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => dispatchNotesApi.list(), []);
  const { data: productsData } = useData(() => productsApi.list({ include_stock: true }), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [items, setItems] = useState<{ product_id: number; quantity: number }[]>([{ product_id: 0, quantity: 1 }]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const notes = data?.data || [];
  const products = productsData?.data?.products || [];

  const handleCreate = async () => {
    const validItems = items.filter((i) => i.product_id > 0 && i.quantity > 0);
    if (validItems.length === 0) {
      setMessage({ type: "error", text: "Debe agregar al menos un producto" });
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      await dispatchNotesApi.create({
        ...form,
        items: validItems,
      });
      setMessage({ type: "success", text: "Guía de remisión creada exitosamente" });
      setForm(emptyForm);
      setItems([{ product_id: 0, quantity: 1 }]);
      refetch();
      setTimeout(() => { setModalOpen(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear la guía de remisión" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar guías de remisión..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Guías de Remisión</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Gestiona guías de remisión para transporte de mercadería</p>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => setModalOpen(true)}>
              <span className="material-symbols-outlined text-body-md">add</span>
              Nueva Guía de Remisión
            </Button>
          </div>

          <Modal open={modalOpen} onClose={() => { setModalOpen(false); setMessage(null); }} title="Nueva Guía de Remisión">
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-label-caps text-on-surface-variant block mb-1">Fecha de Despacho</label>
                <input
                  type="date"
                  required
                  value={form.dispatch_date}
                  onChange={(e) => setForm({ ...form, dispatch_date: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-label-caps text-on-surface-variant block mb-1">Transportista</label>
                  <input
                    type="text"
                    required
                    value={form.carrier_name}
                    onChange={(e) => setForm({ ...form, carrier_name: e.target.value })}
                    className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                    placeholder="Nombre del transportista"
                  />
                </div>
                <div>
                  <label className="text-label-caps text-on-surface-variant block mb-1">RUC Transportista</label>
                  <input
                    type="text"
                    value={form.carrier_ruc}
                    onChange={(e) => setForm({ ...form, carrier_ruc: e.target.value })}
                    className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                    placeholder="1234567890001"
                  />
                </div>
                <div>
                  <label className="text-label-caps text-on-surface-variant block mb-1">Teléfono Transportista</label>
                  <input
                    type="text"
                    value={form.carrier_phone}
                    onChange={(e) => setForm({ ...form, carrier_phone: e.target.value })}
                    className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                    placeholder="0999999999"
                  />
                </div>
                <div>
                  <label className="text-label-caps text-on-surface-variant block mb-1">Placa / Patente</label>
                  <input
                    type="text"
                    required
                    value={form.license_plate}
                    onChange={(e) => setForm({ ...form, license_plate: e.target.value })}
                    className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                    placeholder="ABC-1234"
                  />
                </div>
              </div>

              <div>
                <label className="text-label-caps text-on-surface-variant block mb-1">Dirección de Origen</label>
                <textarea
                  required
                  value={form.origin_address}
                  onChange={(e) => setForm({ ...form, origin_address: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors min-h-[60px]"
                  placeholder="Dirección de origen"
                />
              </div>

              <div>
                <label className="text-label-caps text-on-surface-variant block mb-1">Dirección de Destino</label>
                <textarea
                  required
                  value={form.destination_address}
                  onChange={(e) => setForm({ ...form, destination_address: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors min-h-[60px]"
                  placeholder="Dirección de destino"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-label-caps text-on-surface-variant block mb-1">Destinatario</label>
                  <input
                    type="text"
                    required
                    value={form.recipient_name}
                    onChange={(e) => setForm({ ...form, recipient_name: e.target.value })}
                    className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                    placeholder="Nombre del destinatario"
                  />
                </div>
                <div>
                  <label className="text-label-caps text-on-surface-variant block mb-1">RUC Destinatario</label>
                  <input
                    type="text"
                    value={form.recipient_ruc}
                    onChange={(e) => setForm({ ...form, recipient_ruc: e.target.value })}
                    className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                    placeholder="1234567890001"
                  />
                </div>
              </div>

              <div>
                <label className="text-label-caps text-on-surface-variant block mb-1">Motivo de Traslado</label>
                <textarea
                  required
                  value={form.reason_for_transfer}
                  onChange={(e) => setForm({ ...form, reason_for_transfer: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors min-h-[60px]"
                  placeholder="Motivo del traslado"
                />
              </div>

              <div>
                <label className="text-label-caps text-on-surface-variant block mb-2">Productos</label>
                {items.map((item, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <select
                      required
                      value={item.product_id}
                      onChange={(e) => {
                        const next = [...items];
                        next[i] = { ...next[i], product_id: Number(e.target.value) };
                        setItems(next);
                      }}
                      className="flex-1 px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                    >
                      <option value="">Seleccionar producto</option>
                      {products.map((p: any) => (
                        <option key={p.id} value={p.id}>
                          {p.name} {p.code ? `(${p.code})` : ""}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      required
                      min={1}
                      value={item.quantity}
                      onChange={(e) => {
                        const next = [...items];
                        next[i] = { ...next[i], quantity: Math.max(1, parseInt(e.target.value) || 1) };
                        setItems(next);
                      }}
                      className="w-24 px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                      placeholder="Cant."
                    />
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((_, j) => j !== i))}
                        className="text-error-red hover:text-error transition-colors p-2"
                      >
                        <span className="material-symbols-outlined">remove_circle</span>
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  className="text-label-sm text-primary hover:text-primary-container transition-colors mt-1 flex items-center gap-1"
                  onClick={() => setItems((prev) => [...prev, { product_id: 0, quantity: 1 }])}
                >
                  <span className="material-symbols-outlined text-body-md">add</span>
                  Agregar producto
                </button>
              </div>

              {message && (
                <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <Button variant="secondary" size="sm" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
                <Button variant="primary" size="sm" type="button" onClick={handleCreate} disabled={submitting}>
                  {submitting ? "Creando..." : "Crear Guía"}
                </Button>
              </div>
            </div>
          </Modal>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">#</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Fecha</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Transportista</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Placa</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Origen</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Destino</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={8} className="p-8 text-center text-on-surface-variant">Cargando guías de remisión...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={8} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {notes.map((n) => (
                    <tr
                      key={n.id}
                      className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer"
                      onClick={() => router.push(`/dispatch-notes/${n.id}`)}
                    >
                      <td className="p-4 text-primary-container font-medium">{idFormat("GUA", n.id)}</td>
                      <td className="p-4 text-on-surface-variant">{formatDate(n.dispatch_date)}</td>
                      <td className="p-4 text-on-surface font-medium">{n.carrier_name || "—"}</td>
                      <td className="p-4 text-on-surface-variant">{n.license_plate || "—"}</td>
                      <td className="p-4 text-on-surface-variant max-w-[160px] truncate">{n.origin_address || "—"}</td>
                      <td className="p-4 text-on-surface-variant max-w-[160px] truncate">{n.destination_address || "—"}</td>
                      <td className="p-4">
                        <Badge variant={(DISPATCH_STATUS[n.status] || DISPATCH_STATUS.draft).variant}>
                          {(DISPATCH_STATUS[n.status] || DISPATCH_STATUS.draft).label}
                        </Badge>
                      </td>
                      <td className="p-4 text-right text-label-sm text-on-surface-variant">Ver</td>
                    </tr>
                  ))}
                  {!loading && !error && notes.length === 0 && (
                    <tr><td colSpan={8} className="p-8 text-center text-on-surface-variant">No hay guías de remisión</td></tr>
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
