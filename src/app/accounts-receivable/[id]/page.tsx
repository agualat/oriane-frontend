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
import { invoicesApi } from "@/lib/services";
import type { Invoice } from "@/lib/types";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function AccountsReceivableDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { data, loading, error } = useData(() => invoicesApi.list(), []);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("transferencia");

  const invItem = data?.invoices?.find((inv: Invoice) => inv.id === id);
  const ar = invItem
    ? {
        id: `AR-${String(invItem.id).padStart(3, "0")}`,
        customer: invItem.customer?.name ?? "—",
        contact: "—",
        invoice: String(invItem.invoice_number),
        invoiceDate: invItem.date
          ? new Date(invItem.date).toLocaleDateString("es-EC", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "—",
        dueDate: invItem.date
          ? new Date(invItem.date).toLocaleDateString("es-EC", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "—",
        amount: invItem.total,
        paid: 0,
        balance: invItem.total,
        status: invItem.status,
        paymentTerms: "—",
        notes: "",
        payments: [] as { amount: number; date: string }[],
        timeline: [
          {
            date: invItem.created_at
              ? new Date(invItem.created_at).toLocaleDateString("es-EC", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "—",
            action: "Factura registrada",
            user: "Sistema",
          },
        ],
      }
    : null;

  const handleRegisterPayment = async () => {
    const amount = Number(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      alert("Ingrese un monto válido");
      return;
    }
    try {
      await invoicesApi.addPayment(id, { amount, method: paymentMethod });
      setShowPaymentModal(false);
      alert("Cobro registrado exitosamente");
      router.refresh();
    } catch {
      alert("Error al registrar el cobro");
    }
  };

  const handleEdit = () => {
    alert("Funcionalidad de edición en desarrollo");
  };

  const handleViewInvoice = () => {
    router.push(`/sales/invoices/${id}`);
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar cuentas por cobrar..." />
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
        <Navbar searchPlaceholder="Buscar cuentas por cobrar..." />
        <PageLayout>
          <div className="flex items-center justify-center h-64">
            <p className="text-body-md text-error-red">Error: {error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  if (!ar) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar cuentas por cobrar..." />
        <PageLayout>
          <div className="flex items-center justify-center h-64">
            <p className="text-body-md text-on-surface-variant">Cuenta por cobrar no encontrada</p>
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
      <Navbar searchPlaceholder="Buscar cuentas por cobrar..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/accounts-receivable" className="hover:text-primary transition-colors">Cuentas por Cobrar</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">{ar.id}</span>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-headline-lg text-on-surface">{ar.id}</h2>
                  <Badge variant={statusVariant[ar.status] ?? "neutral"}>
                    {statusLabel[ar.status] ?? ar.status}
                  </Badge>
                </div>
                <p className="text-body-md text-on-surface-variant mt-2">
                  Cliente: <span className="text-on-surface font-medium">{ar.customer}</span>
                </p>
                <p className="text-body-md text-on-surface-variant">
                  Factura: {ar.invoice} · {ar.invoiceDate} · Vence: {ar.dueDate}
                </p>
                <p className="text-body-md text-on-surface-variant">Contacto: {ar.contact}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-label-sm text-on-surface-variant">Saldo Pendiente</span>
                <span className="text-headline-lg text-success-green">{formatCurrency(ar.balance)}</span>
                <span className="text-label-sm text-on-surface-variant">Total: {formatCurrency(ar.amount)}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
              <Button variant="primary" size="sm" className="gap-2" onClick={() => { setPaymentAmount(String(ar?.balance ?? "0")); setPaymentMethod("transferencia"); setShowPaymentModal(true); }}>
                <span className="material-symbols-outlined text-body-md">payments</span>
                Registrar Cobro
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
                { label: "Términos", value: ar.paymentTerms },
                { label: "Total", value: formatCurrency(ar.amount) },
                { label: "Cobrado", value: formatCurrency(ar.paid) },
                { label: "Saldo", value: formatCurrency(ar.balance) },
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
              {ar.payments.length === 0 ? (
                <p className="text-body-md text-on-surface-variant">Sin pagos registrados</p>
              ) : (
                <div className="space-y-3">
                  {ar.payments.map((p, i) => (
                    <div key={i} className="flex justify-between items-center p-4 rounded-lg border border-border-subtle">
                      <div>
                        <p className="text-body-md text-on-surface">{formatCurrency(p.amount)}</p>
                        <p className="text-label-sm text-on-surface-variant">{p.date}</p>
                      </div>
                      <Badge variant="success">Cobrado</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">Historial</h3>
              <div className="space-y-3">
                {ar.timeline.map((event, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-2 h-2 rounded-full ${i === ar.timeline.length - 1 ? "bg-primary-container" : "bg-outline"}`} />
                      {i < ar.timeline.length - 1 && <div className="w-px h-full bg-border-subtle mt-2" />}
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
            <p className="text-body-md text-on-surface-variant">{ar.notes || "Sin notas"}</p>
          </div>
        </div>

        <Modal open={showPaymentModal} onClose={() => setShowPaymentModal(false)} title="Registrar Cobro">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Monto del cobro</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Método de cobro</label>
              <select
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="transferencia">Transferencia</option>
                <option value="efectivo">Efectivo</option>
                <option value="cheque">Cheque</option>
              </select>
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" onClick={() => setShowPaymentModal(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={handleRegisterPayment}>Registrar Cobro</Button>
            </div>
          </div>
        </Modal>
      </PageLayout>
    </>
  );
}
