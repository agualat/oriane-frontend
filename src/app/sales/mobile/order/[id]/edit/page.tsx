"use client";

import { useParams, useRouter } from "next/navigation";
import { useData } from "@/hooks/useData";
import { mobileInvoicesApi } from "@/lib/services";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PageLayout } from "@/components/PageLayout";

function formatUSD(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

export default function OrderDetailEditablePage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { data, loading, error } = useData(() => mobileInvoicesApi.get(id), [id]);
  const order = data?.mobile_invoice;

  const items: { sku: string; name: string; qty: number; price: string; disc: number; total: string }[] =
    order?.items?.map((item: any) => ({
      sku: item.sku ?? item.product_code ?? "—",
      name: item.name ?? item.product_name ?? "—",
      qty: item.qty ?? item.quantity ?? 0,
      price: formatUSD(item.price ?? item.unit_price ?? 0),
      disc: item.discount_percent ?? item.disc ?? 0,
      total: formatUSD(item.total ?? (item.qty ?? item.quantity ?? 0) * (item.price ?? item.unit_price ?? 0)),
    })) ?? [];

  const subtotal = order?.subtotal ?? 0;
  const taxTotal = order?.tax_total ?? 0;
  const total = order?.total ?? 0;

  const badgeVariant: Record<string, "success" | "error" | "warning" | "info" | "neutral"> = {
    pending: "neutral",
    approved: "success",
    rejected: "error",
    draft: "info",
  };

  const handlePrint = () => {
    alert("Funcionalidad de imprimir/exportar próximamente");
  };

  const handleSaveChanges = async () => {
    try {
      await mobileInvoicesApi.update(id, {});
      alert("Cambios guardados exitosamente");
      router.back();
    } catch {
      alert("Error al guardar cambios");
    }
  };

  const handleDiscardChanges = () => {
    if (confirm("¿Descartar todos los cambios?")) {
      router.back();
    }
  };

  const handleApprove = async () => {
    if (!confirm("¿Aprobar este pedido?")) return;
    try {
      await mobileInvoicesApi.approve(id);
      alert("Pedido aprobado exitosamente");
      router.refresh();
    } catch {
      alert("Error al aprobar el pedido");
    }
  };

  const handleAddItem = () => {
    alert("Funcionalidad de agregar producto próximamente");
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar />
        <PageLayout>
          <div className="flex items-center justify-center h-64">
            <p className="text-body-md text-on-surface-variant">Cargando...</p>
          </div>
        </PageLayout>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Sidebar />
        <Navbar />
        <PageLayout>
          <div className="flex items-center justify-center h-64">
            <p className="text-body-md text-error-red">Error: {error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  if (!order) {
    return (
      <>
        <Sidebar />
        <Navbar />
        <PageLayout>
          <div className="flex items-center justify-center h-64">
            <p className="text-body-md text-on-surface-variant">Pedido no encontrado</p>
          </div>
        </PageLayout>
      </>
    );
  }

  const orderNumber = order.invoice_number ?? order.order_number ?? `MO-${String(order.id).padStart(4, "0")}`;
  const status = (order.status ?? "pending").toLowerCase();
  const customerName = order.customer_name ?? order.customer?.name ?? "—";
  const dateStr = order.date ?? order.created_at ?? "—";

  return (
    <>
      <Sidebar />
      <Navbar />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter">
          <div className="flex items-center gap-2 text-on-surface-variant text-label-sm mb-6">
            <a className="hover:text-primary transition-colors" href="/sales/mobile">Ventas</a>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <a className="hover:text-primary transition-colors" href="/sales/mobile">Facturación Móvil</a>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface font-semibold">{orderNumber}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-4 mb-2">
                <h1 className="text-headline-lg text-on-surface">{orderNumber}</h1>
                <Badge variant={badgeVariant[status] ?? "neutral"}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Badge>
              </div>
              <p className="text-body-md text-on-surface-variant">
                {customerName} • {dateStr}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="secondary" size="sm" onClick={handlePrint}>
                <span className="material-symbols-outlined text-body-md">print</span>
                Imprimir/Exportar
              </Button>
              <Button variant="danger" size="sm" onClick={handleDiscardChanges}>Descartar Cambios</Button>
              <Button variant="primary" size="sm" onClick={handleSaveChanges}>Guardar Cambios</Button>
              <Button variant="primary" size="sm" className="opacity-50" onClick={handleApprove}>Aprobar Pedido</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-surface-container-lowest rounded-lg border border-border-subtle overflow-hidden">
                <div className="px-4 py-3 bg-surface-gray border-b border-border-subtle">
                  <h3 className="text-label-caps text-on-surface">Productos del Pedido</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-gray border-b border-border-subtle text-label-caps text-on-surface-variant">
                        <th className="px-4 py-2">SKU</th>
                        <th className="px-4 py-2">Nombre del Producto</th>
                        <th className="px-4 py-2 text-right">Cant.</th>
                        <th className="px-4 py-2 text-right">P. Unitario</th>
                        <th className="px-4 py-2 text-right">Desc. (%)</th>
                        <th className="px-4 py-2 text-right">Total</th>
                        <th className="px-4 py-2 text-center">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="text-table-data text-on-surface">
                      {items.map((item) => (
                        <tr key={item.sku} className="border-b border-border-subtle hover:bg-surface-container-lowest transition-colors">
                          <td className="px-4 py-3 text-on-surface-variant">{item.sku}</td>
                          <td className="px-4 py-3 font-medium">{item.name}</td>
                          <td className="px-4 py-3 text-right">
                            <input
                              className="w-16 px-2 py-1 border border-border-subtle rounded-lg text-right focus:ring-1 focus:ring-primary outline-none"
                              type="number"
                              defaultValue={item.qty}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <input
                              className="w-24 px-2 py-1 border border-border-subtle rounded-lg text-right focus:ring-1 focus:ring-primary outline-none"
                              type="text"
                              defaultValue={item.price}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <input
                              className="w-16 px-2 py-1 border border-border-subtle rounded-lg text-right focus:ring-1 focus:ring-primary outline-none"
                              type="number"
                              defaultValue={item.disc}
                            />
                          </td>
                          <td className="px-4 py-3 text-right font-medium">{item.total}</td>
                          <td className="px-4 py-3 text-center">
                            <button
                              className="text-error-red hover:bg-error-container p-2 rounded-lg transition-colors"
                              onClick={() => alert("Funcionalidad de eliminar producto próximamente")}
                            >
                              <span className="material-symbols-outlined text-body-lg">delete</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-4 bg-surface-bright flex justify-end">
                  <button
                    className="mr-auto flex items-center gap-2 text-primary font-medium hover:bg-surface-container-high px-4 py-2 rounded-lg transition-colors"
                    onClick={handleAddItem}
                  >
                    <span className="material-symbols-outlined text-body-lg">add_circle</span>
                    Agregar Producto
                  </button>
                  <div className="w-64 space-y-2">
                    <div className="flex justify-between text-body-md text-on-surface-variant">
                      <span>Descuento Total</span>
                      <span>$0.00</span>
                    </div>
                    <div className="flex justify-between text-body-md text-on-surface-variant">
                      <span>Subtotal</span>
                      <span>{formatUSD(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-body-md text-on-surface-variant">
                      <span>IVA (10%)</span>
                      <span>{formatUSD(taxTotal)}</span>
                    </div>
                    <div className="flex justify-between text-headline-md text-on-surface pt-2 border-t border-border-subtle mt-2 bg-surface-container-low px-2">
                      <span>Total</span>
                      <span>{formatUSD(total)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-lg border border-border-subtle p-4">
                  <h3 className="text-label-caps text-on-surface mb-2 flex items-center gap-2">
                    <span className="material-symbols-outlined text-body-md text-on-surface-variant">edit_note</span>
                    Notas del Operador
                  </h3>
                  <p className="text-body-md text-on-surface-variant bg-surface-container-low p-4 rounded-lg border border-border-subtle italic">
                    &ldquo;{order.notes ?? order.operator_notes ?? "Sin notas"}&rdquo;
                </p>
              </div>
            </div>

            <div className="lg:col-span-1 space-y-6">
              <div className="bg-surface-container-lowest rounded-lg border border-border-subtle p-4">
                <h3 className="text-label-caps text-on-surface mb-4 border-b border-border-subtle pb-2">Información del Cliente</h3>
                <div className="space-y-4">
                  <div>
                    <span className="block text-label-sm text-on-surface-variant mb-2">Empresa</span>
                    <span className="text-body-md text-on-surface font-medium">
                      {order.customer_name ?? order.customer?.name ?? "—"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-label-sm text-on-surface-variant mb-2">Persona de Contacto</span>
                    <span className="text-body-md text-on-surface">
                      {order.contact_person ?? order.contact_name ?? "—"}
                    </span>
                    <a className="block text-body-md text-primary hover:underline" href={`mailto:${order.email ?? ""}`}>
                      {order.email ?? ""}
                    </a>
                    <span className="block text-body-md text-on-surface">{order.phone ?? ""}</span>
                  </div>
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-lg border border-border-subtle p-4">
                <h3 className="text-label-caps text-on-surface mb-4 border-b border-border-subtle pb-2">Entrega y Pago</h3>
                <div className="space-y-4">
                  <div>
                    <span className="block text-label-sm text-on-surface-variant mb-2 flex items-center gap-2">
                      <span className="material-symbols-outlined text-body-md">local_shipping</span>
                      Dirección de Entrega
                    </span>
                    <span className="text-body-md text-on-surface block">
                      {order.delivery_address ?? "—"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-label-sm text-on-surface-variant mb-2 flex items-center gap-2">
                      <span className="material-symbols-outlined text-body-md">credit_card</span>
                      Método de Pago
                    </span>
                    <span className="inline-flex items-center gap-2 text-body-md text-on-surface bg-surface-container px-2 py-2 rounded-lg">
                      {order.payment_method ?? "—"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-lg border border-border-subtle p-4 bg-surface-gray">
                <h3 className="text-label-caps text-on-surface mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-body-md">smartphone</span>
                  Registros Móviles
                </h3>
                <ul className="space-y-3 relative before:absolute before:inset-y-0 before:left-2 before:w-px before:bg-border-subtle">
                  <li className="relative pl-6">
                    <span className="absolute left-1 top-1.5 w-2 h-2 rounded-full bg-primary ring-2 ring-surface-gray" />
                    <div className="text-label-sm text-on-surface-variant">
                      {order.created_at ? new Date(order.created_at).toLocaleString("en-US") : "—"}
                    </div>
                    <div className="text-body-md text-on-surface">Pedido enviado vía App Móvil</div>
                    <div className="text-label-sm text-outline mt-2">Por: {order.created_by ?? "—"}</div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </PageLayout>
    </>
  );
}
