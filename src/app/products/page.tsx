"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { PageLayout } from "@/components/PageLayout";
import { productsApi, suppliersApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import { useRouter } from "next/navigation";
import type { Product, Supplier } from "@/lib/types";

export default function ProductsPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => productsApi.list({ include_stock: true }), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [form, setForm] = useState({
    name: "", barcode: "", category: "", price: "",
    supplier_id: "", tax_type_id: "", quantity: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (modalOpen) {
      suppliersApi.list({ limit: 200 }).then((res) => {
        if ("suppliers" in res) setSuppliers(res.suppliers);
      });
    }
  }, [modalOpen]);

  const handleCreate = async () => {
    if (!form.name || !form.category) return;
    setSubmitting(true);
    setMessage(null);
    try {
      const body: Record<string, unknown> = {
        name: form.name,
        barcode: form.barcode || undefined,
        category: form.category,
      };
      if (form.supplier_id) body.supplier_id = Number(form.supplier_id);
      if (form.tax_type_id) body.tax_type_id = Number(form.tax_type_id);
      if (form.price) body.price = Number(form.price);
      if (form.quantity) body.quantity = Number(form.quantity);

      const res = await productsApi.create(body as Partial<Product>);
      if ("success" in res && res.success) {
        setMessage({ type: "success", text: "Producto creado exitosamente" });
        setForm({ name: "", barcode: "", category: "", price: "", supplier_id: "", tax_type_id: "", quantity: "" });
        refetch();
        setTimeout(() => { setModalOpen(false); setMessage(null); }, 1000);
      } else {
        setMessage({ type: "error", text: (res as { message?: string }).message || "Error al crear producto" });
      }
    } catch {
      setMessage({ type: "error", text: "Error al crear el producto" });
    } finally {
      setSubmitting(false);
    }
  };

  const products = data?.data?.products ?? [];

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar producto..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Productos</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Catálogo de productos del sistema.</p>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => setModalOpen(true)}>
              <span className="material-symbols-outlined text-body-md">add</span>
              Nuevo Producto
            </Button>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">Producto</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Código</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Categoría</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Precio</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Proveedor</th>
                    <th className="p-4 text-label-caps text-on-surface-variant text-right">Stock Total</th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">Cargando productos...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={6} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {products.map((p) => (
                    <tr
                      key={p.id}
                      className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer"
                      onClick={() => router.push(`/products/${p.id}`)}
                    >
                      <td className="p-4 text-on-surface font-medium">{p.name}</td>
                      <td className="p-4 text-on-surface-variant font-mono">{p.code || p.barcode}</td>
                      <td className="p-4 text-on-surface-variant">{p.category}</td>
                      <td className="p-4 text-right text-on-surface">${p.price?.toFixed(2) ?? "—"}</td>
                      <td className="p-4 text-on-surface-variant">{p.provider}</td>
                      <td className="p-4 text-right text-on-surface font-medium">{p.total_stock ?? p.quantity}</td>
                    </tr>
                  ))}
                  {data && !products.length && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">No hay productos registrados</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </PageLayout>

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setMessage(null); }} title="Nuevo Producto">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-label-sm text-on-surface-variant">Nombre *</label>
            <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre del producto" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-sm text-on-surface-variant">Código de Barras</label>
            <Input value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} placeholder="OPCIONAL" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-sm text-on-surface-variant">Categoría *</label>
            <Input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Ej: Electrónicos" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-label-sm text-on-surface-variant">Precio</label>
              <Input type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0.00" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label-sm text-on-surface-variant">Stock Inicial</label>
              <Input type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="0" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-sm text-on-surface-variant">Proveedor</label>
            <select
              value={form.supplier_id}
              onChange={(e) => setForm({ ...form, supplier_id: e.target.value })}
              className="h-10 px-3 rounded-lg bg-surface-container-high text-on-surface border border-border-subtle text-body-md outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Sin proveedor</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          {message && (
            <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" size="sm" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
            <Button variant="primary" size="sm" type="button" onClick={handleCreate} disabled={submitting}>
              {submitting ? "Creando..." : "Crear Producto"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
