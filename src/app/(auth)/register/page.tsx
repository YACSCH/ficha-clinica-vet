"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Card } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"

import { ErrorMessage } from "@/components/ui/ErrorMessage"

export default function RegisterPage() {
  const router = useRouter()
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const form = new FormData(e.currentTarget)

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
        phone: form.get("phone"),
      }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.message || "Error al registrarse")
      setLoading(false)
      return
    }

    router.push("/login?registered=true")
  }

  return (
    <Card padding="lg">
      <div className="text-center mb-8">
        <h1 className="text-xl font-bold text-ink tracking-tight">Crear cuenta</h1>
        <p className="text-sm text-ink-secondary mt-1">Regístrate para acceder al sistema</p>
      </div>

      {error && <ErrorMessage message={error} className="mb-4" />}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="name"
          name="name"
          type="text"
          label="Nombre completo"
          required
          autoComplete="name"
        />

        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          required
          autoComplete="email"
        />

        <Input
          id="password"
          name="password"
          type="password"
          label="Contraseña"
          required
          minLength={6}
          autoComplete="new-password"
        />

        <Input
          id="phone"
          name="phone"
          type="tel"
          label="Teléfono"
          autoComplete="tel"
        />

        <input type="hidden" name="role" value="owner" />

        <Button type="submit" loading={loading} className="w-full">
          Crear cuenta
        </Button>
      </form>

      <p className="text-center text-xs text-ink-secondary mt-6">
        ¿Ya tienes cuenta?{" "}
        <a href="/login" className="text-ink hover:text-ink/70 underline underline-offset-2 transition-colors">
          Iniciar sesión
        </a>
      </p>
    </Card>
  )
}
