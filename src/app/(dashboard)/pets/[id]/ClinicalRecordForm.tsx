"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Textarea } from "@/components/ui/Textarea"

export function ClinicalRecordForm({ petId }: { petId: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const res = await fetch("/api/clinical-records", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reason: form.get("reason"),
        diagnosis: form.get("diagnosis") || undefined,
        treatment: form.get("treatment") || undefined,
        notes: form.get("notes") || undefined,
        petId,
      }),
    })

    if (res.ok) {
      setOpen(false)
      router.refresh()
    }
    setLoading(false)
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} size="sm" variant="secondary">
        + Nueva consulta
      </Button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 w-full">
      <Input name="reason" label="Motivo" required placeholder="Ej: Control general" />
      <Input name="diagnosis" label="Diagnóstico" placeholder="Diagnóstico del veterinario" />
      <Input name="treatment" label="Tratamiento" placeholder="Tratamiento recetado" />
      <Textarea name="notes" label="Notas" rows={2} placeholder="Notas adicionales" />
      <div className="flex gap-2">
        <Button type="submit" loading={loading} size="sm">
          Guardar
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
