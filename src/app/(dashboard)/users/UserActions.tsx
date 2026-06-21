"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { PencilSimple, TrashSimple } from "@phosphor-icons/react"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import { Card } from "@/components/ui/Card"
import { ErrorMessage } from "@/components/ui/ErrorMessage"

type User = {
  id: string
  name: string
  email: string
  role: string
  phone: string | null
  workDays: string | null
  workStart: string | null
  workEnd: string | null
}

const DAYS = [
  { value: "0", label: "Do" },
  { value: "1", label: "Lu" },
  { value: "2", label: "Ma" },
  { value: "3", label: "Mi" },
  { value: "4", label: "Ju" },
  { value: "5", label: "Vi" },
  { value: "6", label: "Sa" },
]

function getSelectedDays(workDays: string | null): Set<string> {
  return new Set(workDays ? workDays.split(",") : [])
}

export function EditUserButton({ user }: { user: User }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [role, setRole] = useState(user.role)
  const [phone, setPhone] = useState(user.phone || "")
  const [password, setPassword] = useState("")
  const [workDays, setWorkDays] = useState(getSelectedDays(user.workDays))
  const [workStart, setWorkStart] = useState(user.workStart || "")
  const [workEnd, setWorkEnd] = useState(user.workEnd || "")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  function toggleDay(day: string) {
    setWorkDays((prev) => {
      const next = new Set(prev)
      if (next.has(day)) next.delete(day)
      else next.add(day)
      return next
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const body: Record<string, unknown> = {
      name,
      email,
      role,
      phone: phone || null,
      password: password || undefined,
    }

    if (role === "vet") {
      body.workDays = workDays.size > 0 ? Array.from(workDays).sort().join(",") : null
      body.workStart = workStart || null
      body.workEnd = workEnd || null
    }

    const res = await fetch(`/api/users/${user.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.message || "Error al actualizar")
      setLoading(false)
      return
    }

    setOpen(false)
    router.refresh()
  }

  async function handleDelete() {
    if (!confirm("¿Eliminar este usuario? Esta acción no se puede deshacer.")) return

    setLoading(true)
    const res = await fetch(`/api/users/${user.id}`, { method: "DELETE" })

    if (!res.ok) {
      const data = await res.json()
      setError(data.message || "Error al eliminar")
      setLoading(false)
      return
    }

    setOpen(false)
    router.refresh()
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="p-1.5 text-ink-tertiary hover:text-ink hover:bg-surface-secondary rounded-[var(--radius-btn)] transition-all"
        title="Editar usuario"
      >
        <PencilSimple className="w-4 h-4" weight="bold" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 px-4">
          <Card padding="lg" className="w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-ink tracking-tight">Editar usuario</h2>
              <button
                onClick={() => setOpen(false)}
                className="p-1 text-ink-tertiary hover:text-ink transition-colors"
              >
                ✕
              </button>
            </div>

            {error && <ErrorMessage message={error} className="mb-4" />}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Nombre completo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Select
                label="Rol"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
                options={[
                  { value: "admin", label: "Administrador" },
                  { value: "vet", label: "Veterinario" },
                  { value: "owner", label: "Dueño" },
                ]}
              />
              <Input
                label="Teléfono"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Input
                label="Nueva contraseña (dejar vacío para mantener)"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Sin cambios"
              />

              {role === "vet" && (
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

              <div className="flex gap-3 pt-2">
                <Button type="submit" loading={loading}>
                  Guardar cambios
                </Button>
                <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                  Cancelar
                </Button>
                <div className="flex-1" />
                <Button type="button" variant="ghost" onClick={handleDelete} loading={loading} className="text-pale-red-text hover:bg-pale-red">
                  <TrashSimple className="w-3.5 h-3.5" weight="bold" />
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </>
  )
}
