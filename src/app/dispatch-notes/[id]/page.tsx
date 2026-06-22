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
import { dispatchNotesApi } from "@/lib/services";
import { formatDate } from "@/lib/utils";
import { DISPATCH_STATUS } from "@/lib/constants";
import type { DispatchNoteItem } from "@/lib/types";

export default function DispatchNoteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { data: response, loading, error, refetch } = useData(() => dispatchNotesApi.get(id), [id]);
  const [statusMsg, setStatusMsg] = useState<{type:"success"|"error";text:string}|null>(null);

  const note = response?.data;

  const handleSend = async () => {
    try {
      await dispatchNotesApi.updateStatus(id, { status: "sent" });
      setStatusMsg({type:"success", text:"Guía marcada como enviada correctamente"});
      refetch();
    } catch {
      setStatusMsg({type:"error", text:"Error al enviar la guía de remisión"});
    }
  };

  const handleReceive = async () => {
    try {
      await dispatchNotesApi.updateStatus(id, { status: "received" });
      setStatusMsg({type:"success", text:"Guía marcada como recibida correctamente"});
      refetch();
    } catch {
      setStatusMsg({type:"error", text:"Error al recibir la guía de remisión"});
    }
  };

  const handleCancel = async () => {
    try {
      await dispatchNotesApi.updateStatus(id, { status: "cancelled" });
      setStatusMsg({type:"success", text:"Guía anulada correctamente"});
      refetch();
    } catch {
      setStatusMsg({type:"error", text:"Error al anular la guía de remisión"});
    }
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar guías de remisión..." />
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
        <Navbar searchPlaceholder="Buscar guías de remisión..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-error-red">{error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  if (!response?.data) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar guías de remisión..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-on-surface-variant">Guía de remisión no encontrada</p>
          </div>
        </PageLayout>
      </>
    );
  }

  const noteId = note ? `GUA-${String(note.id).padStart(6, "0")}` : `#${id}`;
  const items = note?.items || [];

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar guías de remisión..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/dispatch-notes" className="hover:text-primary transition-colors">Guías de Remisión</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">{noteId}</span>
          </div>

          {statusMsg && (
            <div className={`p-3 rounded-lg text-body-md ${statusMsg.type==="success" ? "bg-success-green/10 text-success-green" : "bg-error-container text-error-red"}`}>
              {statusMsg.text}
            </div>
          )}

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-headline-lg text-on-surface">{noteId}</h2>
                  <Badge variant={(DISPATCH_STATUS[note?.status || "draft"] || DISPATCH_STATUS.draft).variant}>
                    {(DISPATCH_STATUS[note?.status || "draft"] || DISPATCH_STATUS.draft).label}
                  </Badge>
                </div>
                <p className="text-body-md text-on-surface-variant mt-2">
                  Fecha de despacho: <span className="text-on-surface font-medium">{formatDate(note?.dispatch_date)}</span>
                </p>
              </div>
            </div>

            {note?.status === "draft" && (
              <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
                <Button variant="primary" size="sm" className="gap-2" onClick={handleSend}>
                  <span className="material-symbols-outlined text-body-md">local_shipping</span>
                  Enviar
                </Button>
                <Button variant="secondary" size="sm" className="gap-2" onClick={handleCancel}>
                  <span className="material-symbols-outlined text-body-md">cancel</span>
                  Anular
                </Button>
              </div>
            )}
            {note?.status === "sent" && (
              <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
                <Button variant="primary" size="sm" className="gap-2" onClick={handleReceive}>
                  <span className="material-symbols-outlined text-body-md">inventory_2</span>
                  Recibir
                </Button>
                <Button variant="secondary" size="sm" className="gap-2" onClick={handleCancel}>
                  <span className="material-symbols-outlined text-body-md">cancel</span>
                  Anular
                </Button>
              </div>
            )}
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <h3 className="text-headline-md text-on-surface mb-4">Información de Transporte</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <p className="text-label-sm text-on-surface-variant">Transportista</p>
                <p className="text-body-md text-on-surface font-medium">{note?.carrier_name || "—"}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">RUC Transportista</p>
                <p className="text-body-md text-on-surface font-medium">{note?.carrier_ruc || "—"}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Teléfono Transportista</p>
                <p className="text-body-md text-on-surface font-medium">{note?.carrier_phone || "—"}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Placa / Patente</p>
                <p className="text-body-md text-on-surface font-medium">{note?.license_plate || "—"}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Destinatario</p>
                <p className="text-body-md text-on-surface font-medium">{note?.recipient_name || "—"}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">RUC Destinatario</p>
                <p className="text-body-md text-on-surface font-medium">{note?.recipient_ruc || "—"}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-2">Dirección de Origen</h3>
              <p className="text-body-md text-on-surface-variant">{note?.origin_address || "—"}</p>
            </div>
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-2">Dirección de Destino</h3>
              <p className="text-body-md text-on-surface-variant">{note?.destination_address || "—"}</p>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <h3 className="text-headline-md text-on-surface mb-2">Motivo de Traslado</h3>
            <p className="text-body-md text-on-surface-variant">{note?.reason_for_transfer || "—"}</p>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="p-4 border-b border-border-subtle bg-surface-gray">
              <h3 className="text-label-caps text-on-surface">Productos</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">Producto</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Cantidad</th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="p-4 text-center text-on-surface-variant">Sin productos registrados</td>
                    </tr>
                  ) : items.map((item: DispatchNoteItem, i: number) => (
                    <tr key={i} className="border-b border-border-subtle">
                      <td className="p-4 text-on-surface">{item.product?.name || item.description || `Producto #${item.product_id}`}</td>
                      <td className="p-4 text-right text-on-surface font-medium">{item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </PageLayout>
    </>
  );
}
