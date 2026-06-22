"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { StatCard } from "@/components/ui/StatCard";
import { PageLayout } from "@/components/PageLayout";
import { useData } from "@/hooks/useData";
import { cashRegisterApi, bankAccountsApi } from "@/lib/services";
import type { CashRegisterClosing, BankAccount } from "@/lib/types";

const currency = (v: number) =>
  v.toLocaleString("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 2 });

function formatDate(d: string) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("es-EC", {
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit",
  });
}

function BadgeDiff({ diff }: { diff: number }) {
  const abs = Math.abs(diff);
  const variant = diff === 0 ? "success" : abs < 5 ? "warning" : "error";
  const label = diff === 0 ? "Exacto" : abs < 5 ? "Mínima" : "Diferencia";
  return <Badge variant={variant}>{label}</Badge>;
}

export default function CashRegisterPage() {
  const [openModal, setOpenModal] = useState(false);
  const [submittingOpen, setSubmittingOpen] = useState(false);
  const [openMessage, setOpenMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [closeModalId, setCloseModalId] = useState<number | null>(null);
  const [submittingClose, setSubmittingClose] = useState(false);
  const [closeMessage, setCloseMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [closeAccountName, setCloseAccountName] = useState("");

  // Open form fields
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [openingBalance, setOpeningBalance] = useState("");

  // Close form fields
  const [countedBalance, setCountedBalance] = useState("");
  const [closeNotes, setCloseNotes] = useState("");

  // History pagination
  const [histPage, setHistPage] = useState(1);
  const histLimit = 10;

  // Data
  const { data: statusData, loading: statusLoading, refetch: refetchStatus } = useData(
    () => cashRegisterApi.status(), [],
  );
  const { data: historyData, loading: histLoading, refetch: refetchHistory } = useData(
    () => cashRegisterApi.history({ page: histPage, limit: histLimit }), [histPage],
  );
  const { data: accountsData } = useData(
    () => bankAccountsApi.list(), [],
  );

  const openRegisters: CashRegisterClosing[] = statusData?.data ?? [];
  const closedRegisters: CashRegisterClosing[] = historyData?.data ?? [];
  const totalHistory = (historyData as any)?.pagination?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalHistory / histLimit));
  const cashAccounts: BankAccount[] = (accountsData?.bank_accounts ?? []).filter(
    (a: BankAccount) => a.type === "cash",
  );

  // Stat calculations
  const openCount = openRegisters.length;
  const thisMonthClosed = closedRegisters.filter((r) => {
    if (!r.closed_at) return false;
    const d = new Date(r.closed_at);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const totalDiff = thisMonthClosed.reduce((s, r) => s + r.difference, 0);

  // ── Actions ──

  const handleOpen = async () => {
    const id = parseInt(selectedAccountId, 10);
    const bal = parseFloat(openingBalance);
    if (!id || isNaN(bal)) {
      setOpenMessage({ type: "error", text: "Seleccione una cuenta e ingrese un saldo válido" });
      return;
    }
    setSubmittingOpen(true);
    setOpenMessage(null);
    try {
      await cashRegisterApi.open({ bank_account_id: id, opening_balance: bal });
      setOpenMessage({ type: "success", text: "Caja abierta exitosamente" });
      setSelectedAccountId("");
      setOpeningBalance("");
      refetchStatus();
      refetchHistory();
      setTimeout(() => { setOpenModal(false); setOpenMessage(null); }, 1000);
    } catch {
      setOpenMessage({ type: "error", text: "Error al abrir caja" });
    } finally {
      setSubmittingOpen(false);
    }
  }

  const handleClose = async () => {
    if (closeModalId === null) return;
    const bal = parseFloat(countedBalance);
    if (isNaN(bal)) {
      setCloseMessage({ type: "error", text: "Ingrese un saldo contado válido" });
      return;
    }
    setSubmittingClose(true);
    setCloseMessage(null);
    try {
      await cashRegisterApi.close(closeModalId, { counted_balance: bal, notes: closeNotes || undefined });
      setCloseMessage({ type: "success", text: "Caja cerrada exitosamente" });
      setCountedBalance("");
      setCloseNotes("");
      refetchStatus();
      refetchHistory();
      setTimeout(() => { setCloseModalId(null); setCloseMessage(null); }, 1000);
    } catch {
      setCloseMessage({ type: "error", text: "Error al cerrar caja" });
    } finally {
      setSubmittingClose(false);
    }
  }

  // ── Render ──

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar arqueos..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface mb-2">Caja / Arqueo</h2>
              <p className="text-body-md text-on-surface-variant">
                Gestión de apertura y cierre de caja, control de diferencias.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="primary" size="sm" onClick={() => setOpenModal(true)}>
                <span className="material-symbols-outlined text-body-md">add</span>
                Abrir Caja
              </Button>
            </div>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard
              label="Abiertas ahora"
              value={String(openCount)}
              circleColor="bg-primary-container/20"
              textColor="text-on-surface"
            >
              <span className="text-label-sm text-on-surface-variant font-normal">
                {openCount === 1 ? "1 caja abierta" : `${openCount} cajas abiertas`}
              </span>
            </StatCard>
            <StatCard
              label="Cierres del Mes"
              value={String(thisMonthClosed.length)}
              circleColor="bg-primary-container/20"
              textColor="text-on-surface"
            >
              <span className="text-label-sm text-on-surface-variant font-normal">
                {thisMonthClosed.length} arqueo(s) realizados
              </span>
            </StatCard>
            <StatCard
              label="Diferencia Total"
              value={currency(totalDiff)}
              circleColor={totalDiff === 0 ? "bg-success-green/10" : "bg-error-red/10"}
              textColor={totalDiff === 0 ? "text-on-surface" : "text-error-red"}
            >
              <span className="text-label-sm text-on-surface-variant font-normal">
                {totalDiff === 0 ? "Sin diferencias" : "Diferencias detectadas"}
              </span>
            </StatCard>
          </div>

          {/* Open Registers Table */}
          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg mb-8">
            <div className="p-4 border-b border-border-subtle flex justify-between items-center bg-surface-gray rounded-t-lg">
              <h3 className="text-label-caps text-on-surface uppercase">
                Cajas Abiertas
              </h3>
              {openCount > 0 && (
                <span className="text-label-sm text-on-surface-variant">
                  {openCount} registro(s)
                </span>
              )}
            </div>
            {statusLoading ? (
              <div className="p-8 text-center text-body-md text-on-surface-variant">
                Cargando...
              </div>
            ) : openRegisters.length === 0 ? (
              <div className="p-8 text-center text-body-md text-on-surface-variant">
                No hay cajas abiertas actualmente.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border-subtle text-label-caps text-on-surface-variant">
                      <th className="p-4">Cuenta</th>
                      <th className="p-4">Apertura</th>
                      <th className="p-4 text-right">Saldo Inicial</th>
                      <th className="p-4 text-right">Ventas</th>
                      <th className="p-4 text-right">Gastos</th>
                      <th className="p-4 text-right">Esperado</th>
                      <th className="p-4"></th>
                    </tr>
                  </thead>
                  <tbody className="text-table-data">
                    {openRegisters.map((reg) => (
                      <tr key={reg.id} className="border-b border-border-subtle hover:bg-surface-container-lowest transition-colors">
                        <td className="p-4 font-medium text-on-surface">
                          {reg.bank_account_name ?? `Cuenta #${reg.bank_account_id}`}
                        </td>
                        <td className="p-4 text-on-surface-variant">
                          {formatDate(reg.opened_at)}
                        </td>
                        <td className="p-4 text-right text-on-surface">
                          {currency(reg.opening_balance)}
                        </td>
                        <td className="p-4 text-right text-success-green">
                          +{currency(reg.cash_sales)}
                        </td>
                        <td className="p-4 text-right text-error-red">
                          -{currency(reg.cash_expenses)}
                        </td>
                        <td className="p-4 text-right font-medium text-on-surface">
                          {currency(reg.expected_balance)}
                        </td>
                        <td className="p-4 text-right">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setCloseModalId(reg.id);
                              setCloseAccountName(reg.bank_account_name ?? `Cuenta #${reg.bank_account_id}`);
                              setCountedBalance(String(reg.expected_balance));
                              setCloseNotes("");
                            }}
                          >
                            <span className="material-symbols-outlined text-body-md">check</span>
                            Cerrar Caja
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* History Section */}
          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg">
            <div className="p-4 border-b border-border-subtle flex justify-between items-center bg-surface-gray rounded-t-lg">
              <h3 className="text-label-caps text-on-surface uppercase">
                Historial de Arqueos
              </h3>
              <span className="text-label-sm text-on-surface-variant">
                {totalHistory} registro(s)
              </span>
            </div>
            {histLoading ? (
              <div className="p-8 text-center text-body-md text-on-surface-variant">
                Cargando...
              </div>
            ) : closedRegisters.length === 0 ? (
              <div className="p-8 text-center text-body-md text-on-surface-variant">
                No hay arqueos registrados.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border-subtle text-label-caps text-on-surface-variant">
                      <th className="p-4">Cuenta</th>
                      <th className="p-4">Apertura</th>
                      <th className="p-4">Cierre</th>
                      <th className="p-4 text-right">Esperado</th>
                      <th className="p-4 text-right">Contado</th>
                      <th className="p-4 text-right">Diferencia</th>
                      <th className="p-4">Estado</th>
                      <th className="p-4">Cerrado por</th>
                    </tr>
                  </thead>
                  <tbody className="text-table-data">
                    {closedRegisters.map((reg) => (
                      <tr key={reg.id} className="border-b border-border-subtle hover:bg-surface-container-lowest transition-colors">
                        <td className="p-4 font-medium text-on-surface">
                          {reg.bank_account_name ?? `Cuenta #${reg.bank_account_id}`}
                        </td>
                        <td className="p-4 text-on-surface-variant">
                          {formatDate(reg.opened_at)}
                        </td>
                        <td className="p-4 text-on-surface-variant">
                          {reg.closed_at ? formatDate(reg.closed_at) : "—"}
                        </td>
                        <td className="p-4 text-right text-on-surface">
                          {currency(reg.expected_balance)}
                        </td>
                        <td className="p-4 text-right text-on-surface">
                          {currency(reg.counted_balance)}
                        </td>
                        <td className="p-4 text-right font-medium">
                          <span className={reg.difference === 0 ? "text-success-green" : Math.abs(reg.difference) < 5 ? "text-warning" : "text-error-red"}>
                            {reg.difference >= 0 ? "+" : ""}{currency(reg.difference)}
                          </span>
                        </td>
                        <td className="p-4">
                          <BadgeDiff diff={reg.difference} />
                        </td>
                        <td className="p-4 text-on-surface-variant">
                          {reg.closed_by_username ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {totalHistory > 0 && (
              <div className="p-4 border-t border-border-subtle flex justify-between items-center bg-surface-gray rounded-b-lg">
                <span className="text-label-sm text-on-surface-variant">
                  Página {histPage} de {totalPages} ({totalHistory} registros)
                </span>
                <div className="flex gap-2">
                  <button
                    className="p-2 text-on-surface-variant hover:text-primary disabled:opacity-50 transition-colors"
                    disabled={histPage <= 1}
                    onClick={() => setHistPage((p) => Math.max(1, p - 1))}
                  >
                    <span className="material-symbols-outlined text-body-lg">chevron_left</span>
                  </button>
                  <button
                    className="p-2 text-on-surface-variant hover:text-primary disabled:opacity-50 transition-colors"
                    disabled={histPage >= totalPages}
                    onClick={() => setHistPage((p) => p + 1)}
                  >
                    <span className="material-symbols-outlined text-body-lg">chevron_right</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </PageLayout>

      {/* ─── Abrir Caja Modal ─── */}
      <Modal open={openModal} onClose={() => { setOpenModal(false); setOpenMessage(null); }} title="Abrir Caja">
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1">Cuenta de Efectivo</label>
            {cashAccounts.length === 0 ? (
              <p className="text-body-md text-on-surface-variant">No hay cuentas de tipo efectivo disponibles.</p>
            ) : (
              <select
                className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                value={selectedAccountId}
                onChange={(e) => setSelectedAccountId(e.target.value)}
              >
                <option value="">Seleccionar cuenta</option>
                {cashAccounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} {acc.balance ? `($${Number(acc.balance).toFixed(2)})` : ""}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1">Saldo de Apertura</label>
            <Input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={openingBalance}
              onChange={(e) => setOpeningBalance(e.target.value)}
            />
          </div>
          {openMessage && (
            <p className={`text-body-md ${openMessage.type === "success" ? "text-success-green" : "text-error-red"}`}>{openMessage.text}</p>
          )}
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="secondary" size="sm" type="button" onClick={() => { setOpenModal(false); setOpenMessage(null); }}>Cancelar</Button>
            <Button
              variant="primary"
              size="sm"
              type="button"
              onClick={handleOpen}
              disabled={submittingOpen || !selectedAccountId || !openingBalance}
            >
              {submittingOpen ? "Abriendo..." : "Abrir Caja"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ─── Cerrar Caja Modal ─── */}
      <Modal
        open={closeModalId !== null}
        onClose={() => { setCloseModalId(null); setCloseMessage(null); }}
        title={`Cerrar Caja — ${closeAccountName}`}
      >
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1">Saldo Contado</label>
            <Input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={countedBalance}
              onChange={(e) => setCountedBalance(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1">Notas (opcional)</label>
            <textarea
              className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors resize-none"
              rows={3}
              placeholder="Observaciones..."
              value={closeNotes}
              onChange={(e) => setCloseNotes(e.target.value)}
            />
          </div>
          {closeMessage && (
            <p className={`text-body-md ${closeMessage.type === "success" ? "text-success-green" : "text-error-red"}`}>{closeMessage.text}</p>
          )}
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="secondary" size="sm" type="button" onClick={() => { setCloseModalId(null); setCloseMessage(null); }}>Cancelar</Button>
            <Button
              variant="primary"
              size="sm"
              type="button"
              onClick={handleClose}
              disabled={submittingClose || !countedBalance}
            >
              {submittingClose ? "Cerrando..." : "Cerrar Caja"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
