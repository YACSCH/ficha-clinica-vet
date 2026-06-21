"use client"

import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { Card } from "@/components/ui/Card"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import { ErrorMessage } from "@/components/ui/ErrorMessage"

export default function NewPetPage() {
  const router = useRouter()
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [owners, setOwners] = useState<{ id: string; name: string }[]>([])
  const [isVetOrAdmin, setIsVetOrAdmin] = useState(false)

  useEffect(() => {
    async function loadOwners() {
      const res = await fetch("/api/users?role=owner")
      if (res.ok) {
        const data = await res.json()
        setOwners(data)
      }
    }
    loadOwners()
  }, [])

  useEffect(() => {
    async function checkRole() {
      const res = await fetch("/api/auth/session")
      if (res.ok) {
        const session = await res.json()
        setIsVetOrAdmin(session?.user?.role && session.user.role !== "owner")
      }
    }
    checkRole()
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const form = new FormData(e.currentTarget)

    const res = await fetch("/api/pets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        species: form.get("species"),
        breed: form.get("breed") || undefined,
        birthDate: form.get("birthDate") || undefined,
        weight: form.get("weight") ? Number(form.get("weight")) : undefined,
        color: form.get("color") || undefined,
        ownerId: form.get("ownerId") || undefined,
      }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.message || "Error al crear mascota")
      setLoading(false)
      return
    }

    router.push("/pets")
    router.refresh()
  }

  return (
    <div className="max-w-lg mx-auto">
      <PageHeader
        title="Nueva mascota"
        description="Registra una nueva mascota en el sistema"
      />

      {error && <ErrorMessage message={error} className="mb-4" />}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="name"
            name="name"
            type="text"
            label="Nombre"
            required
            placeholder="Ej: Max, Luna"
          />

          <Select
            id="species"
            name="species"
            label="Especie"
            required
            placeholder="Seleccionar..."
            options={[
              { value: "dog", label: "Perro" },
              { value: "cat", label: "Gato" },
              { value: "bird", label: "Ave" },
              { value: "rabbit", label: "Conejo" },
              { value: "hamster", label: "Hámster" },
              { value: "fish", label: "Pez" },
              { value: "reptile", label: "Reptil" },
              { value: "other", label: "Otro" },
            ]}
          />

          <Input
            id="breed"
            name="breed"
            type="text"
            label="Raza"
            placeholder="Ej: Labrador, Persa"
          />

          <Input
            id="birthDate"
            name="birthDate"
            type="date"
            label="Fecha de nacimiento"
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              id="weight"
              name="weight"
              type="number"
              step="0.1"
              label="Peso (kg)"
              placeholder="Ej: 12.5"
            />
            <Input
              id="color"
              name="color"
              type="text"
              label="Color"
              placeholder="Ej: Marrón"
            />
          </div>

          {isVetOrAdmin && (
            <Select
              id="ownerId"
              name="ownerId"
              label="Dueño"
              required
              placeholder="Seleccionar dueño..."
              options={owners.map((o) => ({
                value: o.id,
                label: o.name,
              }))}
            />
          )}

          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={loading}>
              Guardar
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
