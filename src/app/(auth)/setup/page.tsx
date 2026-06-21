"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useState, Suspense } from "react"
import { Card } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { ErrorMessage } from "@/components/ui/ErrorMessage"

function SetupForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token")

  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    if (password !== confirm) {
      setError("Las contraseñas no coinciden")
      return
    }

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres")
      return
    }

    setLoading(true)

    const res = await fetch("/api/auth/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.message || "Error al configurar la contraseña")
      setLoading(false)
      return
    }

    setSuccess(true)
  }

  if (!token) {
    return (
      <Card padding="lg">
        <div className="text-center">
          <h1 className="text-xl font-bold text-ink tracking-tight">Enlace inválido</h1>
          <p className="text-sm text-ink-secondary mt-2">
            No se encontró un token de configuración. Solicita un nuevo enlace al administrador.
          </p>
        </div>
      </Card>
    )
  }

  if (success) {
    return (
      <Card padding="lg">
        <div className="text-center">
          <h1 className="text-xl font-bold text-ink tracking-tight">¡Contraseña configurada!</h1>
          <p className="text-sm text-ink-secondary mt-2 mb-6">
            Ya puedes iniciar sesión con tu nueva contraseña.
          </p>
          <Button onClick={() => router.push("/login")}>Ir a iniciar sesión</Button>
        </div>
      </Card>
    )
  }

  return (
    <Card padding="lg">
      <div className="text-center mb-8">
        <h1 className="text-xl font-bold text-ink tracking-tight">Configurar contraseña</h1>
        <p className="text-sm text-ink-secondary mt-1">
          El administrador te ha creado una cuenta. Establece tu contraseña para continuar.
        </p>
      </div>

      {error && <ErrorMessage message={error} className="mb-4" />}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="password"
          label="Nueva contraseña"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          autoComplete="new-password"
        />

        <Input
          id="confirm"
          label="Confirmar contraseña"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
          minLength={6}
          autoComplete="new-password"
        />

        <Button type="submit" loading={loading} className="w-full">
          Configurar contraseña
        </Button>
      </form>
    </Card>
  )
}

export default function SetupPage() {
  return (
    <Suspense>
      <SetupForm />
    </Suspense>
  )
}
