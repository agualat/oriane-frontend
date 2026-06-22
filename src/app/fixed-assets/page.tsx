"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { PageLayout } from "@/components/PageLayout";
import { fixedAssetsApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import { useRouter } from "next/navigation";
import { formatCurrency, formatDate, idFormat } from "@/lib/utils";
import { ASSET_STATUS, CATEGORY_LABELS, CATEGORY_COLORS } from "@/lib/constants";

const defaultForm = {
  code: "",
  name: "",
  category: "equipment" as string,
  purchase_date: "",
  purchase_cost: "",
  useful_life_months: "",
  depreciation_method: "straight-line",
  salvage_value: "",
  location: "",
  assigned_to: "",
  notes: "",
};

export default function FixedAssetsPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => fixedAssetsApi.list(), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const assets = data?.data || [];

  const handleCreate = async () => {
    setSubmitting(true);
    setMessage(null);
    try {
      await fixedAssetsApi.create({
        code: form.code,
        name: form.name,
        category: form.category,
        purchase_date: form.purchase_date,
        purchase_cost: Number(form.purchase_cost),
        useful_life_months: Number(form.useful_life_months),
        depreciation_method: form.depreciation_method,
        salvage_value: Number(form.salvage_value),
        location: form.location || undefined,
        assigned_to: form.assigned_to || undefined,
        notes: form.notes || undefined,
      });
      setMessage({ type: "success", text: "Activo fijo creado exitosamente" });
      setForm(defaultForm);
      refetch();
      setTimeout(() => { setModalOpen(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear el activo fijo" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar activos fijos..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Activos Fijos</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Gestión de activos fijos y depreciaciones</p>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => setModalOpen(true)}>
              <span className="material-symbols-outlined text-body-md">add</span>
              Nuevo Activo Fijo
            </Button>
          </div>

          <Modal open={modalOpen} onClose={() => { setModalOpen(false); setMessage(null); }} title="Nuevo Activo Fijo">
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-label-sm text-on-surface-variant block mb-1">Código</label>
                  <Input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="Ej: AF-001" />
                </div>
                <div>
                  <label className="text-label-sm text-on-surface-variant block mb-1">Nombre</label>
                  <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre del activo" />
                </div>
              </div>
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Categoría</label>
                <select
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                >
                  <option value="equipment">Equipo</option>
                  <option value="vehicle">Vehículo</option>
                  <option value="furniture">Mueble</option>
                  <option value="computer">Computadora</option>
                  <option value="building">Edificio</option>
                  <option value="other">Otro</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-label-sm text-on-surface-variant block mb-1">Fecha de Compra</label>
                  <Input required type="date" value={form.purchase_date} onChange={(e) => setForm({ ...form, purchase_date: e.target.value })} />
                </div>
                <div>
                  <label className="text-label-sm text-on-surface-variant block mb-1">Costo de Compra</label>
                  <Input required type="number" step="0.01" min="0" value={form.purchase_cost} onChange={(e) => setForm({ ...form, purchase_cost: e.target.value })} placeholder="0.00" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-label-sm text-on-surface-variant block mb-1">Vida Útil (meses)</label>
                  <Input required type="number" min="1" value={form.useful_life_months} onChange={(e) => setForm({ ...form, useful_life_months: e.target.value })} placeholder="Ej: 60" />
                </div>
                <div>
                  <label className="text-label-sm text-on-surface-variant block mb-1">Valor Residual</label>
                  <Input required type="number" step="0.01" min="0" value={form.salvage_value} onChange={(e) => setForm({ ...form, salvage_value: e.target.value })} placeholder="0.00" />
                </div>
              </div>
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Método de Depreciación</label>
                <select
                  required
                  value={form.depreciation_method}
                  onChange={(e) => setForm({ ...form, depreciation_method: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                >
                  <option value="straight-line">Línea Recta</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-label-sm text-on-surface-variant block mb-1">Ubicación</label>
                  <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Oficina, bodega, etc." />
                </div>
                <div>
                  <label className="text-label-sm text-on-surface-variant block mb-1">Asignado a</label>
                  <Input value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })} placeholder="Nombre del responsable" />
                </div>
              </div>
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Notas</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors min-h-[80px]"
                  placeholder="Notas adicionales..."
                />
              </div>
              {message && (
                <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="secondary" size="sm" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
                <Button variant="primary" size="sm" type="button" onClick={handleCreate} disabled={submitting}>{submitting ? "Creando..." : "Crear Activo"}</Button>
              </div>
            </div>
          </Modal>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">Código</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Nombre</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Categoría</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Fecha Compra</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Costo</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Valor Actual</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={8} className="p-8 text-center text-on-surface-variant">Cargando activos fijos...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={8} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {assets.map((n) => (
                    <tr key={n.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => router.push(`/fixed-assets/${n.id}`)}>
                      <td className="p-4 text-primary-container font-medium">{n.code}</td>
                      <td className="p-4 text-on-surface font-medium">{n.name}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-medium ${CATEGORY_COLORS[n.category] || "bg-gray-100 text-gray-700"}`}>
                          {CATEGORY_LABELS[n.category] || n.category}
                        </span>
                      </td>
                      <td className="p-4 text-on-surface-variant">{formatDate(n.purchase_date)}</td>
                      <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(n.purchase_cost)}</td>
                      <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(n.current_value)}</td>
                      <td className="p-4"><Badge variant={(ASSET_STATUS[n.status] || ASSET_STATUS.active).variant}>{(ASSET_STATUS[n.status] || ASSET_STATUS.active).label}</Badge></td>
                      <td className="p-4 text-right text-label-sm text-on-surface-variant">Ver</td>
                    </tr>
                  ))}
                  {!loading && !error && assets.length === 0 && (
                    <tr><td colSpan={8} className="p-8 text-center text-on-surface-variant">No hay activos fijos registrados</td></tr>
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
