"use client"

import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Card } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { ErrorMessage } from "@/components/ui/ErrorMessage"

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const form = new FormData(e.currentTarget)
    const email = form.get("email") as string
    const password = form.get("password") as string

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      setError("Email o contraseña incorrectos")
      setLoading(false)
      return
    }

    router.push("/")
    router.refresh()
  }

  return (
    <Card padding="lg">
      <div className="text-center mb-8">
        <h1 className="text-xl font-bold text-ink tracking-tight">VetClínica</h1>
        <p className="text-sm text-ink-secondary mt-1">Inicia sesión en tu cuenta</p>
      </div>

      {error && <ErrorMessage message={error} className="mb-4" />}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="correo@ejemplo.com"
          required
          autoComplete="email"
        />

        <Input
          id="password"
          name="password"
          type="password"
          label="Contraseña"
          required
          autoComplete="current-password"
        />

        <Button type="submit" loading={loading} className="w-full">
          Ingresar
        </Button>
      </form>

      <p className="text-center text-xs text-ink-secondary mt-6">
        ¿No tienes cuenta?{" "}
        <a href="/register" className="text-ink hover:text-ink/70 underline underline-offset-2 transition-colors">
          Registrarse
        </a>
      </p>
    </Card>
  )
}
