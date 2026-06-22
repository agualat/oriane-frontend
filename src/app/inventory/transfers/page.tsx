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
import { StatCard } from "@/components/ui/StatCard";
import { useRouter } from "next/navigation";
import { useData } from "@/hooks/useData";
import { inventoryApi } from "@/lib/services";

export default function TransfersPage() {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [transferForm, setTransferForm] = useState({ from_warehouse_id: 1, to_warehouse_id: 2, transfer_date: new Date().toISOString().split("T")[0] });
  const [transferItems, setTransferItems] = useState([{ product_id: 0, quantity_requested: 1 }]);
  const [page, setPage] = useState(1);

  const { data, loading, error, refetch } = useData(() => inventoryApi.transfers.list(), []);
  const transfers = data?.data || [];
  const inTransit = transfers.filter((t: any) => t.status === "sent").length;
  const drafts = transfers.filter((t: any) => t.status === "draft").length;
  const monthReceived = (() => {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    return transfers.filter((t: any) => {
      if (t.status !== "received") return false;
      const d = new Date(t.transfer_date);
      return d.getMonth() === month && d.getFullYear() === year;
    }).length;
  })();
  const volume = transfers.reduce((sum: number, t: any) => {
    if (!t.items) return sum;
    return sum + t.items.reduce((s: number, i: any) => s + (i.quantity_sent || i.quantity_requested || 0), 0);
  }, 0);

  const handleCreate = async () => {
    const validItems = transferItems.filter(i => i.product_id > 0 && i.quantity_requested > 0);
    if (validItems.length === 0) {
      setMessage({ type: "error", text: "Debe agregar al menos un producto con ID válido" });
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      await inventoryApi.transfers.create({
        from_warehouse_id: transferForm.from_warehouse_id,
        to_warehouse_id: transferForm.to_warehouse_id,
        transfer_date: transferForm.transfer_date,
        items: validItems,
      });
      setMessage({ type: "success", text: "Transferencia creada exitosamente" });
      setTransferForm({ from_warehouse_id: 1, to_warehouse_id: 2, transfer_date: new Date().toISOString().split("T")[0] });
      setTransferItems([{ product_id: 0, quantity_requested: 1 }]);
      refetch();
      setTimeout(() => { setModalOpen(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear transferencia" });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel(id: number) {
    if (!confirm("¿Está seguro de cancelar esta transferencia?")) return;
    try {
      await inventoryApi.transfers.cancel(id);
      refetch();
      alert("Transferencia cancelada");
    } catch {
      alert("Error al cancelar transferencia");
    }
  }

  return (
    <>
      <Sidebar />
      <Navbar showCreateNew searchPlaceholder="Buscar transferencias..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter">
          <div className="flex justify-between items-end mb-8">
            <div>
              <div className="flex items-center gap-2 text-label-caps text-on-surface-variant mb-2">
                <span>Inventario</span>
                <span className="material-symbols-outlined text-body-md">chevron_right</span>
                <span className="text-primary font-medium">Gestión de Transferencias</span>
              </div>
              <h1 className="text-headline-lg text-on-surface">Transferencias entre Bodegas</h1>
            </div>
            <Button variant="primary" size="md" onClick={() => setModalOpen(true)}>
              <span className="material-symbols-outlined mr-2">local_shipping</span>
              Nueva Transferencia
            </Button>
          </div>

          <div className="grid grid-cols-4 gap-4 mb-6">
            <StatCard label="En Tránsito" value={String(inTransit)}>
              <span className="text-label-caps text-secondary flex items-center gap-2">
                {inTransit > 0 && <span className="material-symbols-outlined text-body-md">arrow_upward</span>}
                {inTransit > 0 ? `${inTransit} transferencia(s) activa(s)` : "Sin movimientos"}
              </span>
            </StatCard>
            <StatCard label="Borradores" value={String(drafts)}>
              <span className="text-label-caps text-secondary">{drafts > 0 ? "Requieren acción" : "Sin pendientes"}</span>
            </StatCard>
            <StatCard label="Recibidas (Mes)" value={String(monthReceived)}>
              <span className="text-label-caps text-secondary">{monthReceived > 0 ? `${monthReceived} este mes` : "Sin recibos"}</span>
            </StatCard>
            <StatCard label="Volumen (Unidades)" value={volume >= 1000 ? `${(volume / 1000).toFixed(1)}k` : String(volume)}>
              <span className="text-label-caps text-secondary">Total transferido</span>
            </StatCard>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg shadow-sm overflow-hidden">
            <div className="p-4 border-b border-border-subtle flex justify-between items-center bg-surface-bright">
              <div className="flex gap-2">
                <button className="px-4 py-2 text-body-md font-medium bg-surface-gray border border-border-subtle rounded-lg text-on-surface flex items-center gap-2 hover:bg-surface-variant transition-colors">
                  <span className="material-symbols-outlined text-body-md">filter_list</span>
                  Filtrar
                </button>
                <select className="px-4 py-2 text-body-md font-medium bg-surface border border-border-subtle rounded-lg text-on-surface outline-none focus:border-primary">
                  <option>Todos los estados</option>
                  <option>Borrador</option>
                  <option>Enviado</option>
                  <option>Recibido</option>
                  <option>Cancelado</option>
                </select>
              </div>
              <button className="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-2 text-body-md font-medium">
                <span className="material-symbols-outlined text-body-md">download</span>
                Exportar
              </button>
            </div>
            {loading && (
              <div className="p-8 text-center text-on-surface-variant">Cargando transferencias...</div>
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
                        <th className="text-label-caps text-on-surface-variant px-4 py-3 font-semibold">ID Transferencia</th>
                        <th className="text-label-caps text-on-surface-variant px-4 py-3 font-semibold">Bodega Origen</th>
                        <th className="text-label-caps text-on-surface-variant px-4 py-3 font-semibold">Bodega Destino</th>
                        <th className="text-label-caps text-on-surface-variant px-4 py-3 font-semibold">Fecha Solicitud</th>
                        <th className="text-label-caps text-on-surface-variant px-4 py-3 font-semibold">Estado</th>
                        <th className="text-label-caps text-on-surface-variant px-4 py-3 font-semibold text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="text-table-data text-on-surface">
                      {transfers.map((t: any) => (
                        <tr key={t.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors h-row-height-dense cursor-pointer" onClick={() => router.push(`/inventory/transfers/${t.id}`)}>
                          <td className="px-4 py-2 font-medium">#{t.id}</td>
                          <td className="px-4 py-2">{t.from_warehouse_name || `Bodega #${t.from_warehouse_id}`}</td>
                          <td className="px-4 py-2">{t.to_warehouse_name || `Bodega #${t.to_warehouse_id}`}</td>
                          <td className="px-4 py-2 text-on-surface-variant">{t.transfer_date?.split("T")[0] || "—"}</td>
                          <td className="px-4 py-2">
                            <Badge variant={
                              t.status === "sent" ? "info" :
                              t.status === "draft" ? "neutral" :
                              t.status === "received" ? "success" :
                              t.status === "cancelled" ? "error" : "neutral"
                            }>
                              {t.status === "sent" ? "Enviado" :
                               t.status === "draft" ? "Borrador" :
                               t.status === "received" ? "Recibido" :
                               t.status === "cancelled" ? "Cancelado" : t.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-2 text-right" onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu
                              trigger={
                                <button className="text-on-surface-variant hover:text-primary transition-colors">
                                  <span className="material-symbols-outlined">more_vert</span>
                                </button>
                              }
                              items={[
                                { label: "Ver detalle", icon: "visibility", onClick: () => router.push(`/inventory/transfers/${t.id}`) },
                                { label: "Editar", icon: "edit", onClick: () => alert("Editar transferencia…") },
                                { label: "Cancelar", icon: "cancel", onClick: () => handleCancel(t.id), danger: true },
                              ]}
                            />
                          </td>
                        </tr>
                      ))}
                      {transfers.length === 0 && (
                        <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">No hay transferencias registradas</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="p-4 border-t border-border-subtle flex justify-between items-center bg-surface text-body-md text-on-surface-variant">
                  <span>Mostrando {transfers.length} transferencias</span>
                  <div className="flex items-center gap-2">
                    <button className="p-2 rounded-lg hover:bg-surface-gray text-outline transition-colors disabled:opacity-50" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>
                      <span className="material-symbols-outlined">chevron_left</span>
                    </button>
                    <span className="px-2 font-medium text-on-surface">{page}</span>
                    <button className="p-2 rounded-lg hover:bg-surface-gray text-on-surface transition-colors" onClick={() => setPage(p => p + 1)}>
                      <span className="material-symbols-outlined">chevron_right</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <Modal open={modalOpen} onClose={() => { setModalOpen(false); setMessage(null); }} title="Nueva Transferencia">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Bodega Origen</label>
              <Input placeholder="ID de bodega origen" value={String(transferForm.from_warehouse_id)} onChange={(e) => setTransferForm({ ...transferForm, from_warehouse_id: parseInt(e.target.value) || 1 })} />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Bodega Destino</label>
              <Input placeholder="ID de bodega destino" value={String(transferForm.to_warehouse_id)} onChange={(e) => setTransferForm({ ...transferForm, to_warehouse_id: parseInt(e.target.value) || 1 })} />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Fecha</label>
              <input
                type="date"
                  value={transferForm.transfer_date}
                  onChange={(e) => setTransferForm({ ...transferForm, transfer_date: e.target.value })}
                className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors text-on-surface"
              />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-2">Productos</label>
              {transferItems.map((item, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input
                    type="number"
                    placeholder="ID producto"
                    value={item.product_id || ""}
                    onChange={(e) => {
                      const next = [...transferItems];
                      next[i] = { ...next[i], product_id: parseInt(e.target.value) || 0 };
                      setTransferItems(next);
                    }}
                    className="flex-1 px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                  />
                  <input
                    type="number"
                    placeholder="Cantidad"
                    min={1}
                    value={item.quantity_requested}
                    onChange={(e) => {
                      const next = [...transferItems];
                      next[i] = { ...next[i], quantity_requested: Math.max(1, parseInt(e.target.value) || 1) };
                      setTransferItems(next);
                    }}
                    className="w-24 px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                  />
                  {transferItems.length > 1 && (
                    <button
                      className="text-error-red hover:text-error transition-colors p-2"
                      onClick={() => setTransferItems(prev => prev.filter((_, j) => j !== i))}
                    >
                      <span className="material-symbols-outlined">remove_circle</span>
                    </button>
                  )}
                </div>
              ))}
              <button
                className="text-label-sm text-primary hover:text-primary-container transition-colors mt-1 flex items-center gap-1"
                onClick={() => setTransferItems(prev => [...prev, { product_id: 0, quantity_requested: 1 }])}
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
              <Button variant="primary" type="button" onClick={handleCreate} disabled={submitting}>{submitting ? "Creando..." : "Crear Transferencia"}</Button>
            </div>
          </div>
        </Modal>
      </PageLayout>
    </>
  );
}
