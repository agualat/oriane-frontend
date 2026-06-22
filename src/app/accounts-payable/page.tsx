"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { PageLayout } from "@/components/PageLayout";
import { accountsPayableApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import Link from "next/link";
import { useRouter } from "next/navigation";

const statusBadge: Record<string, { label: string; variant: "neutral" | "success" | "warning" | "error" }> = {
  pending: { label: "Pendiente", variant: "neutral" },
  paid: { label: "Pagada", variant: "success" },
  partial: { label: "Parcial", variant: "warning" },
  overdue: { label: "Vencida", variant: "error" },
};

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function AccountsPayablePage() {
  const router = useRouter();
  const { data, loading, error } = useData(() => accountsPayableApi.list(), []);

  const payables = data?.accounts_payable || [];
  const totalBalance = payables.reduce((s, p) => s + p.balance, 0);

  const [multiPayOpen, setMultiPayOpen] = useState(false);

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar cuentas por pagar..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Cuentas por Pagar</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Gestión de obligaciones con proveedores</p>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => setMultiPayOpen(true)}>
              <span className="material-symbols-outlined text-body-md">payments</span>
              Pago Múltiple
            </Button>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">#</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Proveedor</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Vence</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Total</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Saldo</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={7} className="p-8 text-center text-on-surface-variant">Cargando cuentas por pagar...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={7} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {payables.map((ap) => (
                    <tr key={ap.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => router.push(`/accounts-payable/${ap.id}`)}>
                      <td className="p-4">
                        <span className="text-primary-container font-medium">
                          AP-{String(ap.id).padStart(6, "0")}
                        </span>
                      </td>
                      <td className="p-4 text-on-surface font-medium">{ap.supplier_name || `Proveedor #${ap.supplier_id}`}</td>
                      <td className="p-4 text-on-surface-variant">{ap.due_date?.split("T")[0]}</td>
                      <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(ap.total)}</td>
                      <td className="p-4 text-right text-on-surface font-semibold">{formatCurrency(ap.balance)}</td>
                      <td className="p-4"><Badge variant={(statusBadge[ap.status] || statusBadge.pending).variant}>{(statusBadge[ap.status] || statusBadge.pending).label}</Badge></td>
                      <td className="p-4 text-right">
                        <span className="text-primary-container hover:underline text-label-sm">Ver</span>
                      </td>
                    </tr>
                  ))}
                  {!loading && !error && payables.length === 0 && (
                    <tr><td colSpan={7} className="p-8 text-center text-on-surface-variant">No hay cuentas por pagar</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <Modal open={multiPayOpen} onClose={() => setMultiPayOpen(false)} title="Pago Múltiple">
          <div className="flex flex-col gap-4">
            <div className="bg-surface-gray rounded-lg p-4">
              <p className="text-body-md text-on-surface-variant">
                Esta funcionalidad permite seleccionar varias cuentas por pagar y realizar un pago masivo en una sola transacción.
              </p>
              <p className="text-body-md text-on-surface-variant mt-2">
                Próximamente podrás seleccionar facturas, definir montos parciales y registrar pagos agrupados por proveedor o fecha.
              </p>
            </div>
            <div className="flex justify-end pt-2">
              <Button variant="primary" onClick={() => setMultiPayOpen(false)}>Entendido</Button>
            </div>
          </div>
        </Modal>
      </PageLayout>
    </>
  );
}
