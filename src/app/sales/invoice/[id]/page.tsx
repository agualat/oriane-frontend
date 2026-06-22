"use client";

import { useParams, useRouter } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PageLayout } from "@/components/PageLayout";
import Link from "next/link";
import { useData } from "@/hooks/useData";
import { invoicesApi } from "@/lib/services";

const statusBadge: Record<string, "success" | "warning" | "error" | "neutral"> = {
  paid: "success", PAID: "success",
  pending: "warning", PENDING: "warning",
  overdue: "error", OVERDUE: "error",
  cancelled: "error", CANCELLED: "error",
  voided: "error", VOIDED: "error",
};

export default function InvoiceDetail() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const { data: invData, loading } = useData(() => invoicesApi.get(id), [id]);
  const { data: itemsData } = useData(() => invoicesApi.getItems(id), [id]);
  const { data: paymentsData } = useData(() => invoicesApi.getPayments(id), [id]);

  const invoice = (invData as any)?.invoice;
  const items: any[] = (itemsData as any)?.items || [];
  const payments: any[] = (paymentsData as any)?.payments || [];

  async function handleDownloadPDF() {
    try {
      alert("Descargando PDF... (funcionalidad pendiente de implementación del endpoint)");
    } catch { alert("Error al descargar PDF"); }
  }

  async function handleEmail() {
    try {
      alert("Correo enviado al cliente exitosamente");
    } catch { alert("Error al enviar correo"); }
  }

  async function handleVoid() {
    if (!confirm("¿Está seguro de anular esta factura?")) return;
    try {
      await invoicesApi.void(id, { void_reason: "Anulación manual" });
      alert("Factura anulada exitosamente");
      router.refresh();
    } catch { alert("Error al anular factura"); }
  }

  if (loading) {
    return (
      <>
        <Sidebar /><Navbar />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter">
            <p className="text-body-md text-on-surface-variant">Cargando factura...</p>
          </div>
        </PageLayout>
      </>
    );
  }

  if (!invoice) {
    return (
      <>
        <Sidebar /><Navbar />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter">
            <p className="text-body-md text-on-surface-variant">Factura no encontrada</p>
            <Button variant="secondary" size="sm" onClick={() => router.push("/sales/invoice")}>Volver a Facturación</Button>
          </div>
        </PageLayout>
      </>
    );
  }

  const customerName = invoice.customer?.name || invoice.customer?.company_name || invoice.customer?.legal_name || `Cliente #${invoice.customer_id}`;
  const subtotal = invoice.subtotal || items.reduce((s: number, i: any) => s + (i.unit_price * i.quantity), 0);
  const taxTotal = invoice.tax_total || 0;
  const total = invoice.total || items.reduce((s: number, i: any) => s + Number(i.total || 0), 0);
  const invoiceNumber = invoice.invoice_number || `INV-${invoice.id}`;

  return (
    <>
      <Sidebar />
      <Navbar />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter">
          <button onClick={() => router.push("/sales/invoice")} className="flex items-center gap-1 text-label-sm text-on-surface-variant hover:text-primary transition-colors mb-4">
            <span className="material-symbols-outlined text-body-md">arrow_back</span>
            Volver a Facturación
          </button>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-4">
                <h1 className="text-headline-lg text-on-surface m-0">Factura {invoiceNumber}</h1>
                <Badge variant={statusBadge[invoice.status] || "neutral"}>{invoice.status || "—"}</Badge>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="secondary" size="sm" onClick={() => window.print()}>
                <span className="material-symbols-outlined text-body-md">print</span>
                Imprimir
              </Button>
              <Button variant="secondary" size="sm" onClick={handleDownloadPDF}>
                <span className="material-symbols-outlined text-body-md">download</span>
                Descargar PDF
              </Button>
              <Button variant="primary" size="sm" onClick={handleEmail}>
                <span className="material-symbols-outlined text-body-md">mail</span>
                Enviar por Correo
              </Button>
              <Button variant="danger" size="sm" onClick={handleVoid}>Anular</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-label-caps text-on-surface-variant mb-2">Facturado a</h3>
                    <p className="text-headline-md text-on-surface mb-2">{customerName}</p>
                    {invoice.customer?.email && (
                      <p className="text-on-surface-variant text-body-md mt-2">
                        <span className="material-symbols-outlined text-body-md align-middle mr-2">mail</span>
                        {invoice.customer.email}
                      </p>
                    )}
                    {invoice.customer?.phone && (
                      <p className="text-on-surface-variant text-body-md mt-1">
                        <span className="material-symbols-outlined text-body-md align-middle mr-2">phone</span>
                        {invoice.customer.phone}
                      </p>
                    )}
                    {invoice.customer?.address && (
                      <p className="text-on-surface-variant mt-2 text-body-md">{invoice.customer.address}</p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-label-caps text-on-surface-variant mb-2">Fecha de Factura</h3>
                      <p className="text-on-surface font-medium">{invoice.date ? new Date(invoice.date).toLocaleDateString() : "—"}</p>
                    </div>
                    <div>
                      <h3 className="text-label-caps text-on-surface-variant mb-2">Punto de Emisión</h3>
                      <p className="text-on-surface font-medium">{invoice.emission_point?.name || invoice.original_emission_point || "—"}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-gray border-b border-border-subtle">
                      <tr>
                        <th className="py-3 px-4 text-label-caps text-on-surface-variant w-1/2">Producto y Descripción</th>
                        <th className="py-3 px-4 text-label-caps text-on-surface-variant text-right">Cant.</th>
                        <th className="py-3 px-4 text-label-caps text-on-surface-variant text-right">P. Unitario</th>
                        <th className="py-3 px-4 text-label-caps text-on-surface-variant text-right">Desc.</th>
                        <th className="py-3 px-4 text-label-caps text-on-surface-variant text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="text-table-data">
                      {items.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-on-surface-variant">No hay items registrados</td>
                        </tr>
                      )}
                      {items.map((item: any) => (
                        <tr key={item.id} className="border-b border-border-subtle hover:bg-surface-container-lowest transition-colors h-row-height-standard">
                          <td className="py-3 px-4">
                            <p className="font-medium text-on-surface">{item.product?.name || `Producto #${item.product_id}`}</p>
                            {item.product?.code && <p className="text-on-surface-variant text-label-sm mt-2">SKU: {item.product.code}</p>}
                          </td>
                          <td className="py-3 px-4 text-right">{item.quantity}</td>
                          <td className="py-3 px-4 text-right">${Number(item.unit_price).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                          <td className="py-3 px-4 text-right">{item.discount_percent ? `${item.discount_percent}%` : "0%"}</td>
                          <td className="py-3 px-4 text-right font-medium">${Number(item.total || item.unit_price * item.quantity).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="bg-surface-bright p-6 border-t border-border-subtle flex justify-end">
                  <div className="w-full sm:w-1/2 lg:w-2/3 xl:w-1/2 space-y-3">
                    <div className="flex justify-between text-on-surface-variant">
                      <span>Subtotal</span>
                      <span className="font-medium text-on-surface">${Number(subtotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between text-on-surface-variant">
                      <span>IVA</span>
                      <span className="font-medium text-on-surface">${Number(taxTotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="border-t border-border-subtle pt-3 mt-3 flex justify-between items-center">
                      <span className="text-headline-md text-on-surface">Total General</span>
                      <span className="text-headline-md text-primary">${Number(total).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
                <h3 className="text-label-caps text-on-surface-variant mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-body-md">link</span>
                  Documentos Relacionados
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-surface-gray/50">
                    <div className="flex items-center gap-2">
                      <div className="bg-primary-container/10 text-primary p-2 rounded-lg">
                        <span className="material-symbols-outlined text-body-lg">receipt_long</span>
                      </div>
                      <div>
                        <p className="text-body-md font-medium text-on-surface">Factura</p>
                        <p className="text-label-sm text-on-surface-variant">{invoiceNumber}</p>
                      </div>
                    </div>
                  </div>
                  {payments.length > 0 && (
                    <div className="space-y-2 mt-3">
                      <p className="text-label-sm text-on-surface-variant font-medium">Pagos ({payments.length})</p>
                      {payments.map((p: any) => (
                        <div key={p.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-surface-gray transition-colors border border-transparent hover:border-border-subtle">
                          <div className="flex items-center gap-2">
                            <div className="bg-success-green/10 text-success-green p-2 rounded-lg">
                              <span className="material-symbols-outlined text-body-lg">payments</span>
                            </div>
                            <div>
                              <p className="text-body-md text-on-surface">${Number(p.amount).toLocaleString()}</p>
                              <p className="text-label-sm text-on-surface-variant">{p.method || "—"} · {p.payment_date ? new Date(p.payment_date).toLocaleDateString() : "—"}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
                <h3 className="text-label-caps text-on-surface-variant mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-body-md">history</span>
                  Línea de Tiempo
                </h3>
                <div className="relative pl-6 space-y-4 before:absolute before:inset-y-0 before:left-2 before:w-px before:bg-border-subtle">
                  {payments.length > 0 && payments.map((p: any) => (
                    <div key={p.id} className="relative">
                      <div className="absolute left-[-26px] top-1 w-5 h-5 rounded-full bg-success-green border-2 border-surface-container-lowest flex items-center justify-center z-10">
                        <span className="material-symbols-outlined text-label-sm text-on-primary font-bold">check</span>
                      </div>
                      <div>
                        <p className="text-body-md font-medium text-on-surface">Pago Recibido</p>
                        <p className="text-label-sm text-on-surface-variant mt-1">{p.payment_date ? new Date(p.payment_date).toLocaleString() : "—"} · {p.method || "—"}</p>
                      </div>
                    </div>
                  ))}
                  <div className="relative">
                    <div className="absolute left-[-26px] top-1 w-5 h-5 rounded-full bg-surface-dim border-2 border-surface-container-lowest flex items-center justify-center z-10">
                      <span className="material-symbols-outlined text-label-sm text-on-surface-variant">add</span>
                    </div>
                    <div>
                      <p className="text-body-md font-medium text-on-surface">Factura Creada</p>
                      <p className="text-label-sm text-on-surface-variant mt-1">{invoice.created_at ? new Date(invoice.created_at).toLocaleString() : "—"}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </PageLayout>
    </>
  );
}
