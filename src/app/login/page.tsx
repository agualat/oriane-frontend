"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(identity, password);
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al iniciar sesión");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-gutter">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-headline-lg text-deep-charcoal mb-2">Oriane</h1>
          <p className="text-body-md text-on-surface-variant">Enterprise Resource Planning</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div className="bg-error-container/10 border border-error-container rounded-lg px-4 py-3 text-body-md text-error">
              {error}
            </div>
          )}

          <div>
            <label className="block text-label-caps text-on-surface-variant mb-2">Email o usuario</label>
            <Input
              type="text"
              value={identity}
              onChange={(e) => setIdentity(e.target.value)}
              placeholder="user@example.com"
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

          <Button variant="primary" size="md" type="submit" disabled={submitting} className="w-full justify-center mt-2">
            {submitting ? "Iniciando sesión..." : "Iniciar Sesión"}
          </Button>
        </form>

        <p className="text-center text-body-md text-on-surface-variant mt-6">
          ¿No tienes cuenta?{" "}
          <Link href="/register" className="text-primary hover:underline">
            Registrarse
          </Link>
        </p>
      </Card>
    </div>
  );
}
