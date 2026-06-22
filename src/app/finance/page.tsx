"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { StatCard } from "@/components/ui/StatCard";
import { useData } from "@/hooks/useData";
import { expensesApi, cashMovementsApi, bankAccountsApi } from "@/lib/services";

export default function FinancePage() {
  const router = useRouter();
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [submittingExpense, setSubmittingExpense] = useState(false);
  const [expenseMessage, setExpenseMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [submittingTransfer, setSubmittingTransfer] = useState(false);
  const [transferMessage, setTransferMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState("");
  const [transferFrom, setTransferFrom] = useState("");
  const [transferTo, setTransferTo] = useState("");
  const [transferAmount, setTransferAmount] = useState("");

  const { data: accData } = useData(() => bankAccountsApi.list(), []);
  const { data: movData, refetch: movRefetch } = useData(() => cashMovementsApi.list(), []);

  const accounts = accData?.bank_accounts || [];
  const movements = movData?.cash_movements || [];
  const bankBalance = accounts.filter((a: any) => a.type === "bank").reduce((s: number, a: any) => s + (a.balance || 0), 0);
  const cashBalance = accounts.filter((a: any) => a.type === "cash").reduce((s: number, a: any) => s + (a.balance || 0), 0);
  const pendingReconciliations = movements.filter((m: any) => !m.is_reconciled).length;
  const pendingAccounts = new Set(movements.filter((m: any) => !m.is_reconciled).map((m: any) => m.bank_account_id)).size;

  const handleSaveExpense = async () => {
    if (!expenseTitle || !expenseAmount || !expenseDate) {
      setExpenseMessage({ type: "error", text: "Todos los campos son obligatorios" });
      return;
    }
    setSubmittingExpense(true);
    setExpenseMessage(null);
    try {
      await expensesApi.create({
        title: expenseTitle,
        items: [{ category: "general", date: expenseDate, description: expenseTitle, amount: parseFloat(expenseAmount) || 0 }],
      });
      setExpenseMessage({ type: "success", text: "Gasto registrado exitosamente" });
      setExpenseTitle(""); setExpenseAmount(""); setExpenseDate("");
      setTimeout(() => { setShowExpenseModal(false); setExpenseMessage(null); }, 1000);
    } catch {
      setExpenseMessage({ type: "error", text: "Error al registrar gasto" });
    } finally {
      setSubmittingExpense(false);
    }
  }

  const handleTransfer = async () => {
    if (!transferFrom || !transferTo || !transferAmount) {
      setTransferMessage({ type: "error", text: "Todos los campos son obligatorios" });
      return;
    }
    setSubmittingTransfer(true);
    setTransferMessage(null);
    try {
      await cashMovementsApi.create({
        bank_account_id: parseInt(transferFrom),
        movement_date: new Date().toISOString().split("T")[0],
        type: "transfer",
        amount: parseFloat(transferAmount) || 0,
        description: `Transferencia a cuenta ${transferTo}`,
      });
      setTransferMessage({ type: "success", text: "Transferencia realizada exitosamente" });
      setTransferFrom(""); setTransferTo(""); setTransferAmount("");
      movRefetch();
      setTimeout(() => { setShowTransferModal(false); setTransferMessage(null); }, 1000);
    } catch {
      setTransferMessage({ type: "error", text: "Error al realizar transferencia" });
    } finally {
      setSubmittingTransfer(false);
    }
  }

  async function handleDeleteMovement(id: number) {
    if (!confirm("¿Está seguro de anular este movimiento?")) return;
    try {
      await cashMovementsApi.delete(id);
      movRefetch();
      alert("Movimiento anulado");
    } catch { alert("Error al anular movimiento"); }
  }
  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar movimientos, cuentas..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface mb-2">Gestión de Finanzas</h2>
              <p className="text-body-md text-on-surface-variant">Resumen de liquidez, cuentas bancarias y flujo de caja.</p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="secondary" size="sm" onClick={() => setShowExpenseModal(true)}>
                <span className="material-symbols-outlined text-body-md">receipt_long</span>
                Registrar Gasto
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setShowTransferModal(true)}>
                <span className="material-symbols-outlined text-body-md">swap_horiz</span>
                Transferencia
              </Button>
              <Link href="/finance/reconciliation">
                <Button variant="primary" size="sm">
                  <span className="material-symbols-outlined text-body-md">add</span>
                  Nueva Conciliación
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard
              label="Saldo en Bancos"
              value={`$${bankBalance.toLocaleString("es-EC", { minimumFractionDigits: 2 })}`}
              circleColor="bg-secondary-container"
              href="/bank-accounts"
            >
              <span className="text-label-sm text-on-surface-variant font-normal">
                {accounts.filter((a: any) => a.type === "bank").length} cuenta(s)
              </span>
            </StatCard>
            <StatCard
              label="Efectivo en Caja"
              value={`$${cashBalance.toLocaleString("es-EC", { minimumFractionDigits: 2 })}`}
              href="/finance"
            >
              <span className="text-label-sm text-on-surface-variant font-normal">
                {accounts.filter((a: any) => a.type === "cash").length} caja(s)
              </span>
            </StatCard>
            <StatCard
              label="Conciliaciones Pend."
              value={String(pendingReconciliations)}
              circleColor="bg-error-container"
              textColor="text-on-surface"
              href="/finance/reconciliation"
            >
              <span className={pendingReconciliations > 0 ? "text-error text-label-sm font-medium" : "text-label-sm text-on-surface-variant"}>
                {pendingReconciliations > 0 ? `Atención requerida en ${pendingAccounts} cuenta(s)` : "Sin pendientes"}
              </span>
            </StatCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-surface-container-lowest border border-border-subtle rounded-lg flex flex-col">
              <div className="p-4 border-b border-border-subtle flex justify-between items-center bg-surface-gray rounded-t-lg">
                <h3 className="text-label-caps text-on-surface uppercase">Cuentas Bancarias</h3>
                <button className="text-on-surface-variant hover:text-primary transition-colors">
                  <span className="material-symbols-outlined text-body-lg">filter_list</span>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {accounts.map((acc: any) => (
                  <Link key={acc.id} href={`/bank-accounts/${acc.id}`} className="block p-4 border-b border-border-subtle hover:bg-surface-container-lowest transition-colors cursor-pointer group">
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-body-md font-medium text-on-surface">{acc.name}</div>
                      <div className="text-body-md font-semibold text-on-surface">{acc.balance ? `$${Number(acc.balance).toFixed(2)}` : "—"}</div>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="text-label-sm text-on-surface-variant">{acc.bank_name || acc.type || "—"}</div>
                      <div className="text-label-sm text-success-green flex items-center gap-2">
                        <span className="material-symbols-outlined text-body-md">check_circle</span>
                        Activa
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              <div className="p-4 border-t border-border-subtle text-center">
                <Link href="/bank-accounts" className="text-body-md text-primary font-medium hover:underline">Ver todas las cuentas</Link>
              </div>
            </div>

            <div className="lg:col-span-2 bg-surface-container-lowest border border-border-subtle rounded-lg flex flex-col">
              <div className="p-4 border-b border-border-subtle flex justify-between items-center bg-surface-gray rounded-t-lg">
                <h3 className="text-label-caps text-on-surface uppercase">Últimos Movimientos de Caja</h3>
                <div className="flex gap-2">
                  <button onClick={() => {}} className="flex items-center gap-2 px-2 py-2 bg-surface-container-lowest border border-border-subtle rounded-lg text-on-surface-variant text-label-sm hover:bg-surface-gray transition-colors">
                    <span className="material-symbols-outlined text-body-md">calendar_today</span>
                    Este Mes
                  </button>
                  <button onClick={() => {}} className="flex items-center gap-2 px-2 py-2 bg-surface-container-lowest border border-border-subtle rounded-lg text-on-surface-variant text-label-sm hover:bg-surface-gray transition-colors">
                    <span className="material-symbols-outlined text-body-md">filter_alt</span>
                    Filtros
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border-subtle text-label-caps text-on-surface-variant">
                      <th className="p-4">Fecha</th>
                      <th className="p-4">Descripción</th>
                      <th className="p-4">Categoría</th>
                      <th className="p-4 text-right">Monto</th>
                      <th className="p-4">Estado</th>
                      <th className="p-4 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="text-table-data">
                    {movements.map((m: any) => (
                      <tr key={m.id} className="border-b border-border-subtle hover:bg-surface-container-lowest transition-colors group cursor-pointer" onClick={() => router.push("/finance/statement")}>
                        <td className="p-4 text-on-surface-variant">{m.movement_date?.split("T")[0] || "—"}</td>
                        <td className="p-4 font-medium text-on-surface">{m.description || "—"}</td>
                        <td className="p-4 text-on-surface-variant">{m.type || "—"}</td>
                        <td className={`p-4 text-right font-medium ${Number(m.amount) >= 0 ? "text-success-green" : "text-error-red"}`}>
                          {m.amount ? `${Number(m.amount) >= 0 ? "+" : ""}$${Math.abs(Number(m.amount)).toFixed(2)}` : "—"}
                        </td>
                        <td className="p-4">
                          <Badge variant="info">Registrado</Badge>
                        </td>
                        <td className="p-4 text-right">
                          <DropdownMenu
                            trigger={
                              <button className="text-outline opacity-0 group-hover:opacity-100 hover:text-primary transition-all" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
                                <span className="material-symbols-outlined text-body-lg">more_vert</span>
                              </button>
                            }
                            items={[
                              { label: "Ver detalle", icon: "visibility", onClick: () => router.push("/finance/statement") },
                              { label: "Editar", icon: "edit", onClick: () => alert("Editar movimiento…") },
                              { label: "Anular", icon: "block", onClick: () => handleDeleteMovement(m.id), danger: true },
                            ]}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-4 border-t border-border-subtle flex justify-between items-center bg-surface-gray rounded-b-lg">
                <span className="text-label-sm text-on-surface-variant">Mostrando {movements.length} de {movements.length} movimientos</span>
                <div className="flex gap-2">
                  <button className="p-2 text-on-surface-variant hover:text-primary disabled:opacity-50" disabled>
                    <span className="material-symbols-outlined text-body-lg">chevron_left</span>
                  </button>
                  <button className="p-2 text-on-surface-variant hover:text-primary">
                    <span className="material-symbols-outlined text-body-lg">chevron_right</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </PageLayout>

      <Modal open={showExpenseModal} onClose={() => { setShowExpenseModal(false); setExpenseMessage(null); }} title="Registrar Gasto">
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1">Título</label>
            <Input placeholder="Nombre del gasto" value={expenseTitle} onChange={(e) => setExpenseTitle(e.target.value)} />
          </div>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1">Monto</label>
            <Input type="number" placeholder="0.00" value={expenseAmount} onChange={(e) => setExpenseAmount(e.target.value)} />
          </div>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1">Fecha</label>
            <Input type="date" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} />
          </div>
          {expenseMessage && (
            <p className={`text-body-md ${expenseMessage.type === "success" ? "text-success-green" : "text-error-red"}`}>{expenseMessage.text}</p>
          )}
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="secondary" size="sm" type="button" onClick={() => { setShowExpenseModal(false); setExpenseMessage(null); }}>Cancelar</Button>
            <Button variant="primary" size="sm" type="button" onClick={handleSaveExpense} disabled={submittingExpense}>{submittingExpense ? "Guardando..." : "Guardar"}</Button>
          </div>
        </div>
      </Modal>

      <Modal open={showTransferModal} onClose={() => { setShowTransferModal(false); setTransferMessage(null); }} title="Transferencia entre Cuentas">
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1">Desde</label>
            <select
              className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
              value={transferFrom}
              onChange={(e) => setTransferFrom(e.target.value)}
            >
              <option value="">Seleccionar cuenta origen</option>
              <option value="1">Banco Pichincha</option>
              <option value="2">Banco Guayaquil</option>
              <option value="3">Produbanco</option>
            </select>
          </div>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1">Hacia</label>
            <select
              className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
              value={transferTo}
              onChange={(e) => setTransferTo(e.target.value)}
            >
              <option value="">Seleccionar cuenta destino</option>
              <option value="1">Banco Pichincha</option>
              <option value="2">Banco Guayaquil</option>
              <option value="3">Produbanco</option>
            </select>
          </div>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1">Monto</label>
            <Input type="number" placeholder="0.00" value={transferAmount} onChange={(e) => setTransferAmount(e.target.value)} />
          </div>
          {transferMessage && (
            <p className={`text-body-md ${transferMessage.type === "success" ? "text-success-green" : "text-error-red"}`}>{transferMessage.text}</p>
          )}
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="secondary" size="sm" type="button" onClick={() => { setShowTransferModal(false); setTransferMessage(null); }}>Cancelar</Button>
            <Button variant="primary" size="sm" type="button" onClick={handleTransfer} disabled={submittingTransfer}>{submittingTransfer ? "Transfiriendo..." : "Transferir"}</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
