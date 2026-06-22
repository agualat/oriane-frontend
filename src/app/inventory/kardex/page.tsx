"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { PageLayout } from "@/components/PageLayout";
import { useRouter } from "next/navigation";
import { useData } from "@/hooks/useData";
import { inventoryApi } from "@/lib/services";

export default function KardexPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [searchFilter, setSearchFilter] = useState("");

  const { data, loading, error } = useData(() => inventoryApi.kardex.list(), []);
  const movements = data?.data || [];

  return (
    <>
      <Sidebar />
      <Navbar showCreateNew searchPlaceholder="Search across Oriane..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="text-headline-lg text-on-surface mb-2">Movimientos de Kardex</h2>
              <p className="text-body-md text-on-surface-variant">
                Historial detallado de entradas, salidas y ajustes de inventario.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative w-80">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">inventory_2</span>
                <input
                  className="w-full pl-10 pr-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                  placeholder="Filtrar por código o nombre de producto..."
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                />
              </div>
              <Button variant="ghost" size="sm" className="p-2" onClick={() => { setPage(1); }}>
                <span className="material-symbols-outlined">filter_list</span>
              </Button>
              <Button variant="ghost" size="sm" className="p-2" onClick={() => alert("Descargando reporte de movimientos…")}>
                <span className="material-symbols-outlined">download</span>
              </Button>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            {loading && (
              <div className="p-8 text-center text-on-surface-variant">Cargando movimientos...</div>
            )}
            {error && (
              <div className="p-8 text-center text-error">{error}</div>
            )}
            {!loading && !error && (
              <>
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-gray border-b border-border-subtle">
                    <tr>
                      <th className="py-3 px-4 text-label-caps text-on-surface-variant uppercase w-32">Fecha</th>
                      <th className="py-3 px-4 text-label-caps text-on-surface-variant uppercase">Producto</th>
                      <th className="py-3 px-4 text-label-caps text-on-surface-variant uppercase w-40">Tipo</th>
                      <th className="py-3 px-4 text-label-caps text-on-surface-variant uppercase text-right w-24">Cantidad</th>
                      <th className="py-3 px-4 text-label-caps text-on-surface-variant uppercase text-right w-32">Saldo Ant.</th>
                      <th className="py-3 px-4 text-label-caps text-on-surface-variant uppercase text-right w-32">Nuevo Saldo</th>
                      <th className="py-3 px-4 text-label-caps text-on-surface-variant uppercase w-48">Doc. Referencia</th>
                    </tr>
                  </thead>
                  <tbody className="text-table-data text-on-surface divide-y divide-border-subtle">
                    {movements.map((mov: any, i: number) => (
                      <tr key={mov.id || i} className="hover:bg-surface-gray/50 transition-colors h-row-height-dense">
                        <td className="py-2 px-4 text-on-surface-variant">{mov.created_at?.split("T")[0] || mov.movement_date || "—"}</td>
                        <td className="py-2 px-4">
                          <div className="flex flex-col">
                            <span className="font-medium text-primary">#{mov.product_id}</span>
                            <span className="text-on-surface-variant text-label-sm">{mov.product_name || `Producto #${mov.product_id}`}</span>
                          </div>
                        </td>
                        <td className="py-2 px-4">
                          <span className="inline-flex items-center gap-2 px-2 py-2 rounded-lg font-medium border text-on-surface-variant bg-surface-variant border-border-subtle">
                            <span className="material-symbols-outlined text-body-md">swap_vert</span>
                            {mov.movement_type || mov.movement_reason || "—"}
                          </span>
                        </td>
                        <td className="py-2 px-4 text-right font-medium text-on-surface">{mov.quantity}</td>
                        <td className="py-2 px-4 text-right text-on-surface-variant">—</td>
                        <td className="py-2 px-4 text-right font-semibold">—</td>
                        <td className="py-2 px-4">
                          <span
                            className="text-primary hover:underline flex items-center gap-2 cursor-pointer"
                            onClick={() => mov.document_number ? alert(`Documento: ${mov.document_number}`) : alert("Sin documento de referencia")}
                          >
                            <span className="material-symbols-outlined text-body-md">description</span>
                            {mov.document_number || mov.document_type || "—"}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {movements.length === 0 && (
                      <tr><td colSpan={7} className="p-8 text-center text-on-surface-variant">No hay movimientos registrados</td></tr>
                    )}
                  </tbody>
                </table>
                <div className="border-t border-border-subtle bg-surface px-4 py-3 flex items-center justify-between">
                  <span className="text-body-md text-on-surface-variant">Mostrando {movements.length} movimientos</span>
                  <div className="flex items-center gap-2">
                    <button className="p-2 text-on-surface-variant hover:text-primary disabled:opacity-50" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>
                      <span className="material-symbols-outlined">chevron_left</span>
                    </button>
                    <span className="text-body-md px-2">Página {page}</span>
                    <button className="p-2 text-on-surface-variant hover:text-primary" onClick={() => setPage(p => p + 1)}>
                      <span className="material-symbols-outlined">chevron_right</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </PageLayout>
    </>
  );
}
