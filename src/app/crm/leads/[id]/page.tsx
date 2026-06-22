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
import { crmApi } from "@/lib/services";

const stageNames: Record<string, string> = {
  new: "Nuevo", contacted: "Contactado", qualified: "Calificado",
  proposal: "Propuesta", negotiation: "Negociación", "closed-won": "Ganado",
};

const stageColors: Record<string, string> = {
  new: "bg-outline", contacted: "bg-primary-container", qualified: "bg-secondary-fixed-dim",
  proposal: "bg-primary", negotiation: "bg-outline", "closed-won": "bg-success-green",
};

export default function LeadDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { data, loading, error } = useData(() => crmApi.lead(id), [id]);
  const [showStageModal, setShowStageModal] = useState(false);
  const [stageIdInput, setStageIdInput] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [editNameInput, setEditNameInput] = useState("");

  const rawLead = data?.data;
  type LeadNote = { date: string; author: string; text: string };
  type LeadActivity = { date: string; type: string; description: string; status: string };
  const lead = rawLead
    ? {
        id: rawLead.id,
        name: `${rawLead.first_name ?? ""} ${rawLead.last_name ?? ""}`.trim(),
        company: rawLead.company ?? "—",
        position: rawLead.position ?? "—",
        email: rawLead.email ?? "—",
        phone: rawLead.phone ?? "—",
        value: rawLead.estimated_value,
        probability: rawLead.stage?.probability ?? 0,
        stage: rawLead.stage?.name?.toLowerCase().replace(/\s+/g, "-") ?? "new",
        source: rawLead.source ?? "—",
        assignedTo: rawLead.assigned_to ?? "—",
        created: rawLead.created_at
          ? new Date(rawLead.created_at).toLocaleDateString("es-EC", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "—",
        notes: rawLead.notes
          ? ([{ date: "—", author: "Sistema", text: rawLead.notes }] as LeadNote[])
          : ([] as LeadNote[]),
        activities: [] as LeadActivity[],
      }
    : null;

  const handleMoveStage = async () => {
    if (!stageIdInput) return;
    try {
      await crmApi.moveLeadStage(id, { stage_id: Number(stageIdInput) });
      setShowStageModal(false);
      setStageIdInput("");
      alert("Etapa actualizada correctamente");
      router.refresh();
    } catch {
      alert("Error al actualizar la etapa");
    }
  };

  const handleEdit = async () => {
    if (!editNameInput) return;
    try {
      await crmApi.updateLead(id, { first_name: editNameInput });
      setShowEditModal(false);
      alert("Lead actualizado correctamente");
      router.refresh();
    } catch {
      alert("Error al actualizar el lead");
    }
  };

  const handleRegisterActivity = () => {
    alert("Funcionalidad de registro de actividades en desarrollo");
  };

  const handleConvertToCustomer = async () => {
    if (!confirm("¿Convertir este lead en cliente?")) return;
    try {
      await crmApi.convertLeadToCustomer(id);
      alert("Lead convertido a cliente exitosamente");
      router.refresh();
    } catch {
      alert("Error al convertir el lead");
    }
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar leads..." />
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
        <Navbar searchPlaceholder="Buscar leads..." />
        <PageLayout>
          <div className="flex items-center justify-center h-64">
            <p className="text-body-md text-error-red">Error: {error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  if (!lead) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar leads..." />
        <PageLayout>
          <div className="flex items-center justify-center h-64">
            <p className="text-body-md text-on-surface-variant">
              Lead no encontrado
            </p>
          </div>
        </PageLayout>
      </>
    );
  }

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar leads..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant mb-2">
            <Link href="/crm" className="hover:text-primary transition-colors">
              CRM
            </Link>
            <span className="material-symbols-outlined text-body-md">
              chevron_right
            </span>
            <span className="text-on-surface">Lead #{params.id}</span>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-full bg-primary-container/20 flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-primary-container text-headline-md">
                    person
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-4 mb-2">
                    <h2 className="text-headline-lg text-on-surface">
                      {lead.name}
                    </h2>
                    <div
                      className={`px-2 py-2 rounded-full text-label-sm text-on-primary ${stageColors[lead.stage]}`}
                    >
                      {stageNames[lead.stage] ?? lead.stage}
                    </div>
                  </div>
                  <p className="text-body-md text-on-surface-variant">
                    {lead.position} · {lead.company}
                  </p>
                  <div className="flex items-center gap-4 mt-3 text-body-md text-on-surface-variant">
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-body-md">
                        mail
                      </span>
                      {lead.email}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-body-md">
                        phone
                      </span>
                      {lead.phone}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-headline-lg text-primary-container">
                  {new Intl.NumberFormat("es-EC", {
                    style: "currency",
                    currency: "USD",
                    minimumFractionDigits: 0,
                  }).format(lead.value)}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-label-sm text-on-surface-variant">
                    Probabilidad:
                  </span>
                  <div className="w-24 h-1.5 bg-surface-gray rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary-container"
                      style={{ width: `${lead.probability}%` }}
                    />
                  </div>
                  <span className="text-label-sm text-on-surface-variant">
                    {lead.probability}%
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
              <Button
                variant="primary"
                size="sm"
                className="gap-2"
                onClick={() => { setStageIdInput(""); setShowStageModal(true); }}
              >
                <span className="material-symbols-outlined text-body-md">
                  trending_up
                </span>
                Avanzar Etapa
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="gap-2"
                onClick={() => { setEditNameInput(lead?.name ?? ""); setShowEditModal(true); }}
              >
                <span className="material-symbols-outlined text-body-md">
                  edit
                </span>
                Editar
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="gap-2"
                onClick={handleRegisterActivity}
              >
                <span className="material-symbols-outlined text-body-md">
                  phone_in_talk
                </span>
                Registrar Actividad
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="gap-2"
                onClick={handleConvertToCustomer}
              >
                <span className="material-symbols-outlined text-body-md">
                  person_add
                </span>
                Convertir en Cliente
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">
                Información
              </h3>
              <dl className="space-y-3">
                {[
                  { label: "Fuente", value: lead.source },
                  { label: "Asignado a", value: lead.assignedTo },
                  { label: "Creado", value: lead.created },
                  { label: "Empresa", value: lead.company },
                  { label: "Cargo", value: lead.position },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex justify-between py-2 border-b border-border-subtle/50"
                  >
                    <dt className="text-label-sm text-on-surface-variant">
                      {item.label}
                    </dt>
                    <dd className="text-body-md text-on-surface">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <h3 className="text-headline-md text-on-surface mb-4">
                Próximas Actividades
              </h3>
              {lead.activities.length === 0 ? (
                <p className="text-body-md text-on-surface-variant">
                  Sin actividades registradas
                </p>
              ) : (
                <div className="space-y-3">
                  {lead.activities.map((act, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-4 p-4 rounded-lg border border-border-subtle"
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          act.status === "done"
                            ? "bg-success-green/10 text-success-green"
                            : act.status === "scheduled"
                              ? "bg-primary-container/10 text-primary-container"
                              : "bg-surface-container-low text-outline"
                        }`}
                      >
                        <span className="material-symbols-outlined text-body-md">
                          {act.status === "done"
                            ? "check"
                            : act.status === "scheduled"
                              ? "calendar_today"
                              : "pending"}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-body-md font-medium text-on-surface">
                            {act.type}
                          </p>
                          <span className="text-label-sm text-on-surface-variant">
                            {act.date}
                          </span>
                        </div>
                        <p className="text-label-sm text-on-surface-variant mt-2">
                          {act.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-headline-md text-on-surface">
                Historial de Notas
              </h3>
              <Button variant="secondary" size="sm" className="gap-2" onClick={() => alert('Funcionalidad de agregar nota en desarrollo')}>
                <span className="material-symbols-outlined text-body-md">
                  add
                </span>
                Agregar Nota
              </Button>
            </div>
            {lead.notes.length === 0 ? (
              <p className="text-body-md text-on-surface-variant">
                Sin notas registradas
              </p>
            ) : (
              <div className="space-y-4">
                {lead.notes.map((note, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-surface-gray flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-on-surface-variant text-body-md">
                        description
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-body-md font-medium text-on-surface">
                          {note.author}
                        </span>
                        <span className="text-label-sm text-on-surface-variant">
                          {note.date}
                        </span>
                      </div>
                      <p className="text-body-md text-on-surface-variant">
                        {note.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <Modal open={showStageModal} onClose={() => setShowStageModal(false)} title="Avanzar Etapa">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">ID de la nueva etapa</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="number"
                value={stageIdInput}
                onChange={(e) => setStageIdInput(e.target.value)}
                placeholder="Ingrese el ID de la nueva etapa"
              />
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" onClick={() => setShowStageModal(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={handleMoveStage}>Avanzar</Button>
            </div>
          </div>
        </Modal>

        <Modal open={showEditModal} onClose={() => setShowEditModal(false)} title="Editar Lead">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Nuevo nombre del lead</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="text"
                value={editNameInput}
                onChange={(e) => setEditNameInput(e.target.value)}
                placeholder="Nombre del lead"
              />
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" onClick={() => setShowEditModal(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={handleEdit}>Guardar</Button>
            </div>
          </div>
        </Modal>
      </PageLayout>
    </>
  );
}
