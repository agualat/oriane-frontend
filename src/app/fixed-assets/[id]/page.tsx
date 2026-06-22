"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { PageLayout } from "@/components/PageLayout";
import { useData } from "@/hooks/useData";
import { fixedAssetsApi } from "@/lib/services";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ASSET_STATUS, CATEGORY_LABELS } from "@/lib/constants";
import { AssetDepreciation } from "@/lib/types";

const disposalTypeLabels: Record<string, string> = {
  sale: "Venta",
  scrapping: "Chatarra / Descarte",
  donation: "Donación",
  theft: "Robo / Pérdida",
  other: "Otro",
};

export default function FixedAssetDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const { data: response, loading, error, refetch } = useData(() => fixedAssetsApi.get(id), [id]);
  const asset = response?.data;

  const [showDepreciateModal, setShowDepreciateModal] = useState(false);
  const [depreciatePeriod, setDepreciatePeriod] = useState("");
  const [depreciating, setDepreciating] = useState(false);

  const [showDisposeModal, setShowDisposeModal] = useState(false);
  const [disposeForm, setDisposeForm] = useState({ disposal_type: "sale", sale_price: "", notes: "" });
  const [disposing, setDisposing] = useState(false);

  const [actionMsg, setActionMsg] = useState<{type:"success"|"error";text:string}|null>(null);

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar activos fijos..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-on-surface-variant">Cargando...</p>
          </div>
        </PageLayout>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar activos fijos..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-error-red">{error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  if (!asset) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar activos fijos..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-on-surface-variant">Activo fijo no encontrado</p>
          </div>
        </PageLayout>
      </>
    );
  }

  const handleDepreciate = async () => {
    if (!depreciatePeriod) return;
    setDepreciating(true);
    try {
      await fixedAssetsApi.runDepreciation(id, { period_date: depreciatePeriod });
      setShowDepreciateModal(false);
      setDepreciatePeriod("");
      refetch();
      setActionMsg({type:"success", text: "Depreciación registrada correctamente"});
      setTimeout(() => setActionMsg(null), 2000);
    } catch {
      setActionMsg({type:"error", text: "Error al registrar depreciación"});
    } finally {
      setDepreciating(false);
    }
  };

  const handleDispose = async () => {
    setDisposing(true);
    try {
      await fixedAssetsApi.dispose(id, {
        disposal_type: disposeForm.disposal_type,
        sale_price: disposeForm.sale_price ? Number(disposeForm.sale_price) : undefined,
        notes: disposeForm.notes || undefined,
      });
      setShowDisposeModal(false);
      setDisposeForm({ disposal_type: "sale", sale_price: "", notes: "" });
      refetch();
      setActionMsg({type:"success", text: "Activo dado de baja correctamente"});
      setTimeout(() => setActionMsg(null), 2000);
    } catch {
      setActionMsg({type:"error", text: "Error al dar de baja el activo"});
    } finally {
      setDisposing(false);
    }
  };

  const depreciations = asset.depreciations || [];
  const disposals = asset.disposals || [];
  const latestDisposal = disposals.length > 0 ? disposals[disposals.length - 1] : null;
  const isDisposed = asset.status === "disposed" || asset.status === "sold";

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar activos fijos..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/fixed-assets" className="hover:text-primary transition-colors">Activos Fijos</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">{asset.code}</span>
          </div>

          {/* Status Message */}
          {actionMsg && (
            <div className={`px-4 py-3 rounded-lg text-body-md ${actionMsg.type === "success" ? "bg-success-green/10 text-success-green" : "bg-error-red/10 text-error-red"}`}>
              {actionMsg.text}
            </div>
          )}

          {/* Header Card */}
          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-headline-lg text-on-surface">{asset.name}</h2>
                  <Badge variant={(ASSET_STATUS[asset.status] || ASSET_STATUS.active).variant}>
                    {(ASSET_STATUS[asset.status] || ASSET_STATUS.active).label}
                  </Badge>
                </div>
                <p className="text-body-md text-on-surface-variant">
                  Código: <span className="text-on-surface font-medium">{asset.code}</span>
                </p>
                <p className="text-body-md text-on-surface-variant">
                  Categoría: <span className="text-on-surface font-medium">{CATEGORY_LABELS[asset.category] || asset.category}</span>
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-label-sm text-on-surface-variant">Valor Actual</span>
                <span className="text-headline-lg text-on-surface">{formatCurrency(asset.current_value)}</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
              {asset.status === "active" && (
                <>
                  <Button variant="primary" size="sm" className="gap-2" onClick={() => { setDepreciatePeriod(""); setShowDepreciateModal(true); }}>
                    <span className="material-symbols-outlined text-body-md">trending_down</span>
                    Depreciar
                  </Button>
                  <Button variant="danger" size="sm" className="gap-2" onClick={() => { setDisposeForm({ disposal_type: "sale", sale_price: "", notes: "" }); setShowDisposeModal(true); }}>
                    <span className="material-symbols-outlined text-body-md">delete</span>
                    Dar de Baja
                  </Button>
                </>
              )}
              <Button variant="secondary" size="sm" className="gap-2" onClick={() => window.print()}>
                <span className="material-symbols-outlined text-body-md">print</span>
                Imprimir
              </Button>
            </div>
          </div>

          {/* Detail Grid */}
          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <h3 className="text-headline-md text-on-surface mb-4">Detalles del Activo</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              <div>
                <p className="text-label-sm text-on-surface-variant">Categoría</p>
                <p className="text-body-md text-on-surface font-medium">{CATEGORY_LABELS[asset.category] || asset.category}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Fecha de Compra</p>
                <p className="text-body-md text-on-surface font-medium">{formatDate(asset.purchase_date)}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Costo de Compra</p>
                <p className="text-body-md text-on-surface font-medium">{formatCurrency(asset.purchase_cost)}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Valor Actual</p>
                <p className="text-body-md text-on-surface font-medium">{formatCurrency(asset.current_value)}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Depreciación Acumulada</p>
                <p className="text-body-md text-on-surface font-medium">{formatCurrency(asset.accumulated_depreciation)}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Valor Residual</p>
                <p className="text-body-md text-on-surface font-medium">{formatCurrency(asset.salvage_value)}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Vida Útil</p>
                <p className="text-body-md text-on-surface font-medium">{asset.useful_life_months} meses</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Método de Depreciación</p>
                <p className="text-body-md text-on-surface font-medium capitalize">{asset.depreciation_method === "straight-line" ? "Línea Recta" : asset.depreciation_method}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Ubicación</p>
                <p className="text-body-md text-on-surface font-medium">{asset.location || "—"}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Asignado a</p>
                <p className="text-body-md text-on-surface font-medium">{asset.assigned_to || "—"}</p>
              </div>
            </div>
          </div>

          {/* Disposal Info (if disposed) */}
          {isDisposed && latestDisposal && (
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">Información de Baja</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                <div>
                  <p className="text-label-sm text-on-surface-variant">Fecha de Baja</p>
                  <p className="text-body-md text-on-surface font-medium">{formatDate(latestDisposal.disposal_date)}</p>
                </div>
                <div>
                  <p className="text-label-sm text-on-surface-variant">Tipo</p>
                  <p className="text-body-md text-on-surface font-medium">{disposalTypeLabels[latestDisposal.disposal_type] || latestDisposal.disposal_type}</p>
                </div>
                <div>
                  <p className="text-label-sm text-on-surface-variant">Precio de Venta</p>
                  <p className="text-body-md text-on-surface font-medium">{latestDisposal.sale_price ? formatCurrency(latestDisposal.sale_price) : "—"}</p>
                </div>
                <div>
                  <p className="text-label-sm text-on-surface-variant">Ganancia / Pérdida</p>
                  <p className={`text-body-md font-medium ${latestDisposal.gain_loss >= 0 ? "text-success-green" : "text-error-red"}`}>
                    {latestDisposal.gain_loss ? formatCurrency(latestDisposal.gain_loss) : "—"}
                  </p>
                </div>
                {latestDisposal.notes && (
                  <div className="col-span-full">
                    <p className="text-label-sm text-on-surface-variant">Notas</p>
                    <p className="text-body-md text-on-surface font-medium">{latestDisposal.notes}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Depreciation History */}
          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="p-4 border-b border-border-subtle bg-surface-gray">
              <h3 className="text-label-caps text-on-surface">Historial de Depreciaciones</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">Periodo</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Monto</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Saldo</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Fecha Registro</th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {depreciations.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-on-surface-variant">
                        {asset.status === "active"
                          ? "Sin depreciaciones registradas"
                          : "No se registraron depreciaciones"}
                      </td>
                    </tr>
                  ) : depreciations.map((dep: AssetDepreciation, i) => (
                    <tr key={dep.id || i} className="border-b border-border-subtle">
                      <td className="p-4 text-on-surface font-medium">{formatDate(dep.period_date)}</td>
                      <td className="p-4 text-right text-on-surface">{formatCurrency(dep.amount)}</td>
                      <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(dep.running_balance)}</td>
                      <td className="p-4 text-on-surface-variant">{formatDate(dep.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Depreciate Modal */}
        <Modal open={showDepreciateModal} onClose={() => setShowDepreciateModal(false)} title="Registrar Depreciación">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Periodo (mes y año)</label>
              <input
                required
                type="month"
                value={depreciatePeriod}
                onChange={(e) => setDepreciatePeriod(e.target.value)}
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
              />
              <p className="text-label-sm text-on-surface-variant mt-1">
                La depreciación se calculará automáticamente según el método del activo.
              </p>
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" onClick={() => setShowDepreciateModal(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={handleDepreciate} disabled={depreciating || !depreciatePeriod}>
                {depreciating ? "Procesando..." : "Depreciar"}
              </Button>
            </div>
          </div>
        </Modal>

        {/* Dispose Modal */}
        <Modal open={showDisposeModal} onClose={() => setShowDisposeModal(false)} title="Dar de Baja Activo">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Tipo de Baja</label>
              <select
                required
                value={disposeForm.disposal_type}
                onChange={(e) => setDisposeForm({ ...disposeForm, disposal_type: e.target.value })}
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
              >
                <option value="sale">Venta</option>
                <option value="scrapping">Chatarra / Descarte</option>
                <option value="donation">Donación</option>
                <option value="theft">Robo / Pérdida</option>
                <option value="other">Otro</option>
              </select>
            </div>
            {disposeForm.disposal_type === "sale" && (
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Precio de Venta</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={disposeForm.sale_price}
                  onChange={(e) => setDisposeForm({ ...disposeForm, sale_price: e.target.value })}
                  className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                  placeholder="0.00"
                />
              </div>
            )}
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Notas</label>
              <textarea
                value={disposeForm.notes}
                onChange={(e) => setDisposeForm({ ...disposeForm, notes: e.target.value })}
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2 min-h-[80px]"
                placeholder="Motivo de la baja..."
              />
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" onClick={() => setShowDisposeModal(false)}>Cancelar</Button>
              <Button variant="danger" size="sm" onClick={handleDispose} disabled={disposing}>
                {disposing ? "Procesando..." : "Dar de Baja"}
              </Button>
            </div>
          </div>
        </Modal>
      </PageLayout>
    </>
  );
}
