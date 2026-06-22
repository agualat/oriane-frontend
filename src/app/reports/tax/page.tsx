"use client";

import { useState, useCallback } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { taxReportsApi } from "@/lib/services";
import { formatCurrency, formatDate } from "@/lib/utils";

// ── Types ────────────────────────────────────────────────────────────────────

interface SummaryRow {
  tax_rate: number;
  tax_code?: string;
  taxable_base: number;
  tax_amount: number;
  invoice_count: number;
}

interface PurchaseLedgerRow {
  supplier_ruc: string;
  supplier_name: string;
  document_number: string;
  date: string;
  subtotal: number;
  tax: number;
  total: number;
}

interface SalesLedgerRow {
  customer_ruc: string;
  customer_name: string;
  invoice_number: string;
  date: string;
  subtotal: number;
  tax: number;
  total: number;
}

type TabId = "summary" | "purchases" | "sales";

interface TabConfig {
  id: TabId;
  label: string;
}

const tabs: TabConfig[] = [
  { id: "summary", label: "Resumen de Impuestos" },
  { id: "purchases", label: "Registro de Compras" },
  { id: "sales", label: "Registro de Ventas" },
];

// ── Helpers ──────────────────────────────────────────────────────────────────

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function firstDayOfMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

// ── Page Component ───────────────────────────────────────────────────────────

export default function TaxReportsPage() {
  const [activeTab, setActiveTab] = useState<TabId>("summary");

  // Date filters per tab so switching preserves each tab's range
  const [dateFrom, setDateFrom] = useState<Record<TabId, string>>({
    summary: firstDayOfMonth(),
    purchases: firstDayOfMonth(),
    sales: firstDayOfMonth(),
  });
  const [dateTo, setDateTo] = useState<Record<TabId, string>>({
    summary: todayISO(),
    purchases: todayISO(),
    sales: todayISO(),
  });

  // Data per tab
  const [summaryData, setSummaryData] = useState<SummaryRow[] | null>(null);
  const [purchaseData, setPurchaseData] = useState<PurchaseLedgerRow[] | null>(null);
  const [salesData, setSalesData] = useState<SalesLedgerRow[] | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generated, setGenerated] = useState(false);

  const handleGenerate = useCallback(async () => {
    setLoading(true);
    setError(null);
    setGenerated(false);

    try {
      const from = dateFrom[activeTab];
      const to = dateTo[activeTab];

      if (activeTab === "summary") {
        const res = await taxReportsApi.summary(from, to);
        if (res.success && Array.isArray(res.data)) {
          setSummaryData(res.data as SummaryRow[]);
        } else {
          setSummaryData([]);
          setError("No se obtuvieron datos de resumen de impuestos");
        }
      } else if (activeTab === "purchases") {
        const res = await taxReportsApi.purchaseLedger(from, to);
        if (res.success && Array.isArray(res.data)) {
          setPurchaseData(res.data as PurchaseLedgerRow[]);
        } else {
          setPurchaseData([]);
          setError("No se obtuvieron datos del registro de compras");
        }
      } else if (activeTab === "sales") {
        const res = await taxReportsApi.salesLedger(from, to);
        if (res.success && Array.isArray(res.data)) {
          setSalesData(res.data as SalesLedgerRow[]);
        } else {
          setSalesData([]);
          setError("No se obtuvieron datos del registro de ventas");
        }
      }
      setGenerated(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al generar el reporte");
    } finally {
      setLoading(false);
    }
  }, [activeTab, dateFrom, dateTo]);

  function updateDateFrom(tab: TabId, value: string) {
    setDateFrom((prev) => ({ ...prev, [tab]: value }));
  }

  function updateDateTo(tab: TabId, value: string) {
    setDateTo((prev) => ({ ...prev, [tab]: value }));
  }

  // ── Render helpers ────────────────────────────────────────────────────────

  function renderDateFilters() {
    const from = dateFrom[activeTab];
    const to = dateTo[activeTab];

    return (
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-label-sm text-on-surface-variant">Desde</label>
          <input
            type="date"
            value={from}
            onChange={(e) => updateDateFrom(activeTab, e.target.value)}
            className="px-3 py-1.5 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-label-sm text-on-surface-variant">Hasta</label>
          <input
            type="date"
            value={to}
            onChange={(e) => updateDateTo(activeTab, e.target.value)}
            className="px-3 py-1.5 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
          />
        </div>
        <Button
          variant="primary"
          size="sm"
          className="gap-2"
          disabled={loading}
          onClick={handleGenerate}
        >
          <span className="material-symbols-outlined text-body-md">
            file_present
          </span>
          {loading ? "Generando..." : "Generar Reporte"}
        </Button>
        {generated && !error && (
          <Badge variant="success">Reporte generado</Badge>
        )}
      </div>
    );
  }

  function renderSummaryTable() {
    const data = summaryData;
    if (!data) {
      return (
        <div className="text-center py-12 text-on-surface-variant text-body-md">
          Seleccione un rango de fechas y presione &quot;Generar Reporte&quot;
        </div>
      );
    }

    if (data.length === 0) {
      return (
        <div className="text-center py-12 text-on-surface-variant text-body-md">
          No se encontraron datos para el período seleccionado
        </div>
      );
    }

    const totalBase = data.reduce((s, r) => s + r.taxable_base, 0);
    const totalTax = data.reduce((s, r) => s + r.tax_amount, 0);
    const totalInvoices = data.reduce((s, r) => s + r.invoice_count, 0);

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-gray border-b border-border-subtle">
              <th className="p-4 text-label-caps text-on-surface-variant">
                Tarifa Impositiva
              </th>
              <th className="p-4 text-label-caps text-on-surface-variant text-right">
                Base Imponible
              </th>
              <th className="p-4 text-label-caps text-on-surface-variant text-right">
                Valor Impuesto
              </th>
              <th className="p-4 text-label-caps text-on-surface-variant text-right">
                N° Facturas
              </th>
            </tr>
          </thead>
          <tbody className="text-table-data">
            {data.map((row, i) => (
              <tr
                key={i}
                className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors"
              >
                <td className="p-4 text-on-surface font-medium">
                  {row.tax_code ? `${row.tax_code} – ` : ""}
                  {row.tax_rate}%
                </td>
                <td className="p-4 text-right text-on-surface">
                  {formatCurrency(row.taxable_base)}
                </td>
                <td className="p-4 text-right text-on-surface">
                  {formatCurrency(row.tax_amount)}
                </td>
                <td className="p-4 text-right text-on-surface">
                  {row.invoice_count}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-surface-gray/70 border-t-2 border-border-subtle font-semibold">
              <td className="p-4 text-label-caps text-on-surface">Totales</td>
              <td className="p-4 text-right text-label-caps text-on-surface">
                {formatCurrency(totalBase)}
              </td>
              <td className="p-4 text-right text-label-caps text-on-surface">
                {formatCurrency(totalTax)}
              </td>
              <td className="p-4 text-right text-label-caps text-on-surface">
                {totalInvoices}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    );
  }

  function renderPurchaseTable() {
    const data = purchaseData;
    if (!data) {
      return (
        <div className="text-center py-12 text-on-surface-variant text-body-md">
          Seleccione un rango de fechas y presione &quot;Generar Reporte&quot;
        </div>
      );
    }

    if (data.length === 0) {
      return (
        <div className="text-center py-12 text-on-surface-variant text-body-md">
          No se encontraron datos para el período seleccionado
        </div>
      );
    }

    const totalSubtotal = data.reduce((s, r) => s + r.subtotal, 0);
    const totalTax = data.reduce((s, r) => s + r.tax, 0);
    const totalTotal = data.reduce((s, r) => s + r.total, 0);

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-gray border-b border-border-subtle">
              <th className="p-4 text-label-caps text-on-surface-variant">
                RUC Proveedor
              </th>
              <th className="p-4 text-label-caps text-on-surface-variant">
                Proveedor
              </th>
              <th className="p-4 text-label-caps text-on-surface-variant">
                Documento
              </th>
              <th className="p-4 text-label-caps text-on-surface-variant">
                Fecha
              </th>
              <th className="p-4 text-label-caps text-on-surface-variant text-right">
                Subtotal
              </th>
              <th className="p-4 text-label-caps text-on-surface-variant text-right">
                Impuesto
              </th>
              <th className="p-4 text-label-caps text-on-surface-variant text-right">
                Total
              </th>
            </tr>
          </thead>
          <tbody className="text-table-data">
            {data.map((row, i) => (
              <tr
                key={i}
                className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors"
              >
                <td className="p-4 text-on-surface font-mono text-label-sm">
                  {row.supplier_ruc}
                </td>
                <td className="p-4 text-on-surface">{row.supplier_name}</td>
                <td className="p-4 text-on-surface font-mono text-label-sm">
                  {row.document_number}
                </td>
                <td className="p-4 text-on-surface-variant">
                  {formatDate(row.date)}
                </td>
                <td className="p-4 text-right text-on-surface">
                  {formatCurrency(row.subtotal)}
                </td>
                <td className="p-4 text-right text-on-surface">
                  {formatCurrency(row.tax)}
                </td>
                <td className="p-4 text-right text-on-surface font-medium">
                  {formatCurrency(row.total)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-surface-gray/70 border-t-2 border-border-subtle font-semibold">
              <td colSpan={4} className="p-4 text-label-caps text-on-surface">
                Totales
              </td>
              <td className="p-4 text-right text-label-caps text-on-surface">
                {formatCurrency(totalSubtotal)}
              </td>
              <td className="p-4 text-right text-label-caps text-on-surface">
                {formatCurrency(totalTax)}
              </td>
              <td className="p-4 text-right text-label-caps text-on-surface">
                {formatCurrency(totalTotal)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    );
  }

  function renderSalesTable() {
    const data = salesData;
    if (!data) {
      return (
        <div className="text-center py-12 text-on-surface-variant text-body-md">
          Seleccione un rango de fechas y presione &quot;Generar Reporte&quot;
        </div>
      );
    }

    if (data.length === 0) {
      return (
        <div className="text-center py-12 text-on-surface-variant text-body-md">
          No se encontraron datos para el período seleccionado
        </div>
      );
    }

    const totalSubtotal = data.reduce((s, r) => s + r.subtotal, 0);
    const totalTax = data.reduce((s, r) => s + r.tax, 0);
    const totalTotal = data.reduce((s, r) => s + r.total, 0);

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-gray border-b border-border-subtle">
              <th className="p-4 text-label-caps text-on-surface-variant">
                RUC Cliente
              </th>
              <th className="p-4 text-label-caps text-on-surface-variant">
                Cliente
              </th>
              <th className="p-4 text-label-caps text-on-surface-variant">
                Factura
              </th>
              <th className="p-4 text-label-caps text-on-surface-variant">
                Fecha
              </th>
              <th className="p-4 text-label-caps text-on-surface-variant text-right">
                Subtotal
              </th>
              <th className="p-4 text-label-caps text-on-surface-variant text-right">
                Impuesto
              </th>
              <th className="p-4 text-label-caps text-on-surface-variant text-right">
                Total
              </th>
            </tr>
          </thead>
          <tbody className="text-table-data">
            {data.map((row, i) => (
              <tr
                key={i}
                className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors"
              >
                <td className="p-4 text-on-surface font-mono text-label-sm">
                  {row.customer_ruc}
                </td>
                <td className="p-4 text-on-surface">{row.customer_name}</td>
                <td className="p-4 text-on-surface font-mono text-label-sm">
                  {row.invoice_number}
                </td>
                <td className="p-4 text-on-surface-variant">
                  {formatDate(row.date)}
                </td>
                <td className="p-4 text-right text-on-surface">
                  {formatCurrency(row.subtotal)}
                </td>
                <td className="p-4 text-right text-on-surface">
                  {formatCurrency(row.tax)}
                </td>
                <td className="p-4 text-right text-on-surface font-medium">
                  {formatCurrency(row.total)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-surface-gray/70 border-t-2 border-border-subtle font-semibold">
              <td colSpan={4} className="p-4 text-label-caps text-on-surface">
                Totales
              </td>
              <td className="p-4 text-right text-label-caps text-on-surface">
                {formatCurrency(totalSubtotal)}
              </td>
              <td className="p-4 text-right text-label-caps text-on-surface">
                {formatCurrency(totalTax)}
              </td>
              <td className="p-4 text-right text-label-caps text-on-surface">
                {formatCurrency(totalTotal)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    );
  }

  // ── Main render ──────────────────────────────────────────────────────────

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar reportes tributarios..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          {/* Header */}
          <div>
            <h2 className="text-headline-lg text-on-surface">
              Reportes Tributarios
            </h2>
            <p className="text-body-md text-on-surface-variant mt-2">
              Reportes para declaraciones de impuestos SRI
            </p>
          </div>

          {/* Tabs */}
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

            {/* Content area */}
            <div className="p-gutter flex flex-col gap-6">
              {/* Date filters bar */}
              {renderDateFilters()}

              {/* Error message */}
              {error && (
                <div className="flex items-center gap-2 px-4 py-3 bg-error-red/10 border border-error-red/20 rounded-lg">
                  <span className="material-symbols-outlined text-error-red text-body-md">
                    error
                  </span>
                  <span className="text-body-md text-error-red">{error}</span>
                </div>
              )}

              {/* Loading skeleton */}
              {loading && (
                <div className="flex items-center justify-center py-12">
                  <div className="flex items-center gap-3 text-on-surface-variant">
                    <span className="material-symbols-outlined text-headline-md animate-spin">
                      progress_activity
                    </span>
                    <span className="text-body-md">Generando reporte...</span>
                  </div>
                </div>
              )}

              {/* Tables */}
              {!loading && activeTab === "summary" && renderSummaryTable()}
              {!loading && activeTab === "purchases" && renderPurchaseTable()}
              {!loading && activeTab === "sales" && renderSalesTable()}
            </div>
          </div>
        </div>
      </PageLayout>
    </>
  );
}
