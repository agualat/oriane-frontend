"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { PageLayout } from "@/components/PageLayout";
import { Modal } from "@/components/ui/Modal";
import { bankAccountsApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import Link from "next/link";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function BankAccountsPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => bankAccountsApi.list(), []);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", account_number: "", bank_name: "", type: "bank", currency: "USD" });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const accounts = data?.bank_accounts || [];
  const totalUsd = accounts.filter((a) => a.currency === "USD").reduce((s, a) => s + a.balance, 0);

  const handleCreate = async () => {
    if (!form.name) return;
    setSubmitting(true);
    setMessage(null);
    try {
      await bankAccountsApi.create({
        name: form.name,
        account_number: form.account_number || undefined,
        bank_name: form.bank_name || undefined,
        type: form.type,
        currency: form.currency,
      });
      setMessage({ type: "success", text: "Cuenta creada exitosamente" });
      setForm({ name: "", account_number: "", bank_name: "", type: "bank", currency: "USD" });
      refetch();
      setTimeout(() => { setShowModal(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear la cuenta" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar cuentas..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Cuentas Bancarias</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Administración de cuentas bancarias</p>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => setShowModal(true)}>
              <span className="material-symbols-outlined text-body-md">add</span>
              Nueva Cuenta
            </Button>
          </div>

          {loading && <div className="text-center text-on-surface-variant py-12">Cargando cuentas...</div>}
          {error && <div className="text-center text-error py-12">{error}</div>}

          {!loading && !error && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {accounts.map((acc) => (
                <Link key={acc.id} href={`/bank-accounts/${acc.id}`} className="block bg-surface-container-lowest border border-border-subtle rounded-lg p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-headline-md text-on-surface">{acc.bank_name || acc.name}</h3>
                      <p className="text-label-sm text-on-surface-variant mt-2">
                        {acc.type === "bank" ? "Bancaria" : "Efectivo"} · {acc.account_number || "—"}
                      </p>
                    </div>
                    <Badge variant="success">Activa</Badge>
                  </div>
                  <div className="flex justify-between items-end">
                    <span className="text-label-sm text-on-surface-variant">Saldo</span>
                    <span className="text-headline-md text-on-surface">{formatCurrency(acc.balance)}</span>
                  </div>
                  <p className="text-label-sm text-on-surface-variant text-right">{acc.currency}</p>
                </Link>
              ))}
              {accounts.length === 0 && (
                <div className="col-span-2 text-center text-on-surface-variant py-12">No hay cuentas bancarias registradas</div>
              )}
            </div>
          )}
        </div>
      </PageLayout>

      <Modal open={showModal} onClose={() => { setShowModal(false); setMessage(null); }} title="Nueva Cuenta Bancaria">
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Nombre *</label>
            <Input
              placeholder="Banco Pichincha"
              value={form.name}
              onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Número de Cuenta</label>
            <Input
              placeholder="1234567890"
              value={form.account_number}
              onChange={(e) => setForm(p => ({ ...p, account_number: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Banco</label>
            <Input
              placeholder="Nombre del banco"
              value={form.bank_name}
              onChange={(e) => setForm(p => ({ ...p, bank_name: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Tipo</label>
            <select
              className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
              value={form.type}
              onChange={(e) => setForm(p => ({ ...p, type: e.target.value }))}
            >
              <option value="bank">Bancaria</option>
              <option value="cash">Efectivo</option>
            </select>
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Moneda</label>
            <select
              className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
              value={form.currency}
              onChange={(e) => setForm(p => ({ ...p, currency: e.target.value }))}
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="COP">COP</option>
            </select>
          </div>
          {message && (
            <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
          )}
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="secondary" size="sm" onClick={() => { setShowModal(false); setMessage(null); }}>Cancelar</Button>
            <Button variant="primary" size="sm" type="button" onClick={handleCreate} disabled={submitting}>{submitting ? "Creando..." : "Crear Cuenta"}</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
