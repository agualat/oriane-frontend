"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { PageLayout } from "@/components/PageLayout";
import { crmApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import Link from "next/link";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

const fallbackStages = [
  { id: 0, name: "Nuevo", color: "bg-outline", sort_order: 1, probability: 10, description: "" },
  { id: 0, name: "Contactado", color: "bg-primary-container", sort_order: 2, probability: 25, description: "" },
  { id: 0, name: "Calificado", color: "bg-secondary-fixed-dim", sort_order: 3, probability: 45, description: "" },
  { id: 0, name: "Propuesta", color: "bg-primary", sort_order: 4, probability: 65, description: "" },
  { id: 0, name: "Negociación", color: "bg-outline", sort_order: 5, probability: 80, description: "" },
  { id: 0, name: "Ganado", color: "bg-success-green", sort_order: 6, probability: 100, description: "" },
];

export default function CrmPage() {
  const [selectedPipeline, setSelectedPipeline] = useState(1);
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [leadForm, setLeadForm] = useState({ name: "", email: "", phone: "", company: "" });
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadMessage, setLeadMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const { data: pipelinesData } = useData(() => crmApi.pipelines(), []);
  const { data: leadsData, loading, refetch } = useData(() => crmApi.leads(), []);

  const pipelines = pipelinesData?.data || [];
  const leads = leadsData?.data || [];

  const stages = pipelines.find((p) => p.id === selectedPipeline)?.stages || [];

  const handleCreateLead = async () => {
    setLeadSubmitting(true);
    setLeadMessage(null);
    try {
      const [first_name, ...lastParts] = leadForm.name.trim().split(" ");
      const last_name = lastParts.join(" ") || "";
      await crmApi.createLead({
        first_name,
        last_name,
        email: leadForm.email,
        phone: leadForm.phone,
        company: leadForm.company,
        position: "",
        source: "manual",
        estimated_value: 0,
        notes: "",
        stage_id: stages[0]?.id || 1,
        assigned_to: "",
      });
      setLeadMessage({ type: "success", text: "Lead creado exitosamente" });
      setLeadForm({ name: "", email: "", phone: "", company: "" });
      refetch();
      setTimeout(() => { setLeadModalOpen(false); setLeadMessage(null); }, 1000);
    } catch {
      setLeadMessage({ type: "error", text: "Error al crear el lead" });
    } finally {
      setLeadSubmitting(false);
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar leads..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">CRM</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Gestión de leads y pipeline de ventas</p>
            </div>
            <div className="flex items-center gap-4">
              <select
                className="px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                value={selectedPipeline}
                onChange={(e) => setSelectedPipeline(Number(e.target.value))}
              >
                {pipelines.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <Button variant="primary" size="sm" className="gap-2" onClick={() => setLeadModalOpen(true)}>
                <span className="material-symbols-outlined text-body-md">add</span>
                Nuevo Lead
              </Button>
            </div>
          </div>

          <Modal open={leadModalOpen} onClose={() => { setLeadModalOpen(false); setLeadMessage(null); }} title="Nuevo Lead">
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Nombre completo</label>
                <Input required value={leadForm.name} onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })} placeholder="Juan Pérez" />
              </div>
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Email</label>
                <Input type="email" required value={leadForm.email} onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })} placeholder="cliente@ejemplo.com" />
              </div>
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Teléfono</label>
                <Input value={leadForm.phone} onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })} placeholder="+593 99 999 9999" />
              </div>
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Empresa</label>
                <Input value={leadForm.company} onChange={(e) => setLeadForm({ ...leadForm, company: e.target.value })} placeholder="Nombre de la empresa" />
              </div>
              {leadMessage && (
                <p className={`text-body-md ${leadMessage.type === "success" ? "text-success-green" : "text-error-red"}`}>
                  {leadMessage.text}
                </p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="secondary" size="sm" type="button" onClick={() => { setLeadModalOpen(false); setLeadMessage(null); }}>Cancelar</Button>
                <Button variant="primary" size="sm" type="button" onClick={handleCreateLead} disabled={leadSubmitting}>{leadSubmitting ? "Creando..." : "Crear Lead"}</Button>
              </div>
            </div>
          </Modal>

          {loading ? (
            <div className="text-center text-on-surface-variant py-12">Cargando leads...</div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-4 flex-1">
              {(stages.length > 0 ? stages : fallbackStages).map((stage) => {
                const stageLeads = leads.filter((l) => l.stage_id === stage.id);
                const totalValue = stageLeads.reduce((sum, l) => sum + l.estimated_value, 0);
                return (
                  <div key={stage.name} className="min-w-[280px] w-[280px] flex-shrink-0 flex flex-col bg-surface-gray/50 rounded-lg border border-border-subtle">
                    <div className="p-4 border-b border-border-subtle flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${stage.color}`} />
                        <h3 className="text-label-caps text-on-surface">{stage.name}</h3>
                        <Badge>{stageLeads.length}</Badge>
                      </div>
                      <span className="text-label-sm text-on-surface-variant">{formatCurrency(totalValue)}</span>
                    </div>
                    <div className="flex-1 p-4 space-y-3 overflow-y-auto">
                      {stageLeads.map((lead) => {
                        const prob = lead.stage?.probability || 10;
                        const barColor = prob >= 80 ? "bg-success-green" : prob >= 50 ? "bg-primary-container" : prob >= 25 ? "bg-secondary-fixed-dim" : "bg-outline";
                        return (
                          <Link
                            key={lead.id}
                            href={`/crm/leads/${lead.id}`}
                            className="block bg-surface-container-lowest rounded-lg border border-border-subtle p-4 hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <p className="text-body-md font-medium text-on-surface">
                                {lead.first_name && lead.last_name ? `${lead.first_name} ${lead.last_name}` : lead.first_name || lead.last_name || "Sin nombre"}
                              </p>
                              <span className="text-label-sm text-primary-container font-medium">{formatCurrency(lead.estimated_value)}</span>
                            </div>
                            <p className="text-label-sm text-on-surface-variant mb-2">{lead.company || lead.email}</p>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 bg-surface-gray rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${barColor}`} style={{ width: `${prob}%` }} />
                              </div>
                              <span className="text-label-sm text-on-surface-variant">{prob}%</span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </PageLayout>
    </>
  );
}
