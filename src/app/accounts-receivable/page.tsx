"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { Modal } from "@/components/ui/Modal";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { StatCard } from "@/components/ui/StatCard";
import { invoicesApi } from "@/lib/services";
import { useData } from "@/hooks/useData";

const statusBadge: Record<string, { label: string; variant: "neutral" | "success" | "warning" | "error" }> = {
  pending: { label: "Pendiente", variant: "neutral" },
  paid: { label: "Pagada", variant: "success" },
  partial: { label: "Parcial", variant: "warning" },
  overdue: { label: "Vencida", variant: "error" },
};

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function AccountsReceivablePage() {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState<any>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split("T")[0]);
  const [paymentMethod, setPaymentMethod] = useState("transfer");

  const { data, loading, error, refetch } = useData(() => invoicesApi.list(), []);
  const allInvoices = data?.invoices || [];
  const receivables = allInvoices.filter((inv: any) => inv.status !== "paid" && inv.status !== "cancelled");

  function getStatus(row: any): "pending" | "paid" | "partial" | "overdue" {
    if (row.status === "paid") return "paid";
    if (row.status === "partial" || (row.total && row.paid > 0)) return "partial";
    return "pending";
  }

  async function handleAddPayment(invoiceId: number) {
    try {
      await invoicesApi.addPayment(invoiceId, {
        payment_date: paymentDate,
        method: paymentMethod,
        amount: 0, // would need a per-invoice amount input
      });
      setShowModal(false);
      refetch();
      alert("Pago registrado");
    } catch { alert("Error al registrar pago"); }
  }

  async function handleDeleteInvoice(id: number) {
    if (!confirm("¿Está seguro de anular esta factura?")) return;
    try {
      await invoicesApi.delete(id);
      refetch();
      alert("Documento anulado");
    } catch { alert("Error al anular documento"); }
  }

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar cuentas por cobrar..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Cuentas por Cobrar</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Gestión de cobros pendientes a clientes</p>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => setShowModal(true)}>
              <span className="material-symbols-outlined text-body-md">payments</span>
              Cobro Múltiple
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <StatCard label="Pendientes" value={receivables.filter((r: any) => getStatus(r) === "pending").length.toString()} />
            <StatCard label="Pagadas" value={allInvoices.filter((r: any) => r.status === "paid").length.toString()} circleColor="bg-success-green/15" textColor="text-success-green" />
            <StatCard label="Total Pendiente" value={formatCurrency(receivables.reduce((s: number, r: any) => s + (r.total || 0) - (r.paid || 0), 0))} circleColor="bg-primary-container/30" textColor="text-primary-container" />
            <StatCard label="Total Facturado" value={formatCurrency(allInvoices.reduce((s: number, r: any) => s + (r.total || 0), 0))} circleColor="bg-secondary-container" />
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">#</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Cliente</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Factura</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Fecha</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Vence</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Total</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Cobrado</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Saldo</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={10} className="p-8 text-center text-on-surface-variant">Cargando facturas...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={10} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {!loading && !error && receivables.map((ar: any) => {
                    const total = ar.total || 0;
                    const paid = ar.paid || 0;
                    const balance = total - paid;
                    const st = getStatus(ar);
                    return (
                      <tr key={ar.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => router.push(`/accounts-receivable/${ar.id}`)}>
                        <td className="p-4">
                          <span className="text-primary-container font-medium">AR-{String(ar.id).padStart(6, "0")}</span>
                        </td>
                        <td className="p-4 text-on-surface font-medium">{ar.customer_name || `Cliente #${ar.customer_id}`}</td>
                        <td className="p-4 text-on-surface-variant">{ar.invoice_number || `FAC-${ar.id}`}</td>
                        <td className="p-4 text-on-surface-variant">{ar.date?.split("T")[0] || "—"}</td>
                        <td className="p-4 text-on-surface-variant">{ar.due_date?.split("T")[0] || "—"}</td>
                        <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(total)}</td>
                        <td className="p-4 text-right text-on-surface">{formatCurrency(paid)}</td>
                        <td className="p-4 text-right text-on-surface font-semibold">{formatCurrency(balance)}</td>
                        <td className="p-4"><Badge variant={statusBadge[st].variant}>{statusBadge[st].label}</Badge></td>
                        <td className="p-4 text-right">
                          <DropdownMenu
                            trigger={
                              <button className="text-on-surface-variant hover:text-primary transition-colors" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
                                <span className="material-symbols-outlined text-body-lg">more_vert</span>
                              </button>
                            }
                            items={[
                              { label: "Ver detalle", icon: "visibility", onClick: () => router.push(`/accounts-receivable/${ar.id}`) },
                              { label: "Registrar pago", icon: "payments", onClick: () => {
                                setSelectedInvoiceForPayment(ar);
                                setPaymentAmount(String(ar.balance || ""));
                                setShowPaymentModal(true);
                              } },
                              { label: "Anular", icon: "block", onClick: () => handleDeleteInvoice(ar.id), danger: true },
                            ]}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </PageLayout>

      <Modal open={showPaymentModal} onClose={() => { setShowPaymentModal(false); setSelectedInvoiceForPayment(null); }} title="Registrar Pago">
        <div className="flex flex-col gap-4">
          <p className="text-body-md text-on-surface-variant">
            Factura: <strong>{selectedInvoiceForPayment?.invoice_number || `FAC-${selectedInvoiceForPayment?.id}`}</strong>
          </p>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1">Monto a registrar</label>
            <input
              className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
              type="number"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              placeholder="0.00"
            />
          </div>
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="secondary" size="sm" onClick={() => { setShowPaymentModal(false); setSelectedInvoiceForPayment(null); }}>Cancelar</Button>
            <Button variant="primary" size="sm" onClick={async () => {
              if (!selectedInvoiceForPayment || !paymentAmount) return;
              try {
                await invoicesApi.addPayment(selectedInvoiceForPayment.id, { amount: parseFloat(paymentAmount), payment_date: new Date().toISOString().split("T")[0], method: "transfer" });
                setShowPaymentModal(false);
                setSelectedInvoiceForPayment(null);
                refetch();
                alert("Pago registrado");
              } catch { alert("Error al registrar pago"); }
            }}>Registrar Pago</Button>
          </div>
        </div>
      </Modal>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Cobro Múltiple">
          <div className="flex flex-col gap-4">
            <p className="text-body-md text-on-surface-variant">Selecciona las facturas a cobrar y registra los pagos de forma masiva.</p>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Fecha de cobro</label>
              <input
                className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Método de pago</label>
              <select
                className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="transfer">Transferencia</option>
                <option value="cash">Efectivo</option>
                <option value="check">Cheque</option>
                <option value="card">Tarjeta</option>
              </select>
            </div>
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="secondary" size="sm" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button variant="primary" size="sm" onClick={() => { setShowModal(false); alert("Seleccione facturas individuales para procesar pagos"); }}>Procesar Cobros</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
