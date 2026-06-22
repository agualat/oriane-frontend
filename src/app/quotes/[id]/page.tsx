"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { useData } from "@/hooks/useData";
import { quotesApi } from "@/lib/services";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function QuoteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { data: quote, loading, error, refetch } = useData(() => quotesApi.get(id), [id]);

  const handleAccept = async () => {
    if (!confirm("¿Está seguro de aceptar esta cotización?")) return;
    try {
      await quotesApi.accept(id);
      alert("Cotización aceptada correctamente");
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al aceptar la cotización");
    }
  };

  const handleSend = async () => {
    try {
      await quotesApi.send(id);
      alert("Cotización enviada correctamente");
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al enviar la cotización");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleConvertToInvoice = async () => {
    if (!confirm("¿Convertir esta cotización en factura?")) return;
    try {
      const result = await quotesApi.convertToInvoice(id);
      alert(result?.message ?? "Factura creada correctamente");
      router.push("/invoices");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al convertir en factura");
    }
  };

  const handleEdit = () => {
    alert("Funcionalidad de edición próximamente");
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar cotizaciones..." />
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
        <Navbar searchPlaceholder="Buscar cotizaciones..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-error-red">{error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  const quoteId = quote?.data?.quote_number ? `COT-${quote.data.quote_number}` : `#${quote?.data?.id ?? "—"}`;
  const items = quote?.data?.items ?? [];

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar cotizaciones..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/quotes" className="hover:text-primary transition-colors">Cotizaciones</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">{quoteId}</span>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-headline-lg text-on-surface">{quoteId}</h2>
                  <Badge variant="info">{quote?.data?.status ?? "—"}</Badge>
                </div>
                <p className="text-body-md text-on-surface-variant mt-2">
                  Cliente: <span className="text-on-surface font-medium">{quote?.data?.customer?.name ?? `ID: ${quote?.data?.customer_id ?? "—"}`}</span>
                </p>
                <p className="text-body-md text-on-surface-variant">
                  Fecha: {quote?.data?.date ? new Date(quote.data.date).toLocaleDateString("es-EC") : "—"}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-headline-lg text-primary-container">{formatCurrency(quote?.data?.total ?? 0)}</span>
                <span className="text-label-sm text-on-surface-variant">Válida hasta {quote?.data?.valid_until ? new Date(quote.data.valid_until).toLocaleDateString("es-EC") : "—"}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
              <Button variant="primary" size="sm" className="gap-2" onClick={handleAccept}>
                <span className="material-symbols-outlined text-body-md">check</span>
                Aceptar Cotización
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleSend}>
                <span className="material-symbols-outlined text-body-md">send</span>
                Enviar
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handlePrint}>
                <span className="material-symbols-outlined text-body-md">print</span>
                Imprimir
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleConvertToInvoice}>
                <span className="material-symbols-outlined text-body-md">receipt_long</span>
                Convertir en Factura
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleEdit}>
                <span className="material-symbols-outlined text-body-md">edit</span>
                Editar
              </Button>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="p-4 border-b border-border-subtle bg-surface-gray">
              <h3 className="text-label-caps text-on-surface">Items de la Cotización</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">Descripción</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Cant.</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">P. Unitario</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-on-surface-variant">Sin items disponibles</td>
                    </tr>
                  ) : items.map((item: any, i: number) => (
                    <tr key={i} className="border-b border-border-subtle">
                      <td className="p-4 text-on-surface">{item.description ?? `Producto #${item.product_id}`}</td>
                      <td className="p-4 text-right text-on-surface">{item.quantity}</td>
                      <td className="p-4 text-right text-on-surface-variant">{formatCurrency(item.unit_price)}</td>
                      <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="text-table-data">
                  <tr className="border-b border-border-subtle">
                    <td colSpan={3} className="p-4 text-right text-label-caps text-on-surface-variant">Subtotal</td>
                    <td className="p-4 text-right text-on-surface">{formatCurrency(quote?.data?.subtotal ?? 0)}</td>
                  </tr>
                  <tr className="border-b border-border-subtle">
                    <td colSpan={3} className="p-4 text-right text-label-caps text-on-surface-variant">IVA</td>
                    <td className="p-4 text-right text-on-surface-variant">{formatCurrency(quote?.data?.tax_total ?? 0)}</td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="p-4 text-right text-headline-md text-on-surface">Total</td>
                    <td className="p-4 text-right text-headline-md text-primary-container">{formatCurrency(quote?.data?.total ?? 0)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">Notas</h3>
              <p className="text-body-md text-on-surface-variant">{quote?.data?.notes ?? "—"}</p>
            </div>
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">Historial</h3>
              <p className="text-body-md text-on-surface-variant">Sin historial disponible</p>
            </div>
          </div>
        </div>
      </PageLayout>
    </>
  );
}
