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
import { accountsPayableApi } from "@/lib/services";
import type { AccountsPayable } from "@/lib/types";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function AccountsPayableDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { data, loading, error } = useData(() => accountsPayableApi.list(), []);
  const [showPayModal, setShowPayModal] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("transferencia");

  const apItem = data?.accounts_payable?.find((ap: AccountsPayable) => ap.id === id);
  const ap = apItem
    ? {
        id: `AP-${String(apItem.id).padStart(3, "0")}`,
        supplier: apItem.supplier_name ?? "—",
        contact: "—",
        invoice: apItem.purchase_order_id ? `PO-${apItem.purchase_order_id}` : "—",
        invoiceDate: apItem.created_at
          ? new Date(apItem.created_at).toLocaleDateString("es-EC", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "—",
        dueDate: apItem.due_date
          ? new Date(apItem.due_date).toLocaleDateString("es-EC", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "—",
        amount: apItem.total,
        paid: apItem.total - apItem.balance,
        balance: apItem.balance,
        status: apItem.status,
        paymentTerms: "—",
        notes: "",
        payments: [] as { amount: number; date: string }[],
        timeline: [
          {
            date: apItem.created_at
              ? new Date(apItem.created_at).toLocaleDateString("es-EC", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "—",
            action: "Cuenta por pagar registrada",
            user: "Sistema",
          },
        ],
      }
    : null;

  const handlePay = async () => {
    const amount = Number(payAmount);
    if (isNaN(amount) || amount <= 0) {
      alert("Ingrese un monto válido");
      return;
    }
    try {
      await accountsPayableApi.createPayment(id, { amount, method: payMethod });
      setShowPayModal(false);
      alert("Pago registrado exitosamente");
      router.refresh();
    } catch {
      alert("Error al registrar el pago");
    }
  };

  const handleEdit = () => {
    alert("Funcionalidad de edición en desarrollo");
  };

  const handleViewInvoice = () => {
    if (apItem?.purchase_order_id) {
      router.push(`/purchase-orders/${apItem.purchase_order_id}`);
    } else {
      alert("No hay factura asociada");
    }
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar cuentas por pagar..." />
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
        <Navbar searchPlaceholder="Buscar cuentas por pagar..." />
        <PageLayout>
          <div className="flex items-center justify-center h-64">
            <p className="text-body-md text-error-red">Error: {error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  if (!ap) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar cuentas por pagar..." />
        <PageLayout>
          <div className="flex items-center justify-center h-64">
            <p className="text-body-md text-on-surface-variant">Cuenta por pagar no encontrada</p>
          </div>
        </PageLayout>
      </>
    );
  }

  const statusLabel: Record<string, string> = {
    pending: "Pendiente",
    paid: "Pagado",
    partial: "Parcial",
    overdue: "Vencido",
  };

  const statusVariant: Record<string, "success" | "error" | "warning" | "info" | "neutral"> = {
    pending: "neutral",
    paid: "success",
    partial: "warning",
    overdue: "error",
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar cuentas por pagar..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/accounts-payable" className="hover:text-primary transition-colors">Cuentas por Pagar</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">{ap.id}</span>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-headline-lg text-on-surface">{ap.id}</h2>
                  <Badge variant={statusVariant[ap.status] ?? "neutral"}>
                    {statusLabel[ap.status] ?? ap.status}
                  </Badge>
                </div>
                <p className="text-body-md text-on-surface-variant mt-2">
                  Proveedor: <span className="text-on-surface font-medium">{ap.supplier}</span>
                </p>
                <p className="text-body-md text-on-surface-variant">
                  Factura: {ap.invoice} · {ap.invoiceDate} · Vence: {ap.dueDate}
                </p>
                <p className="text-body-md text-on-surface-variant">Contacto: {ap.contact}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-label-sm text-on-surface-variant">Saldo Pendiente</span>
                <span className="text-headline-lg text-error-red">{formatCurrency(ap.balance)}</span>
                <span className="text-label-sm text-on-surface-variant">Total: {formatCurrency(ap.amount)}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
              <Button variant="primary" size="sm" className="gap-2" onClick={() => { setPayAmount(String(ap?.balance ?? "0")); setPayMethod("transferencia"); setShowPayModal(true); }}>
                <span className="material-symbols-outlined text-body-md">payments</span>
                Pagar
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleEdit}>
                <span className="material-symbols-outlined text-body-md">edit</span>
                Editar
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleViewInvoice}>
                <span className="material-symbols-outlined text-body-md">description</span>
                Ver Factura
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border-subtle">
              {[
                { label: "Términos", value: ap.paymentTerms },
                { label: "Total", value: formatCurrency(ap.amount) },
                { label: "Pagado", value: formatCurrency(ap.paid) },
                { label: "Saldo", value: formatCurrency(ap.balance) },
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
              <h3 className="text-headline-md text-on-surface mb-4">Pagos</h3>
              {ap.payments.length === 0 ? (
                <p className="text-body-md text-on-surface-variant">Sin pagos registrados</p>
              ) : (
                <div className="space-y-3">
                  {ap.payments.map((p, i) => (
                    <div key={i} className="flex justify-between items-center p-4 rounded-lg border border-border-subtle">
                      <div>
                        <p className="text-body-md text-on-surface">{formatCurrency(p.amount)}</p>
                        <p className="text-label-sm text-on-surface-variant">{p.date}</p>
                      </div>
                      <Badge variant="success">Pagado</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">Historial</h3>
              <div className="space-y-3">
                {ap.timeline.map((event, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-2 h-2 rounded-full ${i === ap.timeline.length - 1 ? "bg-primary-container" : "bg-outline"}`} />
                      {i < ap.timeline.length - 1 && <div className="w-px h-full bg-border-subtle mt-2" />}
                    </div>
                    <div>
                      <p className="text-body-md text-on-surface">{event.action}</p>
                      <p className="text-label-sm text-on-surface-variant">{event.user} · {event.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <h3 className="text-headline-md text-on-surface mb-4">Notas</h3>
            <p className="text-body-md text-on-surface-variant">{ap.notes || "Sin notas"}</p>
          </div>
        </div>

        <Modal open={showPayModal} onClose={() => setShowPayModal(false)} title="Registrar Pago">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Monto a pagar</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="number"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Método de pago</label>
              <select
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value)}
              >
                <option value="transferencia">Transferencia</option>
                <option value="efectivo">Efectivo</option>
                <option value="cheque">Cheque</option>
              </select>
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" onClick={() => setShowPayModal(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={handlePay}>Pagar</Button>
            </div>
          </div>
        </Modal>
      </PageLayout>
    </>
  );
}
