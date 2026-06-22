"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { Modal } from "@/components/ui/Modal";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { usersApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import Link from "next/link";
import { useRouter } from "next/navigation";

const roleBadge: Record<string, { label: string; variant: "success" | "warning" | "neutral" | "info" | "error" }> = {
  admin: { label: "Admin", variant: "success" },
  contador: { label: "Contador", variant: "warning" },
  vendedor: { label: "Vendedor", variant: "info" },
  almacenero: { label: "Almacenero", variant: "neutral" },
  user: { label: "Usuario", variant: "neutral" },
};

export default function AdminPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => usersApi.list(), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [newRole, setNewRole] = useState("");
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [selectedUserForPassword, setSelectedUserForPassword] = useState<any>(null);
  const [newPassword, setNewPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const users = data?.users || [];

  function handleOpenModal() {
    setFormData({});
    setMessage(null);
    setModalOpen(true);
  }

  function handleCloseModal() {
    setModalOpen(false);
    setFormData({});
    setMessage(null);
  }

  async function handleSubmit() {
    if (!formData.username || !formData.email || !formData.password) return;
    setSubmitting(true);
    setMessage(null);
    try {
      await usersApi.create({
        username: formData.username || "",
        email: formData.email || "",
        password: formData.password || "",
        role: formData.role || "user",
      });
      setMessage({ type: "success", text: "Usuario creado exitosamente" });
      setFormData({});
      refetch();
      setTimeout(() => { setModalOpen(false); setMessage(null); }, 1000);
    } catch {
      setMessage({ type: "error", text: "Error al crear usuario" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar usuarios..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Usuarios</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Gestión de usuarios y roles del sistema</p>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/admin/audit">
                <Button variant="secondary" size="sm" className="gap-2">
                  <span className="material-symbols-outlined text-body-md">history</span>
                  Auditoría
                </Button>
              </Link>
              <Button variant="primary" size="sm" className="gap-2" onClick={handleOpenModal}>
                <span className="material-symbols-outlined text-body-md">person_add</span>
                Nuevo Usuario
              </Button>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-gray border-b border-border-subtle">
                    <th className="p-4 text-label-caps text-on-surface-variant">#</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Usuario</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Nombre</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Email</th>
                    <th className="p-4 text-label-caps text-on-surface-variant">Rol</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="text-table-data">
                  {loading && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">Cargando usuarios...</td></tr>
                  )}
                  {error && (
                    <tr><td colSpan={6} className="p-8 text-center text-error">{error}</td></tr>
                  )}
                  {users.map((u) => (
                    <tr key={u.id} className="border-b border-border-subtle hover:bg-surface-gray/50 transition-colors cursor-pointer" onClick={() => router.push(`/admin?userId=${u.id}`)}>
                      <td className="p-4 text-primary-container font-medium">{u.id}</td>
                      <td className="p-4 text-on-surface font-mono text-label-sm">{u.username}</td>
                      <td className="p-4 text-on-surface font-medium">{u.username}</td>
                      <td className="p-4 text-on-surface-variant">{u.email}</td>
                      <td className="p-4"><Badge variant={(roleBadge[u.role] || roleBadge.user).variant}>{(roleBadge[u.role] || roleBadge.user).label}</Badge></td>
                      <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu
                          trigger={
                            <button className="text-on-surface-variant hover:text-primary transition-colors">
                              <span className="material-symbols-outlined text-body-lg">more_vert</span>
                            </button>
                          }
                          items={[
                            { label: "Editar", icon: "edit", onClick: () => {
                              setSelectedUser(u);
                              setNewRole(u.role);
                              setRoleModalOpen(true);
                            } },
                            { label: "Desactivar", icon: "block", onClick: () => { if (!confirm("¿Está seguro de desactivar este usuario?")) return; usersApi.deactivate(u.id).then(() => { refetch(); alert("Usuario desactivado"); }).catch(() => alert("Error al desactivar")); }, danger: true },
                            { label: "Cambiar contraseña", icon: "lock", onClick: () => {
                              setSelectedUserForPassword(u);
                              setNewPassword("");
                              setPasswordModalOpen(true);
                            } },
                          ]}
                        />
                      </td>
                    </tr>
                  ))}
                  {!loading && !error && users.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">No hay usuarios registrados</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </PageLayout>

      <Modal open={roleModalOpen} onClose={() => setRoleModalOpen(false)} title="Cambiar Rol">
        <div className="flex flex-col gap-4">
          <p className="text-body-md text-on-surface-variant">Usuario: <strong>{selectedUser?.username}</strong></p>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Nuevo rol</label>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary-container focus:ring-1 focus:ring-primary-container focus:outline-none"
            >
              <option value="admin">Admin</option>
              <option value="contador">Contador</option>
              <option value="vendedor">Vendedor</option>
              <option value="almacenero">Almacenero</option>
              <option value="user">Usuario</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="secondary" size="sm" onClick={() => setRoleModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" size="sm" onClick={async () => {
              if (!selectedUser || !newRole) return;
              try {
                await usersApi.update(selectedUser.id, { role: newRole } as any);
                setRoleModalOpen(false);
                refetch();
                alert("Usuario actualizado");
              } catch { alert("Error al actualizar usuario"); }
            }}>Guardar</Button>
          </div>
        </div>
      </Modal>

      <Modal open={passwordModalOpen} onClose={() => setPasswordModalOpen(false)} title="Cambiar Contraseña">
        <div className="flex flex-col gap-4">
          <p className="text-body-md text-on-surface-variant">Usuario: <strong>{selectedUserForPassword?.username}</strong></p>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Nueva contraseña</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border border-border-subtle rounded-lg px-3 py-2 text-body-md text-on-surface focus:border-primary-container focus:ring-1 focus:ring-primary-container focus:outline-none"
              placeholder="••••••••"
            />
          </div>
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="secondary" size="sm" onClick={() => setPasswordModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" size="sm" onClick={async () => {
              if (!selectedUserForPassword || !newPassword) return;
              try {
                await usersApi.changePassword(selectedUserForPassword.id, { current_password: "", new_password: newPassword });
                setPasswordModalOpen(false);
                alert("Contraseña actualizada");
              } catch { alert("Error al cambiar contraseña"); }
            }}>Guardar</Button>
          </div>
        </div>
      </Modal>

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setMessage(null); }} title="Nuevo Usuario">
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Usuario</label>
            <input
              type="text"
              value={formData.username || ""}
              onChange={(e) => setFormData((p) => ({ ...p, username: e.target.value }))}
              className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
              placeholder="Nombre de usuario"
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Email</label>
            <input
              type="email"
              value={formData.email || ""}
              onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
              className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
              placeholder="usuario@correo.com"
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Contraseña</label>
            <input
              type="password"
              value={formData.password || ""}
              onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
              className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="text-label-sm text-on-surface-variant block mb-1">Rol</label>
            <select
              value={formData.role || "user"}
              onChange={(e) => setFormData((p) => ({ ...p, role: e.target.value }))}
              className="w-full px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
            >
              <option value="admin">Admin</option>
              <option value="contador">Contador</option>
              <option value="vendedor">Vendedor</option>
              <option value="almacenero">Almacenero</option>
              <option value="user">Usuario</option>
            </select>
          </div>
          {message && (
            <p className={`text-body-md ${message.type === "success" ? "text-success-green" : "text-error-red"}`}>{message.text}</p>
          )}
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="secondary" size="sm" type="button" onClick={() => { setModalOpen(false); setMessage(null); }}>Cancelar</Button>
            <Button variant="primary" size="sm" type="button" onClick={handleSubmit} disabled={submitting}>{submitting ? "Creando..." : "Crear Usuario"}</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
