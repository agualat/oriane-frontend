"use client";

import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { auditApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import type { AuditLog } from "@/lib/types";
import { useRouter } from "next/navigation";

export default function AuditPage() {
  const router = useRouter();
  const { data, loading, error } = useData(() => auditApi.logs(), []);

  const responseData = data?.data;
  const logs: AuditLog[] = responseData?.logs || [];

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar en auditoría..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/admin" className="hover:text-primary transition-colors">Usuarios</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">Auditoría</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Registro de Auditoría</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Historial de cambios y actividades del sistema</p>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">Fecha/Hora</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Usuario</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Acción</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Recurso</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Severidad</th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={5} className="p-8 text-center text-on-surface-variant">Cargando registros...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={5} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {logs.map((log: AuditLog, i: number) => (
                    <tr key={log.id || i} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => alert(`Auditoría: ${log.action || "Sin acción"} - ${log.table_name} (${log.timestamp || "—"})`)}>
                      <td className="p-4 text-on-surface-variant">{log.timestamp || "—"}</td>
                      <td className="p-4 text-on-surface font-medium">{log.username || "—"}</td>
                      <td className="p-4 text-on-surface">{log.action || "—"}</td>
                      <td className="p-4 text-on-surface-variant">{log.table_name || "—"}</td>
                      <td className="p-4">
                        <Badge variant="neutral">Info</Badge>
                      </td>
                    </tr>
                  ))}
                  {!loading && !error && logs.length === 0 && (
                    <tr><td colSpan={5} className="p-8 text-center text-on-surface-variant">No hay registros de auditoría</td></tr>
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
