"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { StatCard } from "@/components/ui/StatCard";
import { Modal } from "@/components/ui/Modal";
import { PageLayout } from "@/components/PageLayout";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useData, useMutation } from "@/hooks/useData";
import { invoicesApi, customersApi, productsApi } from "@/lib/services";

const statusBadge: Record<string, "success" | "warning" | "error" | "neutral"> = {
  paid: "success", PAID: "success",
  pending: "warning", PENDING: "warning",
  overdue: "error", OVERDUE: "error",
  cancelled: "error", CANCELLED: "error",
  voided: "error", VOIDED: "error",
};

type FormData = {
  customer_id: string;
  invoice_number: string;
  date: string;
  items: { product_id: string; quantity: string; unit_price: string }[];
};

export default function InvoiceList() {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<FormData>({ customer_id: "", invoice_number: "", date: new Date().toISOString().slice(0, 10), items: [] });
  const [search, setSearch] = useState("");

  const { data: invoicesData, refetch } = useData(() => invoicesApi.list(), []);
  const { data: customersData } = useData(() => customersApi.list(), []);
  const { data: productsData } = useData(() => productsApi.list(), []);

  const invoices = (invoicesData as any)?.invoices || [];
  const customers = (customersData as any)?.customers || [];
  const products = (productsData as any)?.product?.products || [];

  const { mutate: createInvoice, loading: creating } = useMutation((d: any) => invoicesApi.create(d));

  const todayInvoices = invoices.filter((inv: any) => {
    if (!inv.date) return false;
    return inv.date.startsWith(new Date().toISOString().slice(0, 10));
  });
  const pendingInvoices = invoices.filter((inv: any) => inv.status === "pending" || inv.status === "PENDING");

  const filtered = search
    ? invoices.filter((inv: any) =>
        (inv.invoice_number || "").toLowerCase().includes(search.toLowerCase()) ||
        (inv.customer_name || "").toLowerCase().includes(search.toLowerCase())
      )
    : invoices;

  async function handleCreate() {
    if (!form.customer_id || !form.invoice_number) { alert("Complete los campos requeridos"); return; }
    if (form.items.length === 0) { alert("Agregue al menos un producto"); return; }
    try {
      await createInvoice({
        customer_id: Number(form.customer_id),
        invoice_number: form.invoice_number,
        date: form.date,
        items: form.items.map((i) => ({
          product_id: Number(i.product_id),
          quantity: Number(i.quantity),
          unit_price: Number(i.unit_price),
        })),
      });
      alert("Factura creada exitosamente");
      setShowModal(false);
      setForm({ customer_id: "", invoice_number: "", date: new Date().toISOString().slice(0, 10), items: [] });
      refetch();
    } catch { alert("Error al crear factura"); }
  }

  function addItem() {
    setForm((prev) => ({ ...prev, items: [...prev.items, { product_id: "", quantity: "1", unit_price: "0" }] }));
  }

  function removeItem(idx: number) {
    setForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }));
  }

  function updateItem(idx: number, field: keyof FormData["items"][0], value: string) {
    setForm((prev) => {
      const items = [...prev.items];
      items[idx] = { ...items[idx], [field]: value };
      return { ...prev, items };
    });
  }

  const kpis = [
    { label: "Facturas de Hoy", value: String(todayInvoices.length), circleColor: "bg-primary-container/20", href: "" },
    { label: "Facturas Pendientes", value: String(pendingInvoices.length), circleColor: "bg-error-container", href: "" },
    { label: "Total Facturas", value: String(invoices.length), circleColor: "bg-surface-container-high", href: "" },
  ];

  return (
    <>
      <Sidebar />
      <Navbar />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Facturación</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Gestión de facturas electrónicas</p>
            </div>
            <Button variant="primary" size="sm" onClick={() => setShowModal(true)}>
              <span className="material-symbols-outlined text-body-md">add</span>
              Nueva Factura
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {kpis.map((kpi) => (
              <StatCard key={kpi.label} label={kpi.label} value={kpi.value} circleColor={kpi.circleColor} />
            ))}
          </div>

          <Card className="p-5">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
              <h3 className="text-headline-md text-on-surface">Todas las Facturas</h3>
              <div className="w-full sm:w-64">
                <Input
                  icon="search"
                  placeholder="Buscar factura..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <p className="text-body-md text-on-surface-variant text-center py-8">No hay facturas registradas</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-label-caps text-on-surface-variant border-b border-border-subtle">
                      <th className="pb-3 font-medium">#</th>
                      <th className="pb-3 font-medium">Cliente</th>
                      <th className="pb-3 font-medium">Fecha</th>
                      <th className="pb-3 font-medium">Total</th>
                      <th className="pb-3 font-medium">Estado</th>
                      <th className="pb-3 font-medium"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((inv: any) => (
                      <tr
                        key={inv.id}
                        className="border-b border-border-subtle hover:bg-surface-container-low transition-colors cursor-pointer"
                        onClick={() => router.push(`/sales/invoice/${inv.id}`)}
                      >
                        <td className="py-3 text-body-md text-on-surface">{inv.invoice_number || `INV-${inv.id}`}</td>
                        <td className="py-3 text-body-md text-on-surface-variant">{inv.customer_name || inv.customer_id || "—"}</td>
                        <td className="py-3 text-body-md text-on-surface-variant">{inv.date ? new Date(inv.date).toLocaleDateString() : "—"}</td>
                        <td className="py-3 text-body-md text-on-surface font-medium">${Number(inv.total || inv.total_amount || 0).toLocaleString()}</td>
                        <td className="py-3"><Badge variant={statusBadge[inv.status] || "neutral"}>{inv.status || "—"}</Badge></td>
                        <td className="py-3 text-right">
                          <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </PageLayout>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Nueva Factura">
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Cliente</label>
            <select
              className="w-full bg-surface border border-border-subtle rounded-lg px-3 py-2 text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              value={form.customer_id}
              onChange={(e) => setForm((prev) => ({ ...prev, customer_id: e.target.value }))}
            >
              <option value="">Seleccione un cliente</option>
              {customers.map((c: any) => (
                <option key={c.id} value={c.id}>{c.name || c.company_name || c.legal_name || `ID ${c.id}`}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Número de Factura</label>
            <Input
              value={form.invoice_number}
              onChange={(e) => setForm((prev) => ({ ...prev, invoice_number: e.target.value }))}
              placeholder="INV-2024-0001"
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Fecha</label>
            <Input
              type="date"
              value={form.date}
              onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
            />
          </div>

          <div className="border-t border-border-subtle pt-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-body-md text-on-surface font-medium">Productos</h4>
              <Button variant="secondary" size="sm" onClick={addItem}>
                <span className="material-symbols-outlined text-body-md">add</span>
                Agregar
              </Button>
            </div>
            {form.items.length === 0 && (
              <p className="text-label-sm text-on-surface-variant text-center py-3">No hay productos agregados</p>
            )}
            {form.items.map((item, idx) => (
              <div key={idx} className="flex gap-2 items-end mb-2 p-2 bg-surface-container-low rounded-lg">
                <div className="flex-1">
                  <label className="text-label-sm text-on-surface-variant block mb-1">Producto</label>
                  <select
                    className="w-full bg-surface border border-border-subtle rounded-md px-2 py-1.5 text-body-md focus:outline-none focus:border-primary transition-all"
                    value={item.product_id}
                    onChange={(e) => updateItem(idx, "product_id", e.target.value)}
                  >
                    <option value="">Seleccionar</option>
                    {products.map((p: any) => (
                      <option key={p.id} value={p.id}>{p.name || `Producto ${p.id}`}</option>
                    ))}
                  </select>
                </div>
                <div className="w-20">
                  <label className="text-label-sm text-on-surface-variant block mb-1">Cant.</label>
                  <input
                    type="number"
                    className="w-full bg-surface border border-border-subtle rounded-md px-2 py-1.5 text-body-md focus:outline-none focus:border-primary transition-all"
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, "quantity", e.target.value)}
                    min="1"
                  />
                </div>
                <div className="w-24">
                  <label className="text-label-sm text-on-surface-variant block mb-1">P. Unit.</label>
                  <input
                    type="number"
                    className="w-full bg-surface border border-border-subtle rounded-md px-2 py-1.5 text-body-md focus:outline-none focus:border-primary transition-all"
                    value={item.unit_price}
                    onChange={(e) => updateItem(idx, "unit_price", e.target.value)}
                    min="0"
                    step="0.01"
                  />
                </div>
                <Button variant="ghost" size="sm" onClick={() => removeItem(idx)} className="text-error-red p-1 mb-1">
                  <span className="material-symbols-outlined text-body-md">remove_circle</span>
                </Button>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <Button variant="secondary" size="sm" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button variant="primary" size="sm" onClick={handleCreate} disabled={creating}>
              {creating ? "Creando..." : "Crear Factura"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
