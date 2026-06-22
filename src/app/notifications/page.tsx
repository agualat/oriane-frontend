"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { notificationsApi } from "@/lib/services";
import { useData } from "@/hooks/useData";
import type { Notification } from "@/lib/types";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import { NOTIFICATION_TYPE_LABELS, NOTIFICATION_TYPE_ICONS, NOTIFICATION_TYPE_VARIANTS } from "@/lib/constants";

export default function NotificationsPage() {
  const { data, loading, error, refetch } = useData(() => notificationsApi.list(), []);
  const notifications: Notification[] = data?.data || [];
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const filtered = notifications.filter((n) => {
    if (filter === "unread") return !n.is_read;
    if (filter === "read") return n.is_read;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleMarkRead = async (id: number) => {
    try {
      await notificationsApi.markRead(id);
      refetch();
    } catch {
      setMessage({ type: "error", text: "Error al marcar la notificación como leída" });
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      refetch();
    } catch {
      // silently fail
    }
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await notificationsApi.delete(id);
      refetch();
    } catch {
      setMessage({ type: "error", text: "Error al eliminar la notificación" });
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar searchPlaceholder="Buscar notificaciones..." />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          {/* ── Header ── */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-surface">Notificaciones</h2>
              <p className="text-body-md text-on-surface-variant mt-2">
                {unreadCount > 0
                  ? `Tienes ${unreadCount} notificación${unreadCount !== 1 ? "es" : ""} sin leer`
                  : "No hay notificaciones sin leer"}
              </p>
            </div>
            {unreadCount > 0 && (
              <Button variant="primary" size="sm" className="gap-2" onClick={handleMarkAllRead}>
                <span className="material-symbols-outlined text-body-md">done_all</span>
                Marcar Todo Leído
              </Button>
            )}
          </div>

          {/* ── Filters ── */}
          <div className="flex gap-2">
            {(["all", "unread", "read"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg text-label-caps transition-colors ${
                  filter === f
                    ? "bg-primary text-on-primary"
                    : "bg-surface-gray text-on-surface-variant hover:bg-surface-container-high"
                }`}
              >
                {f === "all" ? "Todas" : f === "unread" ? "No leídas" : "Leídas"}
              </button>
            ))}
          </div>

          {message && (
            <div className={`flex items-center gap-2 px-4 py-3 rounded-lg text-body-md ${
              message.type === "error"
                ? "bg-error-red/10 text-error-red"
                : "bg-success-green/10 text-success-green"
            }`}>
              <span className="material-symbols-outlined text-body-md">
                {message.type === "error" ? "error" : "check_circle"}
              </span>
              {message.text}
            </div>
          )}

          {/* ── List ── */}
          <div className="flex flex-col gap-2">
            {loading && (
              <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-8 text-center text-body-md text-on-surface-variant">
                Cargando notificaciones...
              </div>
            )}
            {error && (
              <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-8 text-center text-body-md text-error">
                {error}
              </div>
            )}

            {filtered.map((n) => (
              <div
                key={n.id}
                onClick={() => { if (!n.is_read) handleMarkRead(n.id); }}
                className={`bg-surface-container-lowest border border-border-subtle rounded-lg p-4 transition-colors cursor-pointer hover:bg-surface-gray/50 ${
                  !n.is_read ? "border-l-4 border-l-primary" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className={`material-symbols-outlined text-body-lg mt-0.5 ${!n.is_read ? "text-primary" : "text-on-surface-variant"}`}>
                      {NOTIFICATION_TYPE_ICONS[n.type] || "notifications"}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className={`text-body-md ${!n.is_read ? "text-on-surface font-semibold" : "text-on-surface"}`}>
                          {n.title}
                        </h4>
                        <Badge variant={NOTIFICATION_TYPE_VARIANTS[n.type] || "neutral"}>
                          {NOTIFICATION_TYPE_LABELS[n.type] || n.type}
                        </Badge>
                        {n.is_read && (
                          <span className="text-label-sm text-success-green flex items-center gap-1">
                            <span className="material-symbols-outlined text-label-sm">check_circle</span>
                            Leída
                          </span>
                        )}
                      </div>
                      {n.message && (
                        <p className="text-body-md text-on-surface-variant mt-1 truncate max-w-xl">{n.message}</p>
                      )}
                      <p className="text-label-sm text-on-surface-variant mt-1">{formatRelativeTime(n.created_at)}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={(e) => handleDelete(n.id, e)} title="Eliminar notificación">
                    <span className="material-symbols-outlined text-body-md">delete</span>
                  </Button>
                </div>
              </div>
            ))}

            {!loading && !error && filtered.length === 0 && (
              <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-12 text-center">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-3 block">notifications_off</span>
                <p className="text-body-lg text-on-surface-variant">
                  {filter === "all"
                    ? "No hay notificaciones"
                    : filter === "unread"
                    ? "No tienes notificaciones sin leer"
                    : "No hay notificaciones leídas"}
                </p>
              </div>
            )}
          </div>
        </div>
      </PageLayout>
    </>
  );
}
