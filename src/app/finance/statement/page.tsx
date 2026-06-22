"use client";

import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { useData } from "@/hooks/useData";
import { bankStatementsApi } from "@/lib/services";

export default function StatementPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedAccount, setSelectedAccount] = useState("");
  const [uploading, setUploading] = useState(false);

  const { data, loading, error, refetch } = useData(() => bankStatementsApi.list(), []);
  const statements = data?.bank_statements || [];

  async function handleFileUpload(file: File) {
    if (!selectedAccount) {
      alert("Seleccione una cuenta bancaria primero");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bank_account_id", selectedAccount);
      await bankStatementsApi.upload(formData);
      refetch();
      alert("Estado de cuenta importado exitosamente");
    } catch {
      alert("Error al importar el archivo");
    } finally {
      setUploading(false);
    }
  }
  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter">
          <div className="mb-8">
            <h1 className="text-headline-lg text-deep-charcoal">Cargar Estado de Cuenta</h1>
            <p className="text-body-lg text-on-surface-variant mt-2">Importa tus movimientos bancarios para iniciar el proceso de conciliación.</p>
          </div>

          <div className="flex flex-col gap-6">
            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="flex-1 w-full">
                  <h2 className="text-headline-md text-deep-charcoal mb-4">1. Configuración de Cuenta</h2>
                  <label className="block text-label-caps text-on-surface-variant mb-2">Cuenta Bancaria *</label>
                  <select
                    value={selectedAccount}
                    onChange={(e) => setSelectedAccount(e.target.value)}
                    className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors mb-6"
                  >
                    <option value="">Selecciona una cuenta</option>
                    <option value="1">Banco Santander - Cta Cte 12345</option>
                    <option value="2">Banco de Chile - Cta Cte 67890</option>
                    <option value="3">Scotiabank - Tarjeta Crédito</option>
                  </select>
                  <div className="flex gap-4">
                    <Button variant="primary" size="md" className="flex-1 gap-2" disabled={uploading} onClick={() => fileInputRef.current?.click()}>
                      <span className="material-symbols-outlined text-body-md">upload</span>
                      {uploading ? "Importando..." : "Iniciar Importación"}
                    </Button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv,.xls,.xlsx,.ofx,.qif"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file);
                      }}
                    />
                    <Button variant="secondary" size="md" onClick={() => router.push("/finance/reconciliation")}>Cancelar</Button>
                  </div>
                </div>
                <div className="flex-1 w-full">
                  <h2 className="text-headline-md text-deep-charcoal mb-4">2. Archivo a Importar</h2>
                  <div className="border-2 border-dashed border-border-subtle bg-surface-gray hover:bg-surface-container-low transition-colors rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer group" onClick={() => fileInputRef.current?.click()}>
                    <div className="flex gap-4 mb-4 text-outline group-hover:text-primary transition-colors">
                      <span className="material-symbols-outlined text-headline-lg">description</span>
                      <span className="material-symbols-outlined text-headline-lg">table_chart</span>
                      <span className="material-symbols-outlined text-headline-lg">receipt_long</span>
                    </div>
                    <p className="text-body-md text-on-surface-variant font-medium">Arrastra tus archivos aquí o haz clic para seleccionar</p>
                    <p className="text-label-sm text-outline mt-2">Formatos soportados: CSV, XLS, XLSX, OFX, QIF</p>
                    <div className="flex gap-2 mt-4">
                      <Badge>CSV</Badge>
                      <Badge>XLSX</Badge>
                      <Badge>OFX</Badge>
                      <Badge>QIF</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
              <div className="p-4 border-b border-border-subtle bg-surface-gray flex justify-between items-center">
                <h2 className="text-headline-md text-deep-charcoal">Previsualización de Datos</h2>
                <Badge>{statements.length} archivos</Badge>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-gray border-b border-border-subtle">
                      <th className="py-2 px-4 text-label-caps text-on-surface-variant w-12 text-center">#</th>
                      <th className="py-2 px-4 text-label-caps text-on-surface-variant">Fecha</th>
                      <th className="py-2 px-4 text-label-caps text-on-surface-variant">Descripción</th>
                      <th className="py-2 px-4 text-label-caps text-on-surface-variant">Documento</th>
                      <th className="py-2 px-4 text-label-caps text-on-surface-variant text-right">Debe</th>
                      <th className="py-2 px-4 text-label-caps text-on-surface-variant text-right">Haber</th>
                      <th className="py-2 px-4 text-label-caps text-on-surface-variant text-right">Saldo</th>
                    </tr>
                  </thead>
                  <tbody className="text-table-data text-on-surface">
                    {loading && (
                      <tr><td colSpan={7} className="py-12 text-center text-outline">Cargando...</td></tr>
                    )}
                    {!loading && statements.length === 0 && (
                      <tr>
                        <td className="py-12 text-center text-outline" colSpan={7}>
                          <span className="material-symbols-outlined text-headline-lg mb-2 opacity-50">table_rows</span>
                          <p className="text-body-md">Los datos aparecerán aquí una vez que cargues un archivo.</p>
                        </td>
                      </tr>
                    )}
                    {statements.map((s: any, i: number) => (
                      <tr key={s.id || i} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors">
                        <td className="py-2 px-4 text-center">{i + 1}</td>
                        <td className="py-2 px-4">{s.import_date?.split("T")[0] || "—"}</td>
                        <td className="py-2 px-4">{s.filename || "—"}</td>
                        <td className="py-2 px-4">—</td>
                        <td className="py-2 px-4 text-right">—</td>
                        <td className="py-2 px-4 text-right">—</td>
                        <td className="py-2 px-4 text-right">—</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </PageLayout>
    </>
  );
}
