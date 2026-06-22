"use client";

import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PageLayout } from "@/components/PageLayout";
import { inventoryApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function StockPage() {
  const router = useRouter();
  const { data, loading, error } = useData(() => inventoryApi.stock(), []);

  return (
    <>
      <Sidebar />
      <Navbar showCreateNew searchPlaceholder="Buscar producto, SKU..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface mb-2">Stock General de Inventario</h2>
              <p className="text-body-md text-on-surface-variant">
                Vista consolidada de existencias, ubicaciones y umbrales de reabastecimiento.
              </p>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-gray border-b border-border-subtle">
                  <tr>
                    <th className="px-4 py-3 text-label-caps text-on-surface-variant uppercase">Producto</th>
                    <th className="px-4 py-3 text-label-caps text-on-surface-variant uppercase">SKU</th>
                    <th className="px-4 py-3 text-label-caps text-on-surface-variant uppercase">Bodega</th>
                    <th className="px-4 py-3 text-label-caps text-on-surface-variant uppercase text-right">Stock Actual</th>
                    <th className="px-4 py-3 text-label-caps text-on-surface-variant uppercase text-right">Disponible</th>
                    <th className="px-4 py-3 text-label-caps text-on-surface-variant uppercase text-right">Costo Unit.</th>
                    <th className="px-4 py-3 text-label-caps text-on-surface-variant uppercase text-center">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {loading && (
                    <tr><td colSpan={7} className="p-8 text-center text-on-surface-variant">Cargando inventario...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={7} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {data?.data?.map((item) => {
                    const minStock = item.min_stock ?? 0;
                    const isLow = item.available_quantity <= minStock;
                    const isOut = item.available_quantity <= 0;
                    return (
                      <tr key={item.id} className="h-row-height-dense hover:bg-surface-gray/50 transition-colors group cursor-pointer">
                        <td className="px-4 py-2 text-table-data text-on-surface font-medium truncate max-w-[200px]">{item.product_name}</td>
                        <td className="px-4 py-2 text-table-data text-on-surface-variant font-mono">{item.product_code}</td>
                        <td className="px-4 py-2 text-table-data text-on-surface-variant">{item.warehouse_name}</td>
                        <td className={`px-4 py-2 text-table-data text-right font-medium ${isLow || isOut ? "text-error-red" : "text-on-surface"}`}>{item.quantity}</td>
                        <td className="px-4 py-2 text-table-data text-right text-on-surface">{item.available_quantity}</td>
                        <td className="px-4 py-2 text-table-data text-right text-on-surface-variant">${Number(item.unit_cost).toFixed(2)}</td>
                        <td className="px-4 py-2 text-center">
                          <Badge variant={isOut ? "error" : isLow ? "warning" : "success"}>
                            {isOut ? "Sin Stock" : isLow ? "Stock Bajo" : "En Stock"}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                  {data && !data.data?.length && (
                    <tr><td colSpan={7} className="p-8 text-center text-on-surface-variant">No hay productos en inventario</td></tr>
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
