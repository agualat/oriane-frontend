"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { useData } from "@/hooks/useData";
import { purchaseRequisitionsApi } from "@/lib/services";
import { formatCurrency, formatDate } from "@/lib/utils";
import { REQUISITION_STATUS, PRIORITY_CONFIG } from "@/lib/constants";
import type { PurchaseRequisitionItem } from "@/lib/types";

export default function PurchaseRequisitionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { data: response, loading, error, refetch } = useData(() => purchaseRequisitionsApi.get(id), [id]);
  const requisition = response?.data;

  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{type:"success"|"error";text:string}|null>(null);

  const handleStatusUpdate = async (status: string) => {
    setActionLoading(status);
    try {
      await purchaseRequisitionsApi.updateStatus(id, { status });
      refetch();
      setStatusMsg({type:"success", text: "Estado actualizado correctamente"});
      setTimeout(() => setStatusMsg(null), 2000);
    } catch {
      setStatusMsg({type:"error", text: "Error al actualizar el estado"});
    } finally {
      setActionLoading(null);
    }
  };

  const canAct = (status: string) => {
    if (actionLoading) return false;
    return requisition?.status === "draft" || (requisition?.status === "approved" && status === "cancelled");
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar requisiciones..." />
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
        <Navbar searchPlaceholder="Buscar requisiciones..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-error-red">{error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  if (!requisition) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar requisiciones..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-on-surface-variant">Requisición no encontrada</p>
          </div>
        </PageLayout>
      </>
    );
  }

  const status = REQUISITION_STATUS[requisition.status] || REQUISITION_STATUS.draft;
  const priority = PRIORITY_CONFIG[requisition.priority] || PRIORITY_CONFIG.low;
  const items = requisition.items || [];

  const totalEstimated = items.reduce((sum: number, item: PurchaseRequisitionItem) => {
    return sum + (item.estimated_total ?? item.quantity * item.estimated_unit_price);
  }, 0);

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar requisiciones..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/purchase-requisitions" className="hover:text-primary transition-colors">Requisiciones de Compra</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">REQ-{requisition.id}</span>
          </div>

          {/* Status Message */}
          {statusMsg && (
            <div className={`px-4 py-3 rounded-lg text-body-md ${statusMsg.type === "success" ? "bg-success-green/10 text-success-green" : "bg-error-red/10 text-error-red"}`}>
              {statusMsg.text}
            </div>
          )}

          {/* Header Card */}
          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-headline-lg text-on-surface">REQ-{requisition.id}</h2>
                  <Badge variant={status.variant}>{status.label}</Badge>
                  <Badge variant={priority.variant}>{priority.label}</Badge>
                </div>
                <p className="text-body-md text-on-surface-variant mt-2">
                  Solicitante: <span className="text-on-surface font-medium">{requisition.requested_by}</span>
                </p>
                {requisition.approved_by && (
                  <p className="text-body-md text-on-surface-variant">
                    Aprobado por: <span className="text-on-surface font-medium">{requisition.approved_by}</span>
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-headline-lg text-primary-container">{formatCurrency(totalEstimated)}</span>
                <span className="text-label-sm text-on-surface-variant">Total estimado</span>
              </div>
            </div>

            {/* Action Buttons */}
            {requisition.status === "draft" && (
              <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
                <Button
                  variant="primary"
                  size="sm"
                  className="gap-2"
                  onClick={() => handleStatusUpdate("approved")}
                  disabled={actionLoading !== null}
                >
                  <span className="material-symbols-outlined text-body-md">check_circle</span>
                  {actionLoading === "approved" ? "Aprobando..." : "Aprobar"}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="gap-2"
                  onClick={() => handleStatusUpdate("rejected")}
                  disabled={actionLoading !== null}
                >
                  <span className="material-symbols-outlined text-body-md">cancel</span>
                  {actionLoading === "rejected" ? "Rechazando..." : "Rechazar"}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="gap-2"
                  onClick={() => handleStatusUpdate("cancelled")}
                  disabled={actionLoading !== null}
                >
                  <span className="material-symbols-outlined text-body-md">block</span>
                  {actionLoading === "cancelled" ? "Anulando..." : "Anular"}
                </Button>
              </div>
            )}

            {requisition.status === "approved" && (
              <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
                <Button
                  variant="danger"
                  size="sm"
                  className="gap-2"
                  onClick={() => handleStatusUpdate("cancelled")}
                  disabled={actionLoading !== null}
                >
                  <span className="material-symbols-outlined text-body-md">block</span>
                  {actionLoading === "cancelled" ? "Anulando..." : "Anular"}
                </Button>
              </div>
            )}
          </div>

          {/* Detail Grid */}
          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <h3 className="text-headline-md text-on-surface mb-4">Detalles</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="text-label-sm text-on-surface-variant">Solicitante</p>
                <p className="text-body-md text-on-surface font-medium">{requisition.requested_by}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Departamento</p>
                <p className="text-body-md text-on-surface font-medium">{requisition.department || "—"}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Fecha de solicitud</p>
                <p className="text-body-md text-on-surface font-medium">
                  {formatDate(requisition.requisition_date)}
                </p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Fecha requerida</p>
                <p className="text-body-md text-on-surface font-medium">
                  {formatDate(requisition.required_date)}
                </p>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="p-4 border-b border-border-subtle bg-surface-gray">
              <h3 className="text-label-caps text-on-surface">Items de la Requisición</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">Producto</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Descripción</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Cant.</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">P. Unit. Est.</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Total Est.</th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-4 text-center text-on-surface-variant">Sin items disponibles</td>
                    </tr>
                  ) : items.map((item: PurchaseRequisitionItem, i: number) => (
                    <tr key={i} className="border-b border-border-subtle">
                      <td className="p-4 text-primary-container font-medium">{item.product_id ? `Producto #${item.product_id}` : item.description}</td>
                      <td className="p-4 text-on-surface">{item.description || "—"}</td>
                      <td className="p-4 text-right text-on-surface">{item.quantity}</td>
                      <td className="p-4 text-right text-on-surface-variant">{formatCurrency(item.estimated_unit_price)}</td>
                      <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(item.estimated_total ?? item.quantity * item.estimated_unit_price)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="text-table-data">
                  <tr className="border-t border-border-subtle">
                    <td colSpan={4} className="p-4 text-right text-headline-md text-on-surface">Total Estimado</td>
                    <td className="p-4 text-right text-headline-md text-primary-container">{formatCurrency(totalEstimated)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Notes */}
          {requisition.notes && (
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">Notas</h3>
              <p className="text-body-md text-on-surface-variant">{requisition.notes}</p>
            </div>
          )}
        </div>
      </PageLayout>
    </>
  );
}
