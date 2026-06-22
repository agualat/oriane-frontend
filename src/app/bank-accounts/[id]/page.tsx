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
import { bankAccountsApi, cashMovementsApi } from "@/lib/services";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function BankAccountDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { data: response, loading, error, refetch } = useData(() => bankAccountsApi.get(id), [id]);
  const account = response?.bank_account;
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferToId, setTransferToId] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferDesc, setTransferDesc] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState("");

  const handleTransfer = async () => {
    if (!transferToId || !transferAmount) return;
    try {
      await cashMovementsApi.create({
        bank_account_id: id,
        movement_date: new Date().toISOString().split("T")[0],
        type: "transfer",
        amount: Number(transferAmount),
        description: transferDesc || "Transferencia",
      });
      setShowTransferModal(false);
      setTransferToId("");
      setTransferAmount("");
      setTransferDesc("");
      alert("Transferencia registrada correctamente");
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al registrar la transferencia");
    }
  };

  const handleEdit = async () => {
    if (!editName) return;
    try {
      await bankAccountsApi.update(id, { name: editName });
      setShowEditModal(false);
      alert("Cuenta actualizada correctamente");
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al actualizar la cuenta");
    }
  };

  const handleCloseAccount = async () => {
    if (!confirm("¿Está seguro de cerrar esta cuenta bancaria?")) return;
    try {
      await bankAccountsApi.update(id, { active: false } as any);
      alert("Cuenta cerrada correctamente");
      router.push("/bank-accounts");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al cerrar la cuenta");
    }
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <Navbar searchPlaceholder="Buscar cuentas..." />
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
        <Navbar searchPlaceholder="Buscar cuentas..." />
        <PageLayout>
          <div className="max-w-container-max mx-auto p-gutter flex items-center justify-center min-h-[60vh]">
            <p className="text-body-lg text-error-red">{error}</p>
          </div>
        </PageLayout>
      </>
    );
  }

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar cuentas..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Link href="/bank-accounts" className="hover:text-primary transition-colors">Cuentas Bancarias</Link>
            <span className="material-symbols-outlined text-body-md">chevron_right</span>
            <span className="text-on-surface">{account?.bank_name ?? account?.name ?? "—"}</span>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-headline-lg text-on-surface">{account?.bank_name ?? account?.name ?? "—"}</h2>
                  <Badge variant="success">Activa</Badge>
                </div>
                <p className="text-body-md text-on-surface-variant mt-2">{account?.type ?? "—"} · {account?.account_number ?? "—"}</p>
                <p className="text-body-md text-on-surface-variant">Nombre: {account?.name ?? "—"}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-label-sm text-on-surface-variant">Saldo Disponible</span>
                <span className="text-headline-lg text-primary-container">{formatCurrency(account?.balance ?? 0)}</span>
                <span className="text-label-sm text-on-surface-variant">{account?.currency ?? "USD"}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border-subtle">
              <Button variant="primary" size="sm" className="gap-2" onClick={() => { setTransferToId(""); setTransferAmount(""); setTransferDesc(""); setShowTransferModal(true); }}>
                <span className="material-symbols-outlined text-body-md">call_made</span>
                Transferencia
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={() => { setEditName(account?.name ?? ""); setShowEditModal(true); }}>
                <span className="material-symbols-outlined text-body-md">edit</span>
                Editar
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" onClick={handleCloseAccount}>
                <span className="material-symbols-outlined text-body-md">block</span>
                Cerrar Cuenta
              </Button>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-headline-md text-on-surface">Movimientos Recientes</h3>
              <button className="text-label-sm text-primary-container hover:underline" onClick={() => router.push("/cash-movements")}>Ver todos</button>
            </div>
            <div className="space-y-2">
              <p className="text-body-md text-on-surface-variant">Sin movimientos disponibles</p>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-6">
            <h3 className="text-headline-md text-on-surface mb-4">Notas</h3>
            <p className="text-body-md text-on-surface-variant">—</p>
          </div>
        </div>

        <Modal open={showTransferModal} onClose={() => setShowTransferModal(false)} title="Transferencia Bancaria">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">ID de la cuenta destino</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="number"
                value={transferToId}
                onChange={(e) => setTransferToId(e.target.value)}
                placeholder="Ingrese el ID de la cuenta destino"
              />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Monto a transferir</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="number"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Descripción</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="text"
                value={transferDesc}
                onChange={(e) => setTransferDesc(e.target.value)}
                placeholder="Descripción de la transferencia"
              />
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" onClick={() => setShowTransferModal(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={handleTransfer}>Transferir</Button>
            </div>
          </div>
        </Modal>

        <Modal open={showEditModal} onClose={() => setShowEditModal(false)} title="Editar Nombre de la Cuenta">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1">Nuevo nombre</label>
              <input
                className="w-full bg-surface-container-lowest border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary px-3 py-2"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Nombre de la cuenta"
              />
            </div>
            <div className="flex justify-end gap-3 mt-2">
              <Button variant="secondary" size="sm" onClick={() => setShowEditModal(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={handleEdit}>Guardar</Button>
            </div>
          </div>
        </Modal>
      </PageLayout>
    </>
  );
}
