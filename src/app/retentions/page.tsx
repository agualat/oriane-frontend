"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { PageLayout } from "@/components/PageLayout";
import { retentionsApi, suppliersApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import type { RetentionType } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { COUNTRY_NAMES } from "@/lib/constants";

export default function RetentionsPage() {
  const router = useRouter();

  // ── Data ──
  const { data: typesData, loading: typesLoading, error: typesError, refetch: refetchTypes } = useData(() => retentionsApi.listTypes(), []);
  const { data: certificatesData, loading: certsLoading, error: certsError, refetch: refetchCerts } = useData(() => retentionsApi.listCertificates(), []);
  const { data: suppliersData } = useData(() => suppliersApi.list(), []);

  const types: RetentionType[] = typesData?.data || [];
  const certificates: any[] = certificatesData?.data || [];
  const suppliers: any[] = suppliersData?.suppliers || [];

  // ── Create Type modal ──
  const [typeModalOpen, setTypeModalOpen] = useState(false);
  const [typeForm, setTypeForm] = useState({ name: "", description: "", percentage: "", country: "EC", category: "" });
  const [typeSubmitting, setTypeSubmitting] = useState(false);
  const [typeMessage, setTypeMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleCreateType = async () => {
    setTypeSubmitting(true);
    setTypeMessage(null);
    try {
      await retentionsApi.createType({
        name: typeForm.name,
        description: typeForm.description,
        percentage: Number(typeForm.percentage),
        country: typeForm.country,
        category: typeForm.category,
      });
      setTypeMessage({ type: "success", text: "Tipo de retención creado exitosamente" });
      setTypeForm({ name: "", description: "", percentage: "", country: "EC", category: "" });
      refetchTypes();
      setTimeout(() => { setTypeModalOpen(false); setTypeMessage(null); }, 1000);
    } catch {
      setTypeMessage({ type: "error", text: "Error al crear el tipo de retención" });
    } finally {
      setTypeSubmitting(false);
    }
  };

  // ── Create Certificate modal ──
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [certForm, setCertForm] = useState({
    supplier_id: "",
    retention_date: new Date().toISOString().split("T")[0],
    notes: "",
    items: [{ retention_type_id: "", base_amount: "", fiscal_period: "" }],
  });
  const [certSubmitting, setCertSubmitting] = useState(false);
  const [certMessage, setCertMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const addCertItem = () => {
    setCertForm({ ...certForm, items: [...certForm.items, { retention_type_id: "", base_amount: "", fiscal_period: "" }] });
  };

  const removeCertItem = (index: number) => {
    setCertForm({ ...certForm, items: certForm.items.filter((_, i) => i !== index) });
  };

  const updateCertItem = (index: number, field: string, value: string) => {
    const updated = [...certForm.items];
    updated[index] = { ...updated[index], [field]: value };
    setCertForm({ ...certForm, items: updated });
  };

  const handleCreateCertificate = async () => {
    setCertSubmitting(true);
    setCertMessage(null);
    try {
      await retentionsApi.createCertificate({
        supplier_id: Number(certForm.supplier_id),
        retention_date: certForm.retention_date,
        notes: certForm.notes,
        items: certForm.items.map((item) => ({
          retention_type_id: Number(item.retention_type_id),
          base_amount: Number(item.base_amount),
          fiscal_period: item.fiscal_period,
        })),
      });
      setCertMessage({ type: "success", text: "Certificado de retención creado exitosamente" });
      setCertForm({
        supplier_id: "",
        retention_date: new Date().toISOString().split("T")[0],
        notes: "",
        items: [{ retention_type_id: "", base_amount: "", fiscal_period: "" }],
      });
      refetchCerts();
      setTimeout(() => { setCertModalOpen(false); setCertMessage(null); }, 1000);
    } catch {
      setCertMessage({ type: "error", text: "Error al crear el certificado de retención" });
    } finally {
      setCertSubmitting(false);
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar retenciones..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          {/* ── Header ── */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Retenciones</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Administra tipos de retención y certificados</p>
            </div>
            <div className="flex gap-3">
              <Button variant="secondary" size="sm" className="gap-2" onClick={() => { setTypeForm({ name: "", description: "", percentage: "", country: "EC", category: "" }); setTypeMessage(null); setTypeModalOpen(true); }}>
                <span className="material-symbols-outlined text-body-md">add</span>
                Nuevo Tipo
              </Button>
              <Button variant="primary" size="sm" className="gap-2" onClick={() => { setCertForm({ supplier_id: "", retention_date: new Date().toISOString().split("T")[0], notes: "", items: [{ retention_type_id: "", base_amount: "", fiscal_period: "" }] }); setCertMessage(null); setCertModalOpen(true); }}>
                <span className="material-symbols-outlined text-body-md">note_add</span>
                Nuevo Certificado
              </Button>
            </div>
          </div>

          {/* ── Create Type Modal ── */}
          <Modal open={typeModalOpen} onClose={() => { setTypeModalOpen(false); setTypeMessage(null); }} title="Nuevo Tipo de Retención">
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Nombre</label>
                <Input
                  required
                  value={typeForm.name}
                  onChange={(e) => setTypeForm({ ...typeForm, name: e.target.value })}
                  placeholder="Ej: Retención IVA"
                />
              </div>
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Descripción</label>
                <textarea
                  value={typeForm.description}
                  onChange={(e) => setTypeForm({ ...typeForm, description: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors min-h-[60px]"
                  placeholder="Descripción opcional"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-label-sm text-on-surface-variant block mb-1">Porcentaje (%)</label>
                  <Input
                    required
                    type="number"
                    step="0.01"
                    value={typeForm.percentage}
                    onChange={(e) => setTypeForm({ ...typeForm, percentage: e.target.value })}
                    placeholder="10.00"
                  />
                </div>
                <div>
                  <label className="text-label-sm text-on-surface-variant block mb-1">País</label>
                  <select
                    required
                    value={typeForm.country}
                    onChange={(e) => setTypeForm({ ...typeForm, country: e.target.value })}
                    className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                  >
                    <option value="PE">Perú</option>
                    <option value="MX">México</option>
                    <option value="CO">Colombia</option>
                    <option value="EC">Ecuador</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Categoría</label>
                <Input
                  required
                  value={typeForm.category}
                  onChange={(e) => setTypeForm({ ...typeForm, category: e.target.value })}
                  placeholder="Ej: IVA, Renta"
                />
              </div>
              {typeMessage && (
                <p className={`text-body-md ${typeMessage.type === "success" ? "text-success-green" : "text-error-red"}`}>{typeMessage.text}</p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="secondary" size="sm" type="button" onClick={() => { setTypeModalOpen(false); setTypeMessage(null); }}>Cancelar</Button>
                <Button variant="primary" size="sm" type="button" onClick={handleCreateType} disabled={typeSubmitting}>{typeSubmitting ? "Creando..." : "Crear Tipo"}</Button>
              </div>
            </div>
          </Modal>

          {/* ── Create Certificate Modal ── */}
          <Modal open={certModalOpen} onClose={() => { setCertModalOpen(false); setCertMessage(null); }} title="Nuevo Certificado de Retención">
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Proveedor</label>
                <select
                  required
                  value={certForm.supplier_id}
                  onChange={(e) => setCertForm({ ...certForm, supplier_id: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                >
                  <option value="">Seleccionar proveedor</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Fecha de Retención</label>
                <Input
                  required
                  type="date"
                  value={certForm.retention_date}
                  onChange={(e) => setCertForm({ ...certForm, retention_date: e.target.value })}
                />
              </div>
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Notas</label>
                <textarea
                  value={certForm.notes}
                  onChange={(e) => setCertForm({ ...certForm, notes: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors min-h-[60px]"
                  placeholder="Notas opcionales"
                />
              </div>

              <div className="border-t border-border-subtle pt-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-label-caps text-on-surface">Items</h4>
                  <Button variant="ghost" size="sm" type="button" className="gap-1" onClick={addCertItem}>
                    <span className="material-symbols-outlined text-body-md">add</span>
                    Agregar
                  </Button>
                </div>
                {certForm.items.map((item, i) => (
                  <div key={i} className="flex flex-wrap items-end gap-3 mb-3 p-3 bg-surface-gray rounded-lg">
                    <div className="flex-1 min-w-[140px]">
                      <label className="text-label-sm text-on-surface-variant block mb-1">Tipo</label>
                      <select
                        required
                        value={item.retention_type_id}
                        onChange={(e) => updateCertItem(i, "retention_type_id", e.target.value)}
                        className="w-full px-3 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                      >
                        <option value="">Seleccionar</option>
                        {types.filter((t) => t.is_active).map((t) => (
                          <option key={t.id} value={t.id}>{t.name} ({t.percentage}%)</option>
                        ))}
                      </select>
                    </div>
                    <div className="w-32">
                      <label className="text-label-sm text-on-surface-variant block mb-1">Base</label>
                      <Input
                        required
                        type="number"
                        step="0.01"
                        value={item.base_amount}
                        onChange={(e) => updateCertItem(i, "base_amount", e.target.value)}
                        placeholder="0.00"
                      />
                    </div>
                    <div className="w-32">
                      <label className="text-label-sm text-on-surface-variant block mb-1">Período Fiscal</label>
                      <Input
                        required
                        value={item.fiscal_period}
                        onChange={(e) => updateCertItem(i, "fiscal_period", e.target.value)}
                        placeholder="2025-01"
                      />
                    </div>
                    {certForm.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCertItem(i)}
                        className="mb-1 p-2 text-on-surface-variant hover:text-error-red transition-colors"
                      >
                        <span className="material-symbols-outlined text-body-md">remove_circle</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {certMessage && (
                <p className={`text-body-md ${certMessage.type === "success" ? "text-success-green" : "text-error-red"}`}>{certMessage.text}</p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="secondary" size="sm" type="button" onClick={() => { setCertModalOpen(false); setCertMessage(null); }}>Cancelar</Button>
                <Button variant="primary" size="sm" type="button" onClick={handleCreateCertificate} disabled={certSubmitting}>{certSubmitting ? "Creando..." : "Crear Certificado"}</Button>
              </div>
            </div>
          </Modal>

          {/* ── Types Section ── */}
          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="p-4 border-b border-border-subtle bg-surface-gray">
              <h3 className="text-headline-md text-on-surface">Tipos de Retención</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">Nombre</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Descripción</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Porcentaje</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">País</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Categoría</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Activo</th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {typesLoading && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">Cargando tipos de retención...</td></tr>
                  )}
                  {typesError && (
                    <tr><td colSpan={6} className="p-8 text-center text-error">{typesError}</td></tr>
                  )}
                  {types.map((t) => (
                    <tr key={t.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors">
                      <td className="p-4 text-on-surface font-medium">{t.name}</td>
                      <td className="p-4 text-on-surface-variant">{t.description || "—"}</td>
                      <td className="p-4 text-right text-on-surface font-medium">{t.percentage}%</td>
                      <td className="p-4 text-on-surface-variant">{COUNTRY_NAMES[t.country] || t.country}</td>
                      <td className="p-4 text-on-surface-variant">{t.category}</td>
                      <td className="p-4"><Badge variant={t.is_active ? "success" : "neutral"}>{t.is_active ? "Sí" : "No"}</Badge></td>
                    </tr>
                  ))}
                  {!typesLoading && !typesError && types.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">No hay tipos de retención</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Certificates Section ── */}
          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="p-4 border-b border-border-subtle bg-surface-gray">
              <h3 className="text-headline-md text-on-surface">Certificados de Retención</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">#</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Proveedor</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Fecha</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Total</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {certsLoading && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">Cargando certificados...</td></tr>
                  )}
                  {certsError && (
                    <tr><td colSpan={6} className="p-8 text-center text-error">{certsError}</td></tr>
                  )}
                  {certificates.map((c: any) => (
                    <tr
                      key={c.id}
                      className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer"
                      onClick={() => router.push(`/retentions/${c.id}`)}
                    >
                      <td className="p-4 text-primary-container font-medium">RET-{String(c.id).padStart(6, "0")}</td>
                      <td className="p-4 text-on-surface font-medium">{c.supplier_name || `Proveedor #${c.supplier_id}`}</td>
                      <td className="p-4 text-on-surface-variant">{formatDate(c.retention_date)}</td>
                      <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(c.total_amount || 0)}</td>
                      <td className="p-4">
                        <Badge variant={c.status === "active" ? "success" : "neutral"}>
                          {c.status === "active" ? "Activo" : c.status}
                        </Badge>
                      </td>
                      <td className="p-4 text-right text-label-sm text-on-surface-variant">Ver</td>
                    </tr>
                  ))}
                  {!certsLoading && !certsError && certificates.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">No hay certificados de retención</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </PageLayout>
    </>
  );
}
