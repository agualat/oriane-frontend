"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { StatCard } from "@/components/ui/StatCard";
import { useRouter } from "next/navigation";
import { useData } from "@/hooks/useData";
import { reportsApi } from "@/lib/services";

const tabs = [
  { id: "financial", label: "Financieros" },
  { id: "sales", label: "Ventas" },
  { id: "inventory", label: "Inventario" },
  { id: "tax", label: "Impuestos" },
  { id: "hr", label: "RRHH" },
];

const monthDates = (offset = 0) => {
  const d = new Date();
  d.setMonth(d.getMonth() + offset);
  const from = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
  const to = new Date().toISOString().split("T")[0];
  return { from, to };
};

const reportMap: Record<string, { name: string; apiFn: () => Promise<any> }> = {
  "Balance General": { name: "Balance General", apiFn: () => reportsApi.balanceSheet() },
  "Estado de Resultados": { name: "Estado de Resultados", apiFn: () => {
    const { from, to } = monthDates();
    return reportsApi.incomeStatement(from, to);
  }},
  "Flujo de Caja": { name: "Flujo de Caja", apiFn: () => {
    const { from, to } = monthDates();
    return reportsApi.cashFlow(from, to);
  }},
  "Balance de Comprobación": { name: "Balance de Comprobación", apiFn: () => reportsApi.trialBalance() },
  "Ventas por Producto": { name: "Ventas por Producto", apiFn: () => {
    const { from, to } = monthDates();
    return reportsApi.salesByProduct(from, to);
  }},
  "Ventas por Cliente": { name: "Ventas por Cliente", apiFn: () => {
    const { from, to } = monthDates();
    return reportsApi.salesByCustomer(from, to);
  }},
  "Ventas por Vendedor": { name: "Ventas por Vendedor", apiFn: () => {
    const { from, to } = monthDates();
    return reportsApi.salesBySeller(from, to);
  }},
  "Resumen de Ventas": { name: "Resumen de Ventas", apiFn: () => {
    const { from, to } = monthDates();
    return reportsApi.salesSummary(from, to);
  }},
  "CxC por Edad": { name: "CxC por Edad", apiFn: () => reportsApi.agedReceivables() },
  "CxP por Edad": { name: "CxP por Edad", apiFn: () => reportsApi.agedPayables() },
};

const reportData: Record<string, { name: string; type: string; date: string; size: string; status: "ready" | "generating" | "scheduled" }[]> = {
  financial: [
    { name: "Balance General", type: "PDF", date: new Date().toLocaleDateString(), size: "—", status: "ready" },
    { name: "Estado de Resultados", type: "PDF", date: new Date().toLocaleDateString(), size: "—", status: "ready" },
    { name: "Flujo de Caja", type: "XLSX", date: new Date().toLocaleDateString(), size: "—", status: "ready" },
    { name: "Balance de Comprobación", type: "PDF", date: new Date().toLocaleDateString(), size: "—", status: "ready" },
    { name: "CxC por Edad", type: "XLSX", date: new Date().toLocaleDateString(), size: "—", status: "ready" },
    { name: "CxP por Edad", type: "XLSX", date: new Date().toLocaleDateString(), size: "—", status: "ready" },
  ],
  sales: [
    { name: "Ventas por Producto", type: "XLSX", date: new Date().toLocaleDateString(), size: "—", status: "ready" },
    { name: "Ventas por Cliente", type: "PDF", date: new Date().toLocaleDateString(), size: "—", status: "ready" },
    { name: "Ventas por Vendedor", type: "XLSX", date: new Date().toLocaleDateString(), size: "—", status: "ready" },
    { name: "Resumen de Ventas", type: "PDF", date: new Date().toLocaleDateString(), size: "—", status: "ready" },
  ],
  inventory: [],
  tax: [],
  hr: [],
};

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState("financial");
  const [period, setPeriod] = useState("Junio 2026");
  const router = useRouter();

  const loadingStates = Object.fromEntries(
    Object.values(reportMap).map(r => [r.name, false])
  );

  async function handleExport(reportName: string) {
    const report = reportMap[reportName];
    if (!report) {
      alert(`Descargando ${reportName}...`);
      return;
    }
    try {
      const result = await report.apiFn();
      alert(`Reporte "${reportName}" generado exitosamente`);
    } catch {
      alert("Error al generar el reporte");
    }
  }

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar informes..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Informes</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Reportes pre-generados del sistema</p>
            </div>
            <div className="flex items-center gap-4">
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
              >
                <option>Junio 2026</option>
                <option>Mayo 2026</option>
                <option>Abril 2026</option>
                <option>Personalizado...</option>
              </select>
              <Button variant="primary" size="sm" className="gap-2" onClick={async () => {
                for (const r of reportData[activeTab]) {
                  await handleExport(r.name);
                }
              }}>
                <span className="material-symbols-outlined text-body-md">download</span>
                Exportar Todo
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Reportes Listos" value={reportData[activeTab].filter(r => r.status === "ready").length.toString()} circleColor="bg-success-green/15" textColor="text-success-green" />
            <StatCard label="Generándose" value={reportData[activeTab].filter(r => r.status === "generating").length.toString()} />
            <StatCard label="Programados" value={reportData[activeTab].filter(r => r.status === "scheduled").length.toString()} circleColor="bg-primary-container/30" textColor="text-primary-container" />
            <StatCard label="Total" value={reportData[activeTab].length.toString()} circleColor="bg-secondary-container" />
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="border-b border-border-subtle">
              <div className="flex overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-6 py-3 text-label-caps whitespace-nowrap transition-colors relative ${
                      activeTab === tab.id
                        ? "text-primary-container font-semibold"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    {tab.label}
                    {activeTab === tab.id && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-container" />
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">Nombre del Reporte</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Tipo</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Fecha</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Tamaño</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Estado</th>
                    <th className="p-4 text-right"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {reportData[activeTab].map((r, i) => (
                    <tr key={i} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => router.push("#")}>
                      <td className="p-4 text-on-surface font-medium">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-body-md text-on-surface-variant">description</span>
                          {r.name}
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge variant="neutral">{r.type}</Badge>
                      </td>
                      <td className="p-4 text-on-surface-variant">{r.date}</td>
                      <td className="p-4 text-right text-on-surface-variant">{r.size}</td>
                      <td className="p-4">
                        <Badge variant={r.status === "ready" ? "success" : r.status === "generating" ? "warning" : "info"}>
                          {r.status === "ready" ? "Listo" : r.status === "generating" ? "Generando" : "Programado"}
                        </Badge>
                      </td>
                      <td className="p-4 text-right">
                        <Button
                          variant="secondary" size="sm" className="gap-2"
                          disabled={r.status !== "ready"}
                          onClick={(e) => { e.stopPropagation(); handleExport(r.name); }}
                        >
                          <span className="material-symbols-outlined text-body-md">download</span>
                          Descargar
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </PageLayout>
    </>
  );
}
