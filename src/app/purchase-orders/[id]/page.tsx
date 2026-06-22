"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { PageLayout } from "@/components/PageLayout";
import { useData } from "@/hooks/useData";
import { purchaseOrdersApi } from "@/lib/services";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function PurchaseOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { data: response, loading, error, refetch } = useData(() => purchaseOrdersApi.get(id), [id]);
  const order = response;
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [receiveWarehouseId, setReceiveWarehouseId] = useState("");

  const handleReceive = async () => {
    if (!receiveWarehouseId) return;
    try {
      await purchaseOrdersApi.receive(id, { warehouse_id: Number(receiveWarehouseId) });
      setShowReceiveModal(false);
      setReceiveWarehouseId("");
      alert("Productos recibidos correctamente");
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al recibir productos");
    }
  };

  const handlePay = async () => {
    try {
      await purchaseOrdersApi.pay(id);
      alert("Pago registrado correctamente");
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al registrar el pago");
    }
  };

  const handlePrint = () => {
    router.push(`/api/purchase-orders/${id}/print`);
  };

  const handleEdit = () => {
    alert("Funcionalidad de edición próximamente");
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar órdenes..." />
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
        <Navbar searchPlaceholder="Buscar órdenes..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-error-red">{error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  const statusBadgeVariant = (status: string) => {
    switch (status) {
      case "received": return "success";
      case "paid": return "success";
      case "sent": return "warning";
      case "draft": return "neutral";
      default: return "neutral";
    }
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case "received": return "Recibida";
      case "paid": return "Pagada";
      case "sent": return "Enviada";
      case "draft": return "Borrador";
      default: return status;
    }
  };

  const orderId = order?.id ?? "—";
  const items = order?.items ?? [];
  const receivedCount = items.filter((i: any) => (i as any).received_quantity ?? 0 > 0).length;

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar órdenes..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/purchase-orders" className="hover:text-primary transition-colors">Órdenes de Compra</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">{orderId}</span>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-headline-lg text-on-surface">{orderId}</h2>
                  <Badge variant={statusBadgeVariant(order?.status ?? "draft")}>{statusLabel(order?.status ?? "draft")}</Badge>
                </div>
                <p className="text-body-md text-on-surface-variant mt-2">
                  Proveedor: <span className="text-on-surface font-medium">{order?.supplier_id ?? "—"}</span>
                </p>
                <p className="text-body-md text-on-surface-variant">
                  Fecha: {order?.order_date ?? "—"}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-headline-lg text-primary-container">{formatCurrency(order?.total ?? 0)}</span>
                <span className="text-label-sm text-on-surface-variant">—</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
              <Button variant="primary" size="sm" className="gap-2" onClick={() => { setReceiveWarehouseId(""); setShowReceiveModal(true); }}>
                <span className="material-symbols-outlined text-body-md">inventory_2</span>
                Recibir Productos
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handlePay}>
                <span className="material-symbols-outlined text-body-md">payments</span>
                Pagar
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handlePrint}>
                <span className="material-symbols-outlined text-body-md">print</span>
                Imprimir
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleEdit}>
                <span className="material-symbols-outlined text-body-md">edit</span>
                Editar
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border-subtle">
              {[
                { label: "Términos de Pago", value: "—" },
                { label: "Subtotal", value: formatCurrency(order?.total ?? 0) },
                { label: "IVA", value: "—" },
                { label: "Total", value: formatCurrency(order?.total ?? 0) },
              ].map((i) => (
                <div key={i.label}>
                  <p className="text-label-sm text-on-surface-variant">{i.label}</p>
                  <p className="text-body-md text-on-surface font-medium">{i.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="p-4 border-b border-border-subtle bg-surface-gray flex justify-between items-center">
              <h3 className="text-label-caps text-on-surface">Items de la Orden</h3>
              <span className="text-label-sm text-on-surface-variant">{items.length > 0 ? `${receivedCount}/${items.length} recibidos` : "Sin items"}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">Producto</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Descripción</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Cant.</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">P. Unitario</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-4 text-center text-on-surface-variant">Sin items disponibles</td>
                    </tr>
                  ) : items.map((item: any, i: number) => (
                    <tr key={i} className="border-b border-border-subtle">
                      <td className="p-4 text-primary-container font-medium">{item.product_id ?? "—"}</td>
                      <td className="p-4 text-on-surface">{item.product?.name ?? "—"}</td>
                      <td className="p-4 text-right text-on-surface">{item.quantity}</td>
                      <td className="p-4 text-right text-on-surface-variant">{formatCurrency(item.unit_price)}</td>
                      <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(item.subtotal ?? item.unit_price * item.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="text-table-data">
                  <tr className="border-t border-border-subtle">
                    <td colSpan={4} className="p-4 text-right text-headline-md text-on-surface">Total</td>
                    <td className="p-4 text-right text-headline-md text-primary-container">{formatCurrency(order?.total ?? 0)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">Pagos</h3>
              <p className="text-body-md text-on-surface-variant">Sin pagos registrados</p>
            </div>
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">Historial</h3>
              <p className="text-body-md text-on-surface-variant">Sin historial disponible</p>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <h3 className="text-headline-md text-on-surface mb-4">Notas</h3>
            <p className="text-body-md text-on-surface-variant">{order?.note ?? "—"}</p>
          </div>
        </div>

        <Modal open={showReceiveModal} onClose={() => setShowReceiveModal(false)} title="Recibir Productos">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">ID de la bodega</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="number"
                value={receiveWarehouseId}
                onChange={(e) => setReceiveWarehouseId(e.target.value)}
                placeholder="Ingrese el ID de la bodega"
              />
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" onClick={() => setShowReceiveModal(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={handleReceive}>Recibir</Button>
            </div>
          </div>
        </Modal>
      </PageLayout>
    </>
  );
}
