"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { PageLayout } from "@/components/PageLayout";
import { Modal } from "@/components/ui/Modal";
import { accountsApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import Link from "next/link";

const typeColor: Record<string, { label: string; color: string }> = {
  asset: { label: "Activo", color: "text-success-green" },
  liability: { label: "Pasivo", color: "text-outline" },
  equity: { label: "Patrimonio", color: "text-primary-container" },
  revenue: { label: "Ingreso", color: "text-primary-container" },
  expense: { label: "Gasto", color: "text-error-red" },
};

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function AccountingPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => accountsApi.list(), []);
  const [showModal, setShowModal] = useState(false);
  const [formCode, setFormCode] = useState("");
  const [formName, setFormName] = useState("");
  const [formType, setFormType] = useState("asset");
  const [formParentCode, setFormParentCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const accounts = data?.accounts || [];

  const handleCreate = async () => {
    if (!formCode || !formName) return;
    setSubmitting(true);
    setMessage(null);
    try {
      await accountsApi.create({ code: formCode, name: formName, type: formType, parent_code: formParentCode || undefined });
      setMessage({ type: "success", text: "Cuenta creada exitosamente" });
      setFormCode("");
      setFormName("");
      setFormType("asset");
      setFormParentCode("");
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
              <h2 className="text-headline-lg text-on-surface">Catalogo de Cuentas</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Plan de cuentas contable</p>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/accounting/journal">
                <Button variant="secondary" size="sm" className="gap-2">
                  <span className="material-symbols-outlined text-body-md">description</span>
                  Diario
                </Button>
              </Link>
              <Link href="/accounting/fiscal-years">
                <Button variant="secondary" size="sm" className="gap-2">
                  <span className="material-symbols-outlined text-body-md">calendar_month</span>
                  Años Fiscales
                </Button>
              </Link>
              <Button variant="primary" size="sm" className="gap-2" onClick={() => setShowModal(true)}>
                <span className="material-symbols-outlined text-body-md">add</span>
                Nueva Cuenta
              </Button>
            </div>
          </div>

          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant w-32">Código</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Nombre</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Tipo</th>
                    <th className="p-4 w-10"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={4} className="p-8 text-center text-on-surface-variant">Cargando cuentas...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={4} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {accounts.map((acc) => (
                    <tr key={acc.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => router.push(`/accounting?account=${acc.id}`)}>
                      <td className="p-4">
                        <span className="font-mono text-label-sm text-on-surface">{acc.code}</span>
                      </td>
                      <td className="p-4">
                        <span className="text-body-md text-on-surface">{acc.name}</span>
                      </td>
                      <td className="p-4">
                        <Badge variant="neutral">{(typeColor[acc.type] || { label: acc.type }).label}</Badge>
                      </td>
                      <td className="p-4 text-right">
                        {acc.parent_code && (
                          <span className="text-label-sm text-on-surface-variant">Padre: {acc.parent_code}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {!loading && !error && accounts.length === 0 && (
                    <tr><td colSpan={4} className="p-8 text-center text-on-surface-variant">No hay cuentas contables</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </PageLayout>

      <Modal open={showModal} onClose={() => { setShowModal(false); setMessage(null); }} title="Nueva Cuenta Contable">
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Código *</label>
            <Input
              placeholder="1.1.1"
              value={formCode}
              onChange={(e) => setFormCode(e.target.value)}
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Nombre *</label>
            <Input
              placeholder="Caja"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Tipo</label>
            <select
              className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
              value={formType}
              onChange={(e) => setFormType(e.target.value)}
            >
              <option value="asset">Activo</option>
              <option value="liability">Pasivo</option>
              <option value="equity">Patrimonio</option>
              <option value="revenue">Ingreso</option>
              <option value="expense">Gasto</option>
            </select>
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Código Padre</label>
            <Input
              placeholder="1.1"
              value={formParentCode}
              onChange={(e) => setFormParentCode(e.target.value)}
            />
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
