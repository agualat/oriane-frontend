"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { authApi } from "@/lib/services";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

export default function SetupPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);
  const [username, setUsername] = useState("admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupKey, setSetupKey] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    authApi
      .setupStatus()
      .then((res) => {
        if (!res.data.needs_setup) {
          router.push("/login");
        } else {
          setNeedsSetup(true);
        }
      })
      .catch(() => setNeedsSetup(false));
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await authApi.setupAdmin(username, email, password, setupKey || undefined);
      await login(username, password);
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al configurar administrador");
    } finally {
      setSubmitting(false);
    }
  };

  if (needsSetup === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-body-md text-on-surface-variant">Verificando estado del sistema...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-gutter">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-full bg-primary-container/20 flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-primary-container text-headline-md">admin_panel_settings</span>
          </div>
          <h1 className="text-headline-lg text-deep-charcoal mb-2">Configuración Inicial</h1>
          <p className="text-body-md text-on-surface-variant">Crea el primer usuario administrador del sistema</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div className="bg-error-container/10 border border-error-container rounded-lg px-4 py-3 text-body-md text-error">
              {error}
            </div>
          )}

          <div>
            <label className="block text-label-caps text-on-surface-variant mb-2">Usuario administrador</label>
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-label-caps text-on-surface-variant mb-2">Email</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-label-caps text-on-surface-variant mb-2">Contraseña</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div>
            <label className="block text-label-caps text-on-surface-variant mb-2">
              Setup Key <span className="text-on-surface-variant/60">(opcional)</span>
            </label>
            <Input
              type="text"
              value={setupKey}
              onChange={(e) => setSetupKey(e.target.value)}
            />
          </div>

          <Button variant="primary" size="md" type="submit" disabled={submitting} className="w-full justify-center mt-2">
            {submitting ? "Configurando..." : "Crear Administrador"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
