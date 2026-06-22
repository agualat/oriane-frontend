"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { useData } from "@/hooks/useData";
import { expensesApi } from "@/lib/services";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function ExpenseDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const { data: response, loading, error, refetch } = useData(() => expensesApi.get(id), [id]);
  const expense = response?.data;

  const handleApprove = async () => {
    try {
      await expensesApi.updateStatus(id, { status: "approved" });
      alert("Gasto aprobado correctamente");
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al aprobar el gasto");
    }
  };

  const handleReject = async () => {
    try {
      await expensesApi.updateStatus(id, { status: "rejected" });
      alert("Gasto rechazado");
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al rechazar el gasto");
    }
  };

  const handleReimburse = async () => {
    try {
      await expensesApi.updateStatus(id, { status: "reimbursed" });
      alert("Gasto reembolsado correctamente");
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al reembolsar el gasto");
    }
  };

  const handleEdit = () => {
    alert("Funcionalidad de edición próximamente");
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar gastos..." />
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
        <Navbar searchPlaceholder="Buscar gastos..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-error-red">{error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  const statusBadge = (status: string) => {
    switch (status) {
      case "approved": return "success";
      case "rejected": return "error";
      case "paid":
      case "reimbursed": return "success";
      default: return "neutral";
    }
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case "approved": return "Aprobado";
      case "rejected": return "Rechazado";
      case "paid": return "Pagado";
      case "reimbursed": return "Reembolsado";
      default: return "Pendiente";
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar gastos..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/expenses" className="hover:text-primary transition-colors">Gastos</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">{expense?.id ?? "—"}</span>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-headline-lg text-on-surface">{expense?.title ?? "—"}</h2>
                  <Badge variant={statusBadge(expense?.status ?? "pending")}>{statusLabel(expense?.status ?? "pending")}</Badge>
                </div>
                <p className="text-body-md text-on-surface-variant mt-2">
                  Categoría: <span className="text-on-surface font-medium">{expense?.items?.[0]?.category ?? "—"}</span>
                </p>
                <p className="text-body-md text-on-surface-variant">
                  Solicitante: {expense?.employee_name ?? expense?.created_by ?? "—"} · {expense?.items?.[0]?.category ?? "—"}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-headline-lg text-primary-container">{formatCurrency(expense?.total_amount ?? 0)}</span>
                <span className="text-label-sm text-on-surface-variant">{expense?.created_at ? new Date(expense.created_at).toLocaleDateString("es-EC") : "—"}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
              <Button variant="primary" size="sm" className="gap-2" onClick={handleApprove}>
                <span className="material-symbols-outlined text-body-md">check</span>
                Aprobar
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleReject}>
                <span className="material-symbols-outlined text-body-md">close</span>
                Rechazar
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleReimburse}>
                <span className="material-symbols-outlined text-body-md">payments</span>
                Reembolsar
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleEdit}>
                <span className="material-symbols-outlined text-body-md">edit</span>
                Editar
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border-subtle">
              {[
                { label: "Proveedor", value: expense?.items?.[0]?.notes ?? "—" },
                { label: "Factura", value: expense?.description ?? "—" },
                { label: "Monto", value: formatCurrency(expense?.items?.reduce((s, i) => s + i.amount, 0) ?? expense?.total_amount ?? 0) },
                { label: "IVA", value: "—" },
                { label: "Método de Pago", value: "—" },
                { label: "Departamento", value: expense?.items?.[0]?.category ?? "—" },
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
              <h3 className="text-headline-md text-on-surface mb-4">Cadena de Aprobación</h3>
              <div className="space-y-3">
                <p className="text-body-md text-on-surface-variant">Información de aprobación no disponible</p>
              </div>
            </div>
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">Historial</h3>
              <div className="space-y-3">
                <p className="text-body-md text-on-surface-variant">Sin historial disponible</p>
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <h3 className="text-headline-md text-on-surface mb-4">Notas</h3>
            <p className="text-body-md text-on-surface-variant">{expense?.description ?? "—"}</p>
          </div>
        </div>
      </PageLayout>
    </>
  );
}
