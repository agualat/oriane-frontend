"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { useData } from "@/hooks/useData";
import { budgetApi } from "@/lib/services";
import { formatCurrency, formatDate } from "@/lib/utils";
import { BUDGET_STATUS, MONTHS, MONTH_KEYS } from "@/lib/constants";
import type { BudgetItem } from "@/lib/types";

// Extended item type to support optional account_code/account_name from API
interface BudgetItemDisplay extends BudgetItem {
  account_code?: string;
  account_name?: string;
}

const statusLabel = (status: string) => (BUDGET_STATUS[status] || BUDGET_STATUS.draft).label;
const statusVariant = (status: string) => (BUDGET_STATUS[status] || BUDGET_STATUS.draft).variant;

export default function BudgetDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const { data: response, loading, error, refetch } = useData(() => budgetApi.getVersion(id), [id]);
  const budget = response?.data ?? null;
  const items: BudgetItemDisplay[] = (budget?.items ?? []) as BudgetItemDisplay[];

  const [actionMsg, setActionMsg] = useState<{type:"success"|"error";text:string}|null>(null);

  const handleApprove = async () => {
    try {
      await budgetApi.updateVersionStatus(id, { status: "approved" });
      setActionMsg({type:"success", text: "Presupuesto aprobado correctamente"});
      setTimeout(() => setActionMsg(null), 2000);
      refetch();
    } catch {
      setActionMsg({type:"error", text: "Error al aprobar el presupuesto"});
    }
  };

  const handleClose = async () => {
    try {
      await budgetApi.updateVersionStatus(id, { status: "closed" });
      setActionMsg({type:"success", text: "Presupuesto cerrado correctamente"});
      setTimeout(() => setActionMsg(null), 2000);
      refetch();
    } catch {
      setActionMsg({type:"error", text: "Error al cerrar el presupuesto"});
    }
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar presupuestos..." />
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
        <Navbar searchPlaceholder="Buscar presupuestos..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-error-red">{error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  if (!budget) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar presupuestos..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-on-surface-variant">Presupuesto no encontrado</p>
          </div>
        </PageLayout>
      </>
    );
  }

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar presupuestos..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/budget" className="hover:text-primary transition-colors">Presupuesto</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">{budget?.name ?? "—"}</span>
          </div>

          {/* Status Message */}
          {actionMsg && (
            <div className={`px-4 py-3 rounded-lg text-body-md ${actionMsg.type === "success" ? "bg-success-green/10 text-success-green" : "bg-error-red/10 text-error-red"}`}>
              {actionMsg.text}
            </div>
          )}

          {/* Header */}
          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-headline-lg text-on-surface">{budget?.name ?? "—"}</h2>
                  <Badge variant={statusVariant(budget?.status ?? "draft")}>
                    {statusLabel(budget?.status ?? "draft")}
                  </Badge>
                </div>
                <p className="text-body-md text-on-surface-variant mt-2">
                  Año Fiscal: <span className="text-on-surface font-medium">{budget?.fiscal_year ?? "—"}</span>
                </p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
              {budget?.status === "draft" && (
                <Button variant="primary" size="sm" className="gap-2" onClick={handleApprove}>
                  <span className="material-symbols-outlined text-body-md">check</span>
                  Aprobar
                </Button>
              )}
              {budget?.status === "approved" && (
                <Button variant="secondary" size="sm" className="gap-2" onClick={handleClose}>
                  <span className="material-symbols-outlined text-body-md">lock</span>
                  Cerrar
                </Button>
              )}
            </div>

            {/* Detail grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4 pt-4 border-t border-border-subtle">
              <div>
                <p className="text-label-sm text-on-surface-variant">Descripción</p>
                <p className="text-body-md text-on-surface font-medium">{budget?.description || "—"}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Aprobado Por</p>
                <p className="text-body-md text-on-surface font-medium">{budget?.approved_by || "—"}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Creado el</p>
                <p className="text-body-md text-on-surface font-medium">
                  {formatDate(budget?.created_at)}
                </p>
              </div>
            </div>
          </div>

          {/* Items table */}
          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="p-4 border-b border-border-subtle bg-surface-gray">
              <h3 className="text-label-caps text-on-surface">Partidas Presupuestarias</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[900px]">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant whitespace-nowrap">Código</th>
                    <th className="p-4 text-label-caps text-on-surface-variant whitespace-nowrap">Cuenta</th>
                    {MONTHS.map((m) => (
                      <th key={m} className="p-4 text-label-caps text-on-surface-variant text-right whitespace-nowrap">{m}</th>
                    ))}
                    <th className="p-4 text-label-caps text-on-surface-variant text-right whitespace-nowrap">Total Anual</th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={15} className="p-8 text-center text-on-surface-variant">
                        No hay partidas presupuestarias asignadas
                      </td>
                    </tr>
                  ) : items.map((item) => (
                    <tr key={item.id} className="border-b border-border-subtle hover:bg-surface-gray/30 transition-colors">
                      <td className="p-4 text-primary-container font-medium whitespace-nowrap">
                        {item.account_code || `#${item.account_id}`}
                      </td>
                      <td className="p-4 text-on-surface font-medium whitespace-nowrap">
                        {item.account_name || `Cuenta #${item.account_id}`}
                      </td>
                      {MONTH_KEYS.map((key) => (
                        <td key={key} className="p-4 text-right text-on-surface-variant whitespace-nowrap">
                          {formatCurrency(item[key] as number)}
                        </td>
                      ))}
                      <td className="p-4 text-right text-on-surface font-medium whitespace-nowrap">
                        {formatCurrency(item.annual_total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                {items.length > 0 && (
                  <tfoot className="text-table-data">
                    <tr className="border-t border-border-subtle bg-surface-gray/30">
                      <td colSpan={2} className="p-4 text-right text-label-caps text-on-surface-variant">Totales</td>
                      {MONTH_KEYS.map((key) => {
                        const total = items.reduce((sum, item) => sum + (item[key] as number), 0);
                        return (
                          <td key={key} className="p-4 text-right text-on-surface font-medium whitespace-nowrap">
                            {formatCurrency(total)}
                          </td>
                        );
                      })}
                      <td className="p-4 text-right text-on-surface font-medium whitespace-nowrap">
                        {formatCurrency(items.reduce((sum, item) => sum + item.annual_total, 0))}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </div>
      </PageLayout>
    </>
  );
}
