"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { useData } from "@/hooks/useData";
import { suppliersApi } from "@/lib/services";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function SupplierDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { data: response, loading, error } = useData(() => suppliersApi.get(id), [id]);
  const supplier = response?.supplier;

  const handleNewOrder = () => {
    router.push("/purchase-orders");
  };

  const handleEdit = () => {
    alert("Funcionalidad de edición próximamente");
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar proveedores..." />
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
        <Navbar searchPlaceholder="Buscar proveedores..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-error-red">{error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar proveedores..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/suppliers" className="hover:text-primary transition-colors">Proveedores</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">{supplier?.name ?? "—"}</span>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-headline-lg text-on-surface">{supplier?.name ?? "—"}</h2>
                  <Badge variant="success">Activo</Badge>
                </div>
                <p className="text-body-md text-on-surface-variant mt-2">RUC: {supplier?.ruc ?? "—"}</p>
                <p className="text-body-md text-on-surface-variant">{supplier?.email ?? "—"} · {supplier?.phone ?? "—"}</p>
                <p className="text-body-md text-on-surface-variant">{supplier?.address ?? "—"}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-label-sm text-on-surface-variant">Total Compras</span>
                <span className="text-headline-lg text-primary-container">—</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
              <Button variant="primary" size="sm" className="gap-2" onClick={handleNewOrder}>
                <span className="material-symbols-outlined text-body-md">shopping_cart</span>
                Nueva Orden de Compra
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleEdit}>
                <span className="material-symbols-outlined text-body-md">edit</span>
                Editar
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border-subtle">
              {[
                { label: "Términos de Pago", value: "—" },
                { label: "Pendiente", value: "—" },
                { label: "Órdenes", value: "—" },
                { label: "Teléfono", value: supplier?.phone ?? "—" },
              ].map((i) => (
                <div key={i.label}>
                  <p className="text-label-sm text-on-surface-variant">{i.label}</p>
                  <p className="text-body-md text-on-surface font-medium">{i.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">Contactos</h3>
              <p className="text-body-md text-on-surface-variant">Información de contactos no disponible</p>
            </div>
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">Órdenes Recientes</h3>
              <p className="text-body-md text-on-surface-variant">Sin órdenes registradas</p>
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
