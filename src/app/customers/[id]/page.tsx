"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { useData } from "@/hooks/useData";
import { customersApi } from "@/lib/services";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { data: response, loading, error, refetch } = useData(() => customersApi.get(id), [id]);
  const customer = response?.customer;

  const handleNewInvoice = () => {
    router.push("/sales/invoice");
  };

  const handleEdit = () => {
    alert("Funcionalidad de edición próximamente");
  };

  const handleBlock = async () => {
    if (!confirm("¿Está seguro de bloquear este cliente?")) return;
    try {
      await customersApi.delete(id);
      alert("Cliente bloqueado correctamente");
      router.push("/customers");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al bloquear el cliente");
    }
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar clientes..." />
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
        <Navbar searchPlaceholder="Buscar clientes..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-error-red">{error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  const usedCredit = customer?.credit_limit ? customer.current_debt : 0;
  const availableCredit = (customer?.credit_limit ?? 0) - (customer?.current_debt ?? 0);
  const creditUsagePct = customer?.credit_limit ? Math.round(((customer?.current_debt ?? 0) / customer.credit_limit) * 100) : 0;

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar clientes..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/customers" className="hover:text-primary transition-colors">Clientes</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">{customer?.name ?? "—"}</span>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-headline-lg text-on-surface">{customer?.name ?? "—"}</h2>
                  <Badge variant="success">Activo</Badge>
                </div>
                <p className="text-body-md text-on-surface-variant mt-2">RUC: {customer?.ruc ?? "—"}</p>
                <p className="text-body-md text-on-surface-variant">{customer?.email ?? "—"} · {customer?.phone ?? "—"}</p>
                <p className="text-body-md text-on-surface-variant">{customer?.address ?? "—"}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-label-sm text-on-surface-variant">Límite de Crédito</span>
                <span className="text-headline-lg text-primary-container">{formatCurrency(customer?.credit_limit ?? 0)}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
              <Button variant="primary" size="sm" className="gap-2" onClick={handleNewInvoice}>
                <span className="material-symbols-outlined text-body-md">receipt_long</span>
                Nueva Factura
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleEdit}>
                <span className="material-symbols-outlined text-body-md">edit</span>
                Editar
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleBlock}>
                <span className="material-symbols-outlined text-body-md">block</span>
                Bloquear
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border-subtle">
              {[
                { label: "Crédito Usado", value: formatCurrency(usedCredit) },
                { label: "Crédito Disponible", value: formatCurrency(availableCredit) },
                { label: "Términos de Pago", value: "—" },
                { label: "Deuda Actual", value: formatCurrency(customer?.current_debt ?? 0) },
              ].map((i) => (
                <div key={i.label}>
                  <p className="text-label-sm text-on-surface-variant">{i.label}</p>
                  <p className="text-body-md text-on-surface font-medium">{i.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <div className="w-full h-2 bg-surface-gray rounded-full overflow-hidden">
                <div className="h-full bg-primary-container rounded-full" style={{ width: `${creditUsagePct}%` }} />
              </div>
              <p className="text-label-sm text-on-surface-variant mt-2">
                {creditUsagePct}% del crédito utilizado
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">Contactos</h3>
              <p className="text-body-md text-on-surface-variant">Información de contactos no disponible</p>
            </div>
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">Facturas Recientes</h3>
              <p className="text-body-md text-on-surface-variant">Sin facturas registradas</p>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <h3 className="text-headline-md text-on-surface mb-4">Notas</h3>
            <p className="text-body-md text-on-surface-variant">—</p>
          </div>
        </div>
      </PageLayout>
    </>
  );
}
