"use client"

import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { Card } from "@/components/ui/Card"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import { ErrorMessage } from "@/components/ui/ErrorMessage"

const DAYS = [
  { value: "0", label: "Do" },
  { value: "1", label: "Lu" },
  { value: "2", label: "Ma" },
  { value: "3", label: "Mi" },
  { value: "4", label: "Ju" },
  { value: "5", label: "Vi" },
  { value: "6", label: "Sa" },
]

export default function NewUserPage() {
  const router = useRouter()
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [setupUrl, setSetupUrl] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [workDays, setWorkDays] = useState<Set<string>>(new Set())
  const [workStart, setWorkStart] = useState("")
  const [workEnd, setWorkEnd] = useState("")

  useEffect(() => {
    fetch("/api/params")
      .then((r) => r.json())
      .then((params: { key: string; value: string }[]) => {
        const start = params.find((p) => p.key === "business_hours_start")?.value || "08:00"
        const end = params.find((p) => p.key === "business_hours_end")?.value || "20:00"
        setWorkStart(start)
        setWorkEnd(end)
      })
      .catch(() => {})
  }, [])

  const [selectedRole, setSelectedRole] = useState("vet")

  function toggleDay(day: string) {
    setWorkDays((prev) => {
      const next = new Set(prev)
      if (next.has(day)) next.delete(day)
      else next.add(day)
      return next
    })
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSetupUrl(null)

    const form = new FormData(e.currentTarget)
    const role = form.get("role") as string
    const isSetupRole = role === "vet" || role === "admin"

    const body: Record<string, unknown> = {
      name: form.get("name"),
      email: form.get("email"),
      password: isSetupRole ? undefined : form.get("password"),
      role,
      phone: form.get("phone") || undefined,
    }

    if (role === "vet") {
      body.workDays = workDays.size > 0 ? Array.from(workDays).sort().join(",") : null
      body.workStart = workStart || null
      body.workEnd = workEnd || null
    }

    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.message || "Error al crear usuario")
      setLoading(false)
      return
    }

    const data = await res.json()

    if (data.setupUrl) {
      setSetupUrl(data.setupUrl)
    } else {
      router.push("/users")
      router.refresh()
    }
  }

  async function copyToClipboard() {
    if (setupUrl) {
      await navigator.clipboard.writeText(setupUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (setupUrl) {
    return (
      <div className="max-w-lg mx-auto">
        <PageHeader
          title="Usuario creado"
          description="Comparte este enlace con el usuario para que configure su contraseña"
        />
        <Card padding="lg">
          <div className="space-y-4">
            <p className="text-sm text-ink-secondary">
              El usuario fue creado exitosamente. Debes compartir el siguiente enlace para que pueda
              establecer su contraseña por primera vez.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={setupUrl}
                className="flex-1 px-3 py-2 text-xs font-mono text-ink bg-canvas border border-border rounded-[var(--radius-input)] truncate"
              />
              <Button type="button" size="sm" onClick={copyToClipboard}>
                {copied ? "Copiado" : "Copiar"}
              </Button>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                router.push("/users")
                router.refresh()
              }}
            >
              Volver a usuarios
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto">
      <PageHeader
        title="Nuevo usuario"
        description="Crea un nuevo usuario en el sistema"
      />

      {error && <ErrorMessage message={error} className="mb-4" />}

      <Card>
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

          <Select
            id="role"
            name="role"
            label="Rol"
            required
            value={selectedRole}
            onChange={(e) => {
              setSelectedRole(e.target.value)
              if (e.target.value !== "vet") {
                setWorkDays(new Set())
                setWorkStart("")
                setWorkEnd("")
              }
            }}
            options={[
              { value: "vet", label: "Veterinario" },
              { value: "admin", label: "Administrador" },
              { value: "owner", label: "Dueño" },
            ]}
          />

          {selectedRole === "owner" && (
            <Input
              id="password"
              name="password"
              type="password"
              label="Contraseña"
              required
              minLength={6}
              autoComplete="new-password"
            />
          )}

          {selectedRole !== "owner" && (
            <div className="px-3 py-2 text-xs text-ink-secondary bg-canvas border border-border rounded-[var(--radius-input)]">
              El usuario recibirá un enlace para configurar su contraseña.
            </div>
          )}

          {selectedRole === "vet" && (
            <>
              <fieldset>
                <legend className="block text-xs font-medium text-ink-secondary tracking-wide uppercase mb-2">
                  Días que atiende
                </legend>
                <div className="flex gap-1.5">
                  {DAYS.map((day) => (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => toggleDay(day.value)}
                      className={`w-9 h-9 text-xs font-mono rounded-[var(--radius-btn)] border transition-all active:scale-[0.98] ${
                        workDays.has(day.value)
                          ? "bg-ink text-white border-ink"
                          : "bg-surface text-ink-secondary border-border hover:border-ink/30"
                      }`}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Hora inicio"
                  type="time"
                  value={workStart}
                  onChange={(e) => setWorkStart(e.target.value)}
                />
                <Input
                  label="Hora fin"
                  type="time"
                  value={workEnd}
                  onChange={(e) => setWorkEnd(e.target.value)}
                />
              </div>
              {!workDays.size && (
                <p className="text-xs text-ink-tertiary">
                  Si no seleccionas días, usará el horario global de la clínica.
                </p>
              )}
            </>
          )}

          <Input
            id="phone"
            name="phone"
            type="tel"
            label="Teléfono"
            autoComplete="tel"
          />

          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={loading}>
              Crear usuario
            </Button>
            <Button type="button" variant="secondary" onClick={() => router.back()}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
