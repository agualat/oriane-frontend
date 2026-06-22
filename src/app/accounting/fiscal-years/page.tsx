"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { PageLayout } from "@/components/PageLayout";
import { Modal } from "@/components/ui/Modal";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { fiscalYearsApi } from "@/lib/services";
import { useData } from "@/hooks/useData";

export default function FiscalYearsPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => fiscalYearsApi.list(), []);
  const [showModal, setShowModal] = useState(false);
  const [formName, setFormName] = useState("");
  const [formStart, setFormStart] = useState("");
  const [formEnd, setFormEnd] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fiscalYears = data?.fiscal_years || [];

  const handleCreate = async () => {
    if (!formName || !formStart || !formEnd) return;
    setSubmitting(true);
    setMessage(null);
    try {
      await fiscalYearsApi.create({ name: formName, start_date: formStart, end_date: formEnd });
      setMessage({ type: "success", text: "Año fiscal creado exitosamente" });
      setFormName("");
      setFormStart("");
      setFormEnd("");
      refetch();
      setTimeout(() => { setShowModal(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear el año fiscal" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar año fiscal..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/accounting" className="hover:text-primary transition-colors">Catálogo de Cuentas</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">Años Fiscales</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Años Fiscales</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Administración de periodos contables</p>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => setShowModal(true)}>
              <span className="material-symbols-outlined text-body-md">add</span>
              Nuevo Año Fiscal
            </Button>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">Nombre</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Inicio</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Fin</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={5} className="p-8 text-center text-on-surface-variant">Cargando años fiscales...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={5} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {fiscalYears.map((fy) => (
                    <tr key={fy.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors">
                      <td className="p-4 text-on-surface font-medium">{fy.name}</td>
                      <td className="p-4 text-on-surface-variant">{fy.start_date}</td>
                      <td className="p-4 text-on-surface-variant">{fy.end_date}</td>
                      <td className="p-4">
                        <Badge variant={fy.closed ? "neutral" : "success"}>
                          {fy.closed ? "Cerrado" : "Abierto"}
                        </Badge>
                      </td>
                      <td className="p-4 text-right">
                        <DropdownMenu
                          trigger={
                            <button className="text-on-surface-variant hover:text-primary transition-colors">
                              <span className="material-symbols-outlined text-body-md">more_vert</span>
                            </button>
                          }
                          items={[
                            { label: "Ver detalle", icon: "visibility", onClick: () => router.push(`/accounting/fiscal-years/${fy.id}`) },
                            { label: fy.closed ? "Reabrir período" : "Cerrar período", icon: fy.closed ? "lock_open" : "lock", onClick: () => {
                              if (fy.closed) {
                                fiscalYearsApi.reopen(fy.id).then(() => refetch());
                              } else {
                                fiscalYearsApi.close(fy.id).then(() => refetch());
                              }
                            }},
                          ]}
                        />
                      </td>
                    </tr>
                  ))}
                  {!loading && !error && fiscalYears.length === 0 && (
                    <tr><td colSpan={5} className="p-8 text-center text-on-surface-variant">No hay años fiscales</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </PageLayout>

      <Modal open={showModal} onClose={() => { setShowModal(false); setMessage(null); }} title="Nuevo Año Fiscal">
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Nombre *</label>
            <Input
              placeholder="Año Fiscal 2026"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Fecha Inicio *</label>
            <Input
              type="date"
              value={formStart}
              onChange={(e) => setFormStart(e.target.value)}
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Fecha Fin *</label>
            <Input
              type="date"
              value={formEnd}
              onChange={(e) => setFormEnd(e.target.value)}
            />
          </div>
          {message && (
            <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
          )}
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="secondary" size="sm" onClick={() => { setShowModal(false); setMessage(null); }}>Cancelar</Button>
            <Button variant="primary" size="sm" type="button" onClick={handleCreate} disabled={submitting}>{submitting ? "Creando..." : "Crear Año Fiscal"}</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
