"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { PageLayout } from "@/components/PageLayout";
import { useRouter } from "next/navigation";
import { useData } from "@/hooks/useData";
import { inventoryApi } from "@/lib/services";

export default function AdjustmentsPage() {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [adjustForm, setAdjustForm] = useState({ reason: "", adjustment_type: "", warehouse_id: 1 });
  const [adjustItems, setAdjustItems] = useState([{ product_id: 0, physical_quantity: 0, current_quantity: 0 }]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");

  const { data, loading, error, refetch } = useData(() => inventoryApi.adjustments.list(), []);
  const adjustments = data?.data || [];

  const handleCreate = async () => {
    const validItems = adjustItems.filter(i => i.product_id > 0 && i.physical_quantity >= 0);
    if (!adjustForm.adjustment_type) {
      setMessage({ type: "error", text: "Debe seleccionar un tipo de ajuste" });
      return;
    }
    if (validItems.length === 0) {
      setMessage({ type: "error", text: "Debe agregar al menos un producto" });
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      await inventoryApi.adjustments.create({
        warehouse_id: adjustForm.warehouse_id,
        adjustment_type: adjustForm.adjustment_type,
        reason: adjustForm.reason || adjustForm.adjustment_type,
        items: validItems,
      });
      setMessage({ type: "success", text: "Ajuste creado exitosamente" });
      setAdjustForm({ reason: "", adjustment_type: "", warehouse_id: 1 });
      setAdjustItems([{ product_id: 0, physical_quantity: 0, current_quantity: 0 }]);
      refetch();
      setTimeout(() => { setModalOpen(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear ajuste" });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleApprove(id: number) {
    try {
      await inventoryApi.adjustments.approve(id);
      refetch();
      alert("Ajuste aprobado");
    } catch {
      alert("Error al aprobar ajuste");
    }
  }

  async function handleCancel(id: number) {
    if (!confirm("¿Está seguro de cancelar este ajuste?")) return;
    try {
      await inventoryApi.adjustments.cancel(id);
      refetch();
      alert("Ajuste cancelado");
    } catch {
      alert("Error al cancelar ajuste");
    }
  }

  return (
    <>
      <Sidebar />
      <Navbar showCreateNew searchPlaceholder="Search..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface mb-2">Ajustes de Inventario</h2>
              <p className="text-body-md text-on-surface-variant">
                Gestione y revise las correcciones, mermas y daños registrados.
              </p>
            </div>
            <Button variant="primary" size="md" onClick={() => setModalOpen(true)}>
              <span className="material-symbols-outlined mr-2">add_circle</span>
              Crear Ajuste
            </Button>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-4 mb-6 flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-label-sm text-on-surface-variant mb-2 uppercase tracking-wider">Búsqueda</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">search</span>
                <input
                  className="w-full pl-9 pr-3 py-2 bg-surface border border-border-subtle rounded-lg text-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                  placeholder="ID, Motivo o Usuario..."
                  type="text"
                />
              </div>
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-2 uppercase tracking-wider">Fecha Desde</label>
              <input
                className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors text-on-surface"
                type="date"
              />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-2 uppercase tracking-wider">Fecha Hasta</label>
              <input
                className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors text-on-surface"
                type="date"
              />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-2 uppercase tracking-wider">Estado</label>
              <select className="w-full px-4 py-2 pr-8 bg-surface border border-border-subtle rounded-lg text-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors text-on-surface appearance-none">
                <option>Todos</option>
                <option>Pendiente</option>
                <option>Aprobado</option>
              </select>
            </div>
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              <span className="material-symbols-outlined mr-2">filter_list</span>
              Filtrar
            </Button>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            {loading && (
              <div className="p-8 text-center text-on-surface-variant">Cargando ajustes...</div>
            )}
            {error && (
              <div className="p-8 text-center text-error">{error}</div>
            )}
            {!loading && !error && (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-gray border-b border-border-subtle">
                        <th className="px-4 py-3 text-label-caps text-on-surface-variant">ID Ajuste</th>
                        <th className="px-4 py-3 text-label-caps text-on-surface-variant">Fecha</th>
                        <th className="px-4 py-3 text-label-caps text-on-surface-variant">Motivo</th>
                        <th className="px-4 py-3 text-label-caps text-on-surface-variant">Estado</th>
                        <th className="px-4 py-3 text-label-caps text-on-surface-variant text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="text-table-data text-on-surface">
                      {adjustments.map((adj: any) => (
                        <tr key={adj.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors h-row-height-dense cursor-pointer" onClick={() => router.push(`/inventory/adjustments/${adj.id}`)}>
                          <td className="px-4 font-medium text-primary">#{adj.id}</td>
                          <td className="px-4 text-on-surface-variant">{adj.adjustment_date?.split("T")[0] || "—"}</td>
                          <td className="px-4">{adj.reason || adj.adjustment_type || "—"}</td>
                          <td className="px-4">
                            <Badge variant={adj.status === "approved" ? "success" : "neutral"}>
                              {adj.status === "approved" ? "Aprobado" : "Pendiente"}
                            </Badge>
                          </td>
                          <td className="px-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu
                              trigger={
                                <button className="text-on-surface-variant hover:text-primary transition-colors p-2">
                                  <span className="material-symbols-outlined">more_vert</span>
                                </button>
                              }
                              items={[
                                { label: "Ver detalle", icon: "visibility", onClick: () => router.push(`/inventory/adjustments/${adj.id}`) },
                                { label: "Editar", icon: "edit", onClick: () => alert("Editar ajuste…") },
                                { label: "Aprobar", icon: "check_circle", onClick: () => handleApprove(adj.id) },
                                { label: "Cancelar", icon: "delete", onClick: () => handleCancel(adj.id), danger: true },
                              ]}
                            />
                          </td>
                        </tr>
                      ))}
                      {adjustments.length === 0 && (
                        <tr><td colSpan={5} className="p-8 text-center text-on-surface-variant">No hay ajustes registrados</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-3 bg-surface border-t border-border-subtle flex items-center justify-between">
                  <span className="text-body-md text-on-surface-variant">Mostrando {adjustments.length} registros</span>
                  <div className="flex gap-2">
                    <button className="p-2 border border-border-subtle rounded-lg text-on-surface-variant hover:bg-surface-gray disabled:opacity-50" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>
                      <span className="material-symbols-outlined">chevron_left</span>
                    </button>
                    <button className="px-4 py-2 border border-primary bg-primary text-on-primary rounded-lg text-body-md">{page}</button>
                    <button className="p-2 border border-border-subtle rounded-lg text-on-surface-variant hover:bg-surface-gray" onClick={() => setPage(p => p + 1)}>
                      <span className="material-symbols-outlined">chevron_right</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <Modal open={modalOpen} onClose={() => { setModalOpen(false); setMessage(null); }} title="Crear Ajuste de Inventario">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Bodega</label>
              <input
                type="number"
                placeholder="ID de bodega"
                value={adjustForm.warehouse_id || ""}
                onChange={(e) => setAdjustForm({ ...adjustForm, warehouse_id: parseInt(e.target.value) || 1 })}
                className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-on-surface"
              />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Tipo de Ajuste</label>
              <select
                className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors text-on-surface"
                value={adjustForm.adjustment_type}
                onChange={(e) => setAdjustForm({ ...adjustForm, adjustment_type: e.target.value })}
              >
                <option value="">Seleccionar...</option>
                <option value="entry">Entrada</option>
                <option value="exit">Salida</option>
              </select>
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Motivo</label>
              <Input placeholder="Ej: Merma, Daño, Corrección" value={adjustForm.reason} onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })} />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-2">Productos</label>
              {adjustItems.map((item, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input
                    type="number"
                    placeholder="ID producto"
                    value={item.product_id || ""}
                    onChange={(e) => {
                      const next = [...adjustItems];
                      next[i] = { ...next[i], product_id: parseInt(e.target.value) || 0 };
                      setAdjustItems(next);
                    }}
                    className="flex-1 px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-on-surface"
                  />
                  <input
                    type="number"
                    placeholder="Cantidad"
                    min={0}
                    value={item.physical_quantity}
                    onChange={(e) => {
                      const next = [...adjustItems];
                      next[i] = { ...next[i], physical_quantity: Math.max(0, parseInt(e.target.value) || 0) };
                      setAdjustItems(next);
                    }}
                    className="w-24 px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-on-surface"
                  />
                  {adjustItems.length > 1 && (
                    <button
                      className="text-error-red hover:text-error transition-colors p-2"
                      onClick={() => setAdjustItems(prev => prev.filter((_, j) => j !== i))}
                    >
                      <span className="material-symbols-outlined">remove_circle</span>
                    </button>
                  )}
                </div>
              ))}
              <button
                className="text-label-sm text-primary hover:text-primary-container transition-colors mt-1 flex items-center gap-1"
                onClick={() => setAdjustItems(prev => [...prev, { product_id: 0, physical_quantity: 0, current_quantity: 0 }])}
              >
                <span className="material-symbols-outlined text-body-md">add</span>
                Agregar producto
              </button>
            </div>
            {message && (
              <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
              <Button variant="primary" type="button" onClick={handleCreate} disabled={submitting}>{submitting ? "Creando..." : "Crear Ajuste"}</Button>
            </div>
          </div>
        </Modal>
      </PageLayout>
    </>
  );
}
