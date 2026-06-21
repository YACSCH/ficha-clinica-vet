"use client"

import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { Card } from "@/components/ui/Card"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import { Textarea } from "@/components/ui/Textarea"
import { ErrorMessage } from "@/components/ui/ErrorMessage"

type Slot = {
  time: string
  endTime: string
  available: boolean
}

export default function NewAppointmentPage() {
  const router = useRouter()
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [pets, setPets] = useState<{ id: string; name: string; species: string }[]>([])
  const [vets, setVets] = useState<{ id: string; name: string }[]>([])
  const [slots, setSlots] = useState<Slot[]>([])
  const [selectedVet, setSelectedVet] = useState("")
  const [selectedDate, setSelectedDate] = useState("")
  const [loadingSlots, setLoadingSlots] = useState(false)

  useEffect(() => {
    async function loadData() {
      const [petsRes, vetsRes] = await Promise.all([
        fetch("/api/pets"),
        fetch("/api/users?role=vet"),
      ])
      if (petsRes.ok) {
        const petsData = await petsRes.json()
        setPets(petsData)
      }
      if (vetsRes.ok) {
        const vetsData = await vetsRes.json()
        setVets(vetsData)
      }
    }
    loadData()
  }, [])

  useEffect(() => {
    async function loadSlots() {
      if (!selectedDate || !selectedVet) {
        setSlots([])
        setLoadingSlots(false)
        return
      }
      setLoadingSlots(true)
      try {
        const res = await fetch(`/api/appointments/slots?date=${selectedDate}&vetId=${selectedVet}`)
        const data = await res.json()
        setSlots(data)
      } catch {
        setSlots([])
      }
      setLoadingSlots(false)
    }
    loadSlots()
  }, [selectedDate, selectedVet])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const form = new FormData(e.currentTarget)

    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: form.get("date"),
        time: form.get("time"),
        reason: form.get("reason"),
        petId: form.get("petId"),
        vetId: form.get("vetId"),
        notes: form.get("notes") || undefined,
      }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.message || "Error al agendar cita")
      setLoading(false)
      return
    }

    router.push("/appointments")
    router.refresh()
  }

  const today = new Date().toISOString().split("T")[0]

  return (
    <div className="max-w-lg mx-auto">
      <PageHeader
        title="Nueva cita"
        description="Agenda una nueva consulta veterinaria"
      />

      {error && <ErrorMessage message={error} className="mb-4" />}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="date"
              name="date"
              type="date"
              label="Fecha"
              required
              min={today}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-ink-secondary tracking-wide uppercase">
                Hora
              </label>
              {loadingSlots ? (
                <div className="px-3 py-2 bg-white border border-border rounded-[var(--radius-btn)] text-sm text-ink-tertiary">
                  Cargando horarios...
                </div>
              ) : slots.length > 0 ? (
                <select
                  id="time"
                  name="time"
                  required
                  className="w-full px-3 py-2 bg-white border border-border rounded-[var(--radius-btn)] text-sm text-ink
                    focus:outline-none focus:border-ink transition-colors duration-150"
                >
                  <option value="">Seleccionar horario...</option>
                  {slots.filter((s) => s.available).map((slot) => (
                    <option key={slot.time} value={slot.time}>
                      {slot.time} hrs
                    </option>
                  ))}
                </select>
              ) : (
                <div className="px-3 py-2 bg-white border border-border rounded-[var(--radius-btn)] text-sm text-ink-tertiary">
                  {selectedDate && selectedVet ? "Sin horarios disponibles" : "Selecciona fecha y veterinario"}
                </div>
              )}
            </div>
          </div>

          <Select
            id="petId"
            name="petId"
            label="Mascota"
            required
            placeholder="Seleccionar mascota..."
            options={pets.map((pet) => ({
              value: pet.id,
              label: `${pet.name} (${pet.species})`,
            }))}
          />

          <Select
            id="vetId"
            name="vetId"
            label="Veterinario"
            required
            placeholder="Seleccionar veterinario..."
            value={selectedVet}
            onChange={(e) => setSelectedVet(e.target.value)}
            options={vets.map((vet) => ({
              value: vet.id,
              label: vet.name,
            }))}
          />

          <Input
            id="reason"
            name="reason"
            type="text"
            label="Motivo"
            required
            placeholder="Ej: Control rutinario, vacunación"
          />

          <Textarea
            id="notes"
            name="notes"
            label="Notas adicionales"
            rows={3}
            placeholder="Información adicional relevante"
          />

          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={loading}>
              Agendar cita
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
