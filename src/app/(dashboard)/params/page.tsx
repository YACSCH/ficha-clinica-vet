"use client"

import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { Card } from "@/components/ui/Card"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { ErrorMessage } from "@/components/ui/ErrorMessage"
import { CheckCircle } from "@phosphor-icons/react"

type Param = { id: string; key: string; value: string }

const paramLabels: Record<string, string> = {
  business_hours_start: "Horario apertura",
  business_hours_end: "Horario cierre",
  slot_duration_minutes: "Duración del slot",
}

const paramDescriptions: Record<string, string> = {
  business_hours_start: "Hora de inicio de atención (HH:MM)",
  business_hours_end: "Hora de término de atención (HH:MM)",
  slot_duration_minutes: "Duración de cada bloque de atención en minutos",
}

export default function ParamsPage() {
  const router = useRouter()
  const [params, setParams] = useState<Param[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    fetch("/api/params")
      .then((r) => {
        if (!r.ok) throw new Error("No autorizado")
        return r.json()
      })
      .then((data) => setParams(data))
      .catch(() => router.push("/"))
      .finally(() => setLoading(false))
  }, [router])

  async function handleSave(key: string, value: string) {
    setSaving(key)
    setError("")
    setSuccess("")

    const res = await fetch("/api/params", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.message || "Error al guardar")
    } else {
      setSuccess("Parámetro actualizado")
      setParams((prev) =>
        prev.map((p) => (p.key === key ? { ...p, value } : p))
      )
    }
    setSaving(null)
  }

  if (loading) {
    return <div className="text-ink-secondary text-sm">Cargando...</div>
  }

  return (
    <div className="max-w-lg mx-auto">
      <PageHeader
        title="Parámetros del sistema"
        description="Configuración de horarios y slots de atención"
      />

      {error && <ErrorMessage message={error} className="mb-4" />}
      {success && (
        <div className="flex items-center gap-2 bg-pale-green border border-pale-green/40 text-pale-green-text px-4 py-3 rounded-[var(--radius-btn)] text-sm mb-4">
          <CheckCircle className="w-4 h-4" weight="bold" />
          {success}
        </div>
      )}

      <div className="space-y-3">
        {params.map((param) => (
          <ParamField
            key={param.key}
            param={param}
            label={paramLabels[param.key] || param.key}
            description={paramDescriptions[param.key]}
            saving={saving === param.key}
            onSave={handleSave}
          />
        ))}
      </div>
    </div>
  )
}

function ParamField({
  param,
  label,
  description,
  saving,
  onSave,
}: {
  param: Param
  label: string
  description?: string
  saving: boolean
  onSave: (key: string, value: string) => void
}) {
  const [value, setValue] = useState(param.value)
  const changed = value !== param.value

  return (
    <Card padding="md">
      <label className="block text-xs font-medium text-ink-secondary tracking-wide uppercase mb-1">
        {label}
      </label>
      {description && (
        <p className="text-xs text-ink-tertiary mb-3">{description}</p>
      )}
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="flex-1 px-3 py-2 bg-white border border-border rounded-[var(--radius-btn)] text-sm text-ink
            focus:outline-none focus:border-ink transition-colors duration-150
            placeholder:text-ink-tertiary"
        />
        <Button
          onClick={() => onSave(param.key, value)}
          disabled={!changed || saving}
          loading={saving}
          size="sm"
        >
          Guardar
        </Button>
      </div>
    </Card>
  )
}
