"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { Modal } from "@/components/ui/Modal";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { hrApi } from "@/lib/services";
import { useData } from "@/hooks/useData";

type Tab = "employees" | "departments" | "attendance" | "leave" | "payroll";

const tabs: { id: Tab; label: string }[] = [
  { id: "employees", label: "Empleados" },
  { id: "departments", label: "Departamentos" },
  { id: "attendance", label: "Asistencia" },
  { id: "leave", label: "Permisos" },
  { id: "payroll", label: "Nómina" },
];

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

const statusBadge: Record<string, { label: string; variant: "info" | "warning" | "error" | "success" }> = {
  active: { label: "Activo", variant: "info" as const },
  on_leave: { label: "De Permiso", variant: "warning" as const },
  terminated: { label: "Inactivo", variant: "error" as const },
};

const leaveStatusBadge: Record<string, { label: string; variant: "success" | "warning" | "error" | "info" }> = {
  approved: { label: "Aprobado", variant: "success" as const },
  pending: { label: "Pendiente", variant: "warning" as const },
  rejected: { label: "Rechazado", variant: "error" as const },
};

const payrollStatusBadge: Record<string, { label: string; variant: "warning" | "info" | "success" | "error" }> = {
  processing: { label: "Procesando", variant: "warning" as const },
  closed: { label: "Cerrado", variant: "info" as const },
  paid: { label: "Pagado", variant: "success" as const },
};

const attendanceBadge: Record<string, { label: string; variant: "success" | "error" | "warning" }> = {
  present: { label: "Presente", variant: "success" as const },
  absent: { label: "Ausente", variant: "error" as const },
  late: { label: "Tardanza", variant: "warning" as const },
};

export default function HrPage() {
  const [tab, setTab] = useState<Tab>("employees");
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const router = useRouter();

  const { data: empData, loading: empLoading, error: empError, refetch: empRefetch } = useData(() => hrApi.employees.list(), []);
  const { data: deptData, loading: deptLoading, refetch: deptRefetch } = useData(() => hrApi.departments.list(), []);
  const { data: attData, loading: attLoading, refetch: attRefetch } = useData(() => hrApi.attendance.list(), []);
  const { data: leaveData, loading: leaveLoading, refetch: leaveRefetch } = useData(() => hrApi.leave.list(), []);
  const { data: payrollData, loading: payrollLoading, refetch: payrollRefetch } = useData(() => hrApi.payrollPeriods.list(), []);

  const employees = (empData?.data as any[]) || [];
  const departments = (deptData?.data as any[]) || [];
  const attendance = (attData?.data as any[]) || [];
  const leaveRequests = (leaveData?.data as any[]) || [];
  const payrollPeriods = (payrollData?.data as any[]) || [];

  async function refetchCurrentTab() {
    if (tab === "employees") empRefetch();
    else if (tab === "departments") deptRefetch();
    else if (tab === "attendance") attRefetch();
    else if (tab === "leave") leaveRefetch();
    else if (tab === "payroll") payrollRefetch();
  }

  function handleOpenModal() {
    setFormData({});
    setModalOpen(true);
  }

  function handleCloseModal() {
    setModalOpen(false);
    setFormData({});
    setMessage(null);
  }

  function handleFormChange(field: string, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit() {
    setSubmitting(true);
    setMessage(null);
    try {
      if (tab === "employees") {
        await hrApi.employees.create({
          first_name: formData.first_name || "",
          last_name: formData.last_name || "",
          email: formData.email,
          phone: formData.phone,
          position: formData.position,
          salary: formData.salary ? parseFloat(formData.salary) : undefined,
        });
        empRefetch();
      } else if (tab === "departments") {
        await hrApi.departments.create({ name: formData.name || "", description: formData.description });
        deptRefetch();
      } else if (tab === "leave") {
        await hrApi.leave.create({
          employee_id: parseInt(formData.employee_id || "0"),
          leave_type: formData.leave_type || "",
          start_date: formData.start_date || "",
          end_date: formData.end_date || "",
        });
        leaveRefetch();
      } else if (tab === "attendance") {
        await hrApi.attendance.create({
          employee_id: parseInt(formData.employee_id || "0"),
          date: formData.date || new Date().toISOString().split("T")[0],
          check_in: formData.check_in,
          check_out: formData.check_out,
          status: formData.status || "present",
        });
        attRefetch();
      } else if (tab === "payroll") {
        await hrApi.payslips.batchCreate({
          period_id: parseInt(formData.period_id || "0"),
          pay_type: formData.pay_type || "monthly",
          pay_value: parseFloat(formData.pay_value || "0"),
        });
        payrollRefetch();
      }
      setMessage({ type: "success", text: "Operación exitosa" });
      setFormData({});
      setTimeout(() => { setModalOpen(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al procesar la solicitud" });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLeaveAction(id: number, status: string) {
    try {
      await hrApi.leave.update(id, { status });
      leaveRefetch();
      alert(`Permiso ${status === "approved" ? "aprobado" : "rechazado"}`);
    } catch {
      alert("Error al actualizar permiso");
    }
  }

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar empleados..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Recursos Humanos</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Gestión de empleados, asistencia y nómina</p>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="primary" size="sm" className="gap-2" onClick={handleOpenModal}>
                <span className="material-symbols-outlined text-body-md">add</span>
                {tab === "employees" && "Nuevo Empleado"}
                {tab === "departments" && "Nuevo Departamento"}
                {tab === "leave" && "Nuevo Permiso"}
                {tab === "payroll" && "Generar Nómina"}
                {tab === "attendance" && "Registrar Asistencia"}
              </Button>
            </div>
          </div>

          <div className="flex gap-2 bg-surface-gray rounded-lg p-2 border border-border-subtle">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-1 px-4 py-2 text-body-md rounded-lg transition-all duration-200 ${
                  tab === t.id
                    ? "bg-surface-container-lowest text-on-surface shadow-sm font-medium"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "employees" && (
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
              {empLoading && <div className="p-8 text-center text-on-surface-variant">Cargando empleados...</div>}
              {empError && <div className="p-8 text-center text-error">{empError}</div>}
              {!empLoading && !empError && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-gray border-b border-border-subtle">
                        <th className="p-4 text-label-caps text-on-surface-variant">Nombre</th>
                        <th className="p-4 text-label-caps text-on-surface-variant">Departamento</th>
                        <th className="p-4 text-label-caps text-on-surface-variant">Cargo</th>
                        <th className="p-4 text-label-caps text-on-surface-variant">Email</th>
                        <th className="p-4 text-label-caps text-on-surface-variant">Salario</th>
                        <th className="p-4 text-label-caps text-on-surface-variant">Ingreso</th>
                        <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                        <th className="p-4"></th>
                      </tr>
                    </thead>
                    <tbody className="text-table-data">
                      {employees.map((emp: any) => (
                        <tr key={emp.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => router.push(`/hr/employees/${emp.id}`)}>
                          <td className="p-4">
                            <Link href={`/hr/employees/${emp.id}`} className="text-on-surface font-medium hover:text-primary transition-colors flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-primary-container/10 flex items-center justify-center">
                                <span className="material-symbols-outlined text-primary-container text-body-md">person</span>
                              </div>
                              {emp.first_name} {emp.last_name}
                            </Link>
                          </td>
                          <td className="p-4 text-on-surface-variant">{emp.department_name || emp.department_id || "—"}</td>
                          <td className="p-4 text-on-surface">{emp.position || "—"}</td>
                          <td className="p-4 text-on-surface-variant">{emp.email || "—"}</td>
                          <td className="p-4 text-on-surface">{emp.salary ? formatCurrency(emp.salary) : "—"}</td>
                          <td className="p-4 text-on-surface-variant">{emp.hire_date?.split("T")[0] || "—"}</td>
                          <td className="p-4">
                            <Badge variant={statusBadge[emp.status]?.variant || "info"}>
                              {statusBadge[emp.status]?.label || emp.status || "—"}
                            </Badge>
                          </td>
                          <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu
                              trigger={
                                <button className="text-on-surface-variant hover:text-primary transition-colors">
                                  <span className="material-symbols-outlined text-body-lg">more_vert</span>
                                </button>
                              }
                              items={[
                                { label: "Editar", icon: "edit", onClick: () => alert(`Editar empleado ${emp.first_name} ${emp.last_name}`) },
                                { label: "Ver Detalle", icon: "visibility", onClick: () => router.push(`/hr/employees/${emp.id}`) },
                                { label: "Desactivar", icon: "block", onClick: async () => {
                                  try {
                                    await hrApi.employees.update(emp.id, { status: "terminated" } as any);
                                    empRefetch();
                                    alert("Empleado desactivado");
                                  } catch { alert("Error al desactivar empleado"); }
                                }, danger: true },
                              ]}
                            />
                          </td>
                        </tr>
                      ))}
                      {employees.length === 0 && (
                        <tr><td colSpan={8} className="p-8 text-center text-on-surface-variant">No hay empleados registrados</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === "departments" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {deptLoading && <div className="col-span-full p-8 text-center text-on-surface-variant">Cargando departamentos...</div>}
              {departments.map((dept: any) => (
                <div key={dept.id} className="block bg-surface-container-lowest border border-border-subtle rounded-lg p-6 hover:shadow-sm transition-shadow cursor-pointer">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-headline-md text-on-surface">{dept.name}</h3>
                      <p className="text-body-md text-on-surface-variant mt-2">{dept.description || "Sin descripción"}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-primary-container/10 flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary-container text-body-lg">groups</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-border-subtle">
                    <div>
                      <p className="text-label-sm text-on-surface-variant">Empleados</p>
                      <p className="text-headline-md text-on-surface">{dept.employee_count || "—"}</p>
                    </div>
                  </div>
                </div>
              ))}
              {!deptLoading && departments.length === 0 && (
                <div className="col-span-full p-8 text-center text-on-surface-variant">No hay departamentos registrados</div>
              )}
            </div>
          )}

          {tab === "attendance" && (
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
              <div className="p-4 border-b border-border-subtle flex justify-between items-center bg-surface-gray">
                <h3 className="text-label-caps text-on-surface">Registro de Asistencia</h3>
              </div>
              {attLoading && <div className="p-8 text-center text-on-surface-variant">Cargando asistencia...</div>}
              {!attLoading && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-border-subtle">
                        <th className="p-4 text-label-caps text-on-surface-variant">Empleado</th>
                        <th className="p-4 text-label-caps text-on-surface-variant">Entrada</th>
                        <th className="p-4 text-label-caps text-on-surface-variant">Salida</th>
                        <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="text-table-data">
                      {attendance.map((a: any, i: number) => (
                        <tr key={a.id || i} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors">
                          <td className="p-4 text-on-surface font-medium">{a.employee_name || `Empleado #${a.employee_id}`}</td>
                          <td className="p-4 text-on-surface-variant">{a.check_in || "—"}</td>
                          <td className="p-4 text-on-surface-variant">{a.check_out || "—"}</td>
                          <td className="p-4">
                            <Badge variant={attendanceBadge[a.status]?.variant || "info"}>
                              {attendanceBadge[a.status]?.label || a.status || "—"}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                      {attendance.length === 0 && (
                        <tr><td colSpan={4} className="p-8 text-center text-on-surface-variant">No hay registros de asistencia</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === "leave" && (
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
              {leaveLoading && <div className="p-8 text-center text-on-surface-variant">Cargando permisos...</div>}
              {!leaveLoading && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-gray border-b border-border-subtle">
                        <th className="p-4 text-label-caps text-on-surface-variant">Empleado</th>
                        <th className="p-4 text-label-caps text-on-surface-variant">Tipo</th>
                        <th className="p-4 text-label-caps text-on-surface-variant">Desde</th>
                        <th className="p-4 text-label-caps text-on-surface-variant">Hasta</th>
                        <th className="p-4 text-label-caps text-on-surface-variant">Días</th>
                        <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                        <th className="p-4"></th>
                      </tr>
                    </thead>
                    <tbody className="text-table-data">
                      {leaveRequests.map((lr: any) => (
                        <tr key={lr.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors">
                          <td className="p-4 text-on-surface font-medium">{lr.employee_name || `Empleado #${lr.employee_id}`}</td>
                          <td className="p-4 text-on-surface-variant">{lr.leave_type || "—"}</td>
                          <td className="p-4 text-on-surface-variant">{lr.start_date?.split("T")[0] || "—"}</td>
                          <td className="p-4 text-on-surface-variant">{lr.end_date?.split("T")[0] || "—"}</td>
                          <td className="p-4 text-on-surface">{lr.days || "—"}</td>
                          <td className="p-4">
                            <Badge variant={leaveStatusBadge[lr.status]?.variant || "info"}>
                              {leaveStatusBadge[lr.status]?.label || lr.status || "—"}
                            </Badge>
                          </td>
                          <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu
                              trigger={
                                <button className="text-on-surface-variant hover:text-primary transition-colors">
                                  <span className="material-symbols-outlined text-body-lg">more_vert</span>
                                </button>
                              }
                              items={[
                                { label: "Aprobar", icon: "check_circle", onClick: () => handleLeaveAction(lr.id, "approved") },
                                { label: "Rechazar", icon: "cancel", onClick: () => handleLeaveAction(lr.id, "rejected"), danger: true },
                                { label: "Ver Detalle", icon: "visibility", onClick: () => alert(`Permiso #${lr.id}`) },
                              ]}
                            />
                          </td>
                        </tr>
                      ))}
                      {leaveRequests.length === 0 && (
                        <tr><td colSpan={7} className="p-8 text-center text-on-surface-variant">No hay permisos registrados</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === "payroll" && (
            <div className="flex flex-col gap-4">
              {payrollLoading && <div className="p-8 text-center text-on-surface-variant">Cargando períodos de nómina...</div>}
              {!payrollLoading && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {payrollPeriods.map((pp: any) => (
                      <div key={pp.id} className="bg-surface-container-lowest border border-border-subtle rounded-lg p-4 cursor-pointer hover:shadow-sm transition-shadow" onClick={() => alert(`Ver detalle: ${pp.name || pp.id}`)}>
                        <div className="flex justify-between items-start mb-3">
                          <span className="text-label-caps text-on-surface-variant">{pp.name || `Período #${pp.id}`}</span>
                          <Badge variant={payrollStatusBadge[pp.status]?.variant || "info"}>
                            {payrollStatusBadge[pp.status]?.label || pp.status || "—"}
                          </Badge>
                        </div>
                        <p className="text-headline-md text-on-surface mb-2">—</p>
                        <p className="text-label-sm text-on-surface-variant">{pp.start_date?.split("T")[0]} — {pp.end_date?.split("T")[0]}</p>
                      </div>
                    ))}
                    {payrollPeriods.length === 0 && (
                      <div className="col-span-full p-8 text-center text-on-surface-variant">No hay períodos de nómina</div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </PageLayout>

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setMessage(null); }} title={
        tab === "employees" ? "Nuevo Empleado" :
        tab === "departments" ? "Nuevo Departamento" :
        tab === "leave" ? "Nuevo Permiso" :
        tab === "attendance" ? "Registrar Asistencia" :
        tab === "payroll" ? "Generar Nómina" : "Nuevo"
      }>
        {tab === "employees" && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Nombres</label>
                <input type="text" value={formData.first_name || ""} onChange={(e) => handleFormChange("first_name", e.target.value)}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" placeholder="Ana" />
              </div>
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Apellidos</label>
                <input type="text" value={formData.last_name || ""} onChange={(e) => handleFormChange("last_name", e.target.value)}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" placeholder="Martínez" />
              </div>
            </div>
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">Email</label>
              <input type="email" value={formData.email || ""} onChange={(e) => handleFormChange("email", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" placeholder="ana@oriane.com" />
            </div>
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">Teléfono</label>
              <input type="text" value={formData.phone || ""} onChange={(e) => handleFormChange("phone", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" placeholder="+593 99 111 2233" />
            </div>
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">Cargo</label>
              <input type="text" value={formData.position || ""} onChange={(e) => handleFormChange("position", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" placeholder="Ejecutiva de Ventas" />
            </div>
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">Salario (USD)</label>
              <input type="number" value={formData.salary || ""} onChange={(e) => handleFormChange("salary", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" placeholder="1800" />
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
              <Button variant="primary" size="sm" type="button" onClick={handleSubmit} disabled={submitting}>{submitting ? "Creando..." : "Crear Empleado"}</Button>
            </div>
          </div>
        )}
        {tab === "departments" && (
          <div className="flex flex-col gap-4">
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">Nombre del Departamento</label>
              <input type="text" value={formData.name || ""} onChange={(e) => handleFormChange("name", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" placeholder="Nuevo Departamento" />
            </div>
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">Descripción</label>
              <textarea value={formData.description || ""} onChange={(e) => handleFormChange("description", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors resize-none" rows={3} placeholder="Descripción del departamento" />
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
              <Button variant="primary" size="sm" type="button" onClick={handleSubmit} disabled={submitting}>{submitting ? "Creando..." : "Crear Departamento"}</Button>
            </div>
          </div>
        )}
        {tab === "leave" && (
          <div className="flex flex-col gap-4">
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">ID del Empleado</label>
              <input type="number" value={formData.employee_id || ""} onChange={(e) => handleFormChange("employee_id", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" placeholder="1" />
            </div>
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">Tipo de Permiso</label>
              <select value={formData.leave_type || ""} onChange={(e) => handleFormChange("leave_type", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors">
                <option value="">Seleccionar...</option>
                <option value="Vacaciones">Vacaciones</option>
                <option value="Personal">Personal</option>
                <option value="Médico">Médico</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Fecha Inicio</label>
                <input type="date" value={formData.start_date || ""} onChange={(e) => handleFormChange("start_date", e.target.value)}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" />
              </div>
              <div>
                <label className="text-label-sm text-on-surface-variant block mb-1">Fecha Fin</label>
                <input type="date" value={formData.end_date || ""} onChange={(e) => handleFormChange("end_date", e.target.value)}
                  className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
              <Button variant="primary" size="sm" type="button" onClick={handleSubmit} disabled={submitting}>{submitting ? "Creando..." : "Crear Permiso"}</Button>
            </div>
          </div>
        )}
        {tab === "attendance" && (
          <div className="flex flex-col gap-4">
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">ID del Empleado</label>
              <input type="number" value={formData.employee_id || ""} onChange={(e) => handleFormChange("employee_id", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" placeholder="1" />
            </div>
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">Fecha</label>
              <input type="date" value={formData.date || ""} onChange={(e) => handleFormChange("date", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" />
            </div>
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">Entrada</label>
              <input type="time" value={formData.check_in || ""} onChange={(e) => handleFormChange("check_in", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" />
            </div>
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">Salida</label>
              <input type="time" value={formData.check_out || ""} onChange={(e) => handleFormChange("check_out", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" />
            </div>
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">Estado</label>
              <select value={formData.status || "present"} onChange={(e) => handleFormChange("status", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors">
                <option value="present">Presente</option>
                <option value="absent">Ausente</option>
                <option value="late">Tardanza</option>
              </select>
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
              <Button variant="primary" size="sm" type="button" onClick={handleSubmit} disabled={submitting}>{submitting ? "Creando..." : "Registrar"}</Button>
            </div>
          </div>
        )}
        {tab === "payroll" && (
          <div className="flex flex-col gap-4">
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">ID del Período</label>
              <input type="number" value={formData.period_id || ""} onChange={(e) => handleFormChange("period_id", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" placeholder="1" />
            </div>
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">Tipo de Pago</label>
              <select value={formData.pay_type || "monthly"} onChange={(e) => handleFormChange("pay_type", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors">
                <option value="monthly">Mensual</option>
                <option value="biweekly">Quincenal</option>
              </select>
            </div>
            <div>
              <label className="text-label-sm text-on-surface-variant block mb-1">Monto a Procesar</label>
              <input type="number" value={formData.pay_value || ""} onChange={(e) => handleFormChange("pay_value", e.target.value)}
                className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" placeholder="0.00" />
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
              <Button variant="primary" size="sm" type="button" onClick={handleSubmit} disabled={submitting}>{submitting ? "Generando..." : "Generar Nómina"}</Button>
            </div>
          </div>
        )}
        {message && (
          <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
        )}
      </Modal>
    </>
  );
}
