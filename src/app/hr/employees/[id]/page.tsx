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
import { hrApi } from "@/lib/services";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { data, loading, error } = useData(() => hrApi.employees.get(id), [id]);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveType, setLeaveType] = useState("vacations");
  const [leaveStart, setLeaveStart] = useState("");
  const [leaveEnd, setLeaveEnd] = useState("");
  const [leaveReason, setLeaveReason] = useState("");

  const rawEmp = data?.data;
  const employee = rawEmp
    ? {
        id: rawEmp.id,
        name: `${rawEmp.first_name} ${rawEmp.last_name}`,
        department: rawEmp.department?.name ?? "—",
        position: rawEmp.position ?? "—",
        email: rawEmp.email ?? "—",
        phone: rawEmp.phone ?? "—",
        status: rawEmp.status,
        salary: rawEmp.salary,
        hireDate: rawEmp.hire_date
          ? new Date(rawEmp.hire_date).toLocaleDateString("es-EC", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "—",
        birthDate: "—",
        address: "—",
        emergencyContact: "—",
        idNumber: "—",
        contractType: "—",
        workHistory: [] as { company: string; period: string; role: string }[],
        leaveBalance: { vacations: 0, personal: 0, medical: 0 },
        recentPayslips: [] as { period: string; gross: number; net: number; status: string }[],
      }
    : null;

  const handleEdit = () => {
    alert("Funcionalidad de edición en desarrollo");
  };

  const handleViewPayslips = () => {
    router.push("/hr/payroll");
  };

  const handleRequestLeave = async () => {
    if (!leaveStart || !leaveEnd) {
      alert("Debe ingresar fecha de inicio y fin");
      return;
    }
    try {
      await hrApi.leave.create({
        employee_id: id,
        leave_type: leaveType,
        start_date: leaveStart,
        end_date: leaveEnd,
        reason: leaveReason || undefined,
      });
      setShowLeaveModal(false);
      setLeaveType("vacations");
      setLeaveStart("");
      setLeaveEnd("");
      setLeaveReason("");
      alert("Solicitud de permiso creada exitosamente");
    } catch {
      alert("Error al crear la solicitud de permiso");
    }
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar empleados..." />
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
        <Navbar searchPlaceholder="Buscar empleados..." />
        <PageLayout>
          <div className="flex items-center justify-center h-64">
            <p className="text-body-md text-error-red">Error: {error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  if (!employee) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar empleados..." />
        <PageLayout>
          <div className="flex items-center justify-center h-64">
            <p className="text-body-md text-on-surface-variant">Empleado no encontrado</p>
          </div>
        </PageLayout>
      </>
    );
  }

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar empleados..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant mb-2">
            <Link href="/hr" className="hover:text-primary transition-colors">RRHH</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">{employee.name}</span>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-primary-container/10 flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-primary-container text-headline-lg">person</span>
                </div>
                <div>
                  <div className="flex items-center gap-4 mb-2">
                    <h2 className="text-headline-lg text-on-surface">{employee.name}</h2>
                    <Badge variant={employee.status === "active" ? "info" : "neutral"}>
                      {employee.status === "active" ? "Activo" : "Inactivo"}
                    </Badge>
                  </div>
                  <p className="text-body-md text-on-surface-variant">{employee.position} · {employee.department}</p>
                  <div className="flex items-center gap-4 mt-3 text-body-md text-on-surface-variant">
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-body-md">mail</span>
                      {employee.email}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-body-md">phone</span>
                      {employee.phone}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-headline-lg text-primary-container">{formatCurrency(employee.salary)}</span>
                <span className="text-label-sm text-on-surface-variant">Salario mensual</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
              <Button variant="primary" size="sm" className="gap-2" onClick={handleEdit}>
                <span className="material-symbols-outlined text-body-md">edit</span>
                Editar
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleViewPayslips}>
                <span className="material-symbols-outlined text-body-md">payments</span>
                Ver Nóminas
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={() => { setLeaveType("vacations"); setLeaveStart(""); setLeaveEnd(""); setLeaveReason(""); setShowLeaveModal(true); }}>
                <span className="material-symbols-outlined text-body-md">event</span>
                Solicitar Permiso
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
                <h3 className="text-headline-md text-on-surface mb-4">Información General</h3>
                <dl className="space-y-3">
                  {[
                    { label: "Cédula", value: employee.idNumber },
                    { label: "Fecha de Nacimiento", value: employee.birthDate },
                    { label: "Dirección", value: employee.address },
                    { label: "Tipo de Contrato", value: employee.contractType },
                    { label: "Fecha de Ingreso", value: employee.hireDate },
                  ].map((item) => (
                    <div key={item.label} className="flex justify-between py-2 border-b border-border-subtle/50">
                      <dt className="text-label-sm text-on-surface-variant">{item.label}</dt>
                      <dd className="text-body-md text-on-surface text-right">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
                <h3 className="text-headline-md text-on-surface mb-4">Contacto de Emergencia</h3>
                <div className="flex items-center gap-4 p-4 bg-surface-gray rounded-lg">
                  <span className="material-symbols-outlined text-on-surface-variant text-body-lg">emergency</span>
                  <span className="text-body-md text-on-surface">{employee.emergencyContact}</span>
                </div>
                <h3 className="text-headline-md text-on-surface mt-6 mb-4">Historial Laboral</h3>
                {employee.workHistory.length === 0 ? (
                  <p className="text-body-md text-on-surface-variant">Sin historial registrado</p>
                ) : (
                  <div className="space-y-3">
                    {employee.workHistory.map((wh, i) => (
                      <div key={i} className="flex items-start gap-4 p-4 rounded-lg border border-border-subtle">
                        <div className="w-2 h-2 rounded-full bg-primary-container mt-2" />
                        <div>
                          <p className="text-body-md font-medium text-on-surface">{wh.company}</p>
                          <p className="text-label-sm text-on-surface-variant">{wh.role} · {wh.period}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-6">
              <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
                <h3 className="text-headline-md text-on-surface mb-4">Saldo de Permisos</h3>
                {employee.leaveBalance.vacations === 0 && employee.leaveBalance.personal === 0 && employee.leaveBalance.medical === 0 ? (
                  <p className="text-body-md text-on-surface-variant">Sin información de permisos</p>
                ) : (
                  <div className="space-y-4">
                    {[
                      { label: "Vacaciones", used: 0, total: employee.leaveBalance.vacations, color: "bg-primary-container" },
                      { label: "Personales", used: 0, total: employee.leaveBalance.personal, color: "bg-secondary-fixed-dim" },
                      { label: "Médicos", used: 0, total: employee.leaveBalance.medical, color: "bg-success-green" },
                    ].map((item) => (
                      <div key={item.label}>
                        <div className="flex justify-between text-body-md mb-2">
                          <span className="text-on-surface">{item.label}</span>
                          <span className="text-on-surface-variant">{item.used}/{item.total} días</span>
                        </div>
                        <div className="h-2 bg-surface-gray rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.total > 0 ? (item.used / item.total) * 100 : 0}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
                <h3 className="text-headline-md text-on-surface mb-4">Últimas Nóminas</h3>
                {employee.recentPayslips.length === 0 ? (
                  <p className="text-body-md text-on-surface-variant">Sin nóminas registradas</p>
                ) : (
                  <div className="space-y-3">
                    {employee.recentPayslips.map((ps, i) => (
                      <div key={i} className="flex justify-between items-center p-4 rounded-lg border border-border-subtle">
                        <div>
                          <p className="text-body-md text-on-surface">{ps.period}</p>
                          <p className="text-label-sm text-on-surface-variant">Neto: {formatCurrency(ps.net)}</p>
                        </div>
                        <Badge variant="success">Pagado</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <Modal open={showLeaveModal} onClose={() => setShowLeaveModal(false)} title="Solicitar Permiso">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Tipo de permiso</label>
              <select
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value)}
              >
                <option value="vacations">Vacaciones</option>
                <option value="personal">Personal</option>
                <option value="medical">Médico</option>
              </select>
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Fecha de inicio</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="date"
                value={leaveStart}
                onChange={(e) => setLeaveStart(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Fecha de fin</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="date"
                value={leaveEnd}
                onChange={(e) => setLeaveEnd(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Motivo</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="text"
                value={leaveReason}
                onChange={(e) => setLeaveReason(e.target.value)}
                placeholder="Motivo del permiso"
              />
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" onClick={() => setShowLeaveModal(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={handleRequestLeave}>Solicitar</Button>
            </div>
          </div>
        </Modal>
      </PageLayout>
    </>
  );
}
