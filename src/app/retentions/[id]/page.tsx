"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PageLayout } from "@/components/PageLayout";
import { useData } from "@/hooks/useData";
import { retentionsApi } from "@/lib/services";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { RetentionCertificateItem } from "@/lib/types";

export default function RetentionDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const { data: response, loading, error } = useData(() => retentionsApi.getCertificate(id), [id]);
  const cert = response?.data;

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar retenciones..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-on-surface-variant">Cargando...</p>
          </div>
        </PageLayout>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar retenciones..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-error-red">{error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  if (!cert) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar retenciones..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-on-surface-variant">Certificado no encontrado</p>
          </div>
        </PageLayout>
      </>
    );
  }

  const items = cert.items || [];

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar retenciones..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          {/* ── Breadcrumb ── */}
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/retentions" className="hover:text-primary transition-colors">Retenciones</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">{cert.certificate_number || `RET-${String(cert.id).padStart(6, "0")}`}</span>
          </div>

          {/* ── Header Card ── */}
          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-headline-lg text-on-surface">
                    {cert.certificate_number || `RET-${String(cert.id).padStart(6, "0")}`}
                  </h2>
                  <Badge variant={cert.status === "active" ? "success" : "neutral"}>
                    {cert.status === "active" ? "Activo" : cert.status}
                  </Badge>
                </div>
                <p className="text-body-md text-on-surface-variant mt-2">
                  Proveedor: <span className="text-on-surface font-medium">{cert.supplier_name || `ID: ${cert.supplier_id || "—"}`}</span>
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-headline-lg text-on-surface">{formatCurrency(cert.total_amount || 0)}</span>
                <span className="text-label-sm text-on-surface-variant">
                  {formatDate(cert.retention_date)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-4 border-t border-border-subtle">
              {[
                { label: "Número", value: cert.certificate_number || `RET-${String(cert.id).padStart(6, "0")}` },
                { label: "Fecha", value: cert.retention_date ? formatDate(cert.retention_date) : "—" },
                { label: "Estado", value: cert.status === "active" ? "Activo" : cert.status },
                { label: "Total", value: formatCurrency(cert.total_amount || 0) },
              ].map((i) => (
                <div key={i.label}>
                  <p className="text-label-sm text-on-surface-variant">{i.label}</p>
                  <p className="text-body-md text-on-surface font-medium">{i.value}</p>
                </div>
              ))}
            </div>

            {cert.notes && (
              <div className="mt-4 pt-4 border-t border-border-subtle">
                <p className="text-label-sm text-on-surface-variant mb-1">Notas</p>
                <p className="text-body-md text-on-surface">{cert.notes}</p>
              </div>
            )}
          </div>

          {/* ── Items Table ── */}
          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="p-4 border-b border-border-subtle bg-surface-gray">
              <h3 className="text-label-caps text-on-surface">Items del Certificado</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">Tipo</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Base</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Porcentaje</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Impuesto</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Período Fiscal</th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-4 text-center text-on-surface-variant">Sin items disponibles</td>
                    </tr>
                  ) : items.map((item: RetentionCertificateItem, i: number) => (
                    <tr key={item.id || i} className="border-b border-border-subtle">
                      <td className="p-4 text-on-surface font-medium">{item.retention_type_name || `Tipo #${item.retention_type_id}`}</td>
                      <td className="p-4 text-right text-on-surface">{formatCurrency(item.base_amount)}</td>
                      <td className="p-4 text-right text-on-surface-variant">{item.percentage}%</td>
                      <td className="p-4 text-right text-on-surface font-medium">{formatCurrency(item.tax_amount)}</td>
                      <td className="p-4 text-on-surface-variant">{item.fiscal_period || "—"}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="text-table-data">
                  <tr className="border-t border-border-subtle bg-surface-gray/50">
                    <td colSpan={3} className="p-4 text-right text-headline-md text-on-surface">Total</td>
                    <td className="p-4 text-right text-headline-md text-on-surface">{formatCurrency(cert.total_amount || 0)}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* ── Actions ── */}
          <div className="flex gap-3">
            <Link href="/retentions">
              <Button variant="secondary" size="sm" className="gap-2">
                <span className="material-symbols-outlined text-body-md">arrow_back</span>
                Volver
              </Button>
            </Link>
          </div>
        </div>
      </PageLayout>
    </>
  );
}
