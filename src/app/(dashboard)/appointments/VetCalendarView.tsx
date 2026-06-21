"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { CaretLeft, CaretRight, Plus } from "@phosphor-icons/react"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"

type Slot = {
  time: string
  endTime: string
  available: boolean
}

type Appointment = {
  id: string
  date: string
  time: string
  endTime: string
  status: string
  reason: string
  notes: string | null
  pet: { name: string; species: string }
  owner: { name: string }
  vet: { name: string }
}

function formatDate(date: Date): string {
  return date.toISOString().split("T")[0]
}

export default function VetCalendarView() {
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [slots, setSlots] = useState<Slot[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [vetSchedule, setVetSchedule] = useState<{ workDays: string | null } | null>(null)

  const dateStr = formatDate(currentDate)

  const todayStr = formatDate(new Date())
  const isToday = dateStr === todayStr

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      try {
        const sessionRes = await fetch("/api/auth/session")
        const session = await sessionRes.json()
        const vetId = session?.user?.id

        if (!vetId || cancelled) return

        const [slotsRes, aptsRes, vetsRes] = await Promise.all([
          fetch(`/api/appointments/slots?date=${dateStr}&vetId=${vetId}`),
          fetch(`/api/appointments?date=${dateStr}`),
          fetch("/api/users?role=vet"),
        ])
        if (cancelled) return

        const [slotsData, aptsData, vetsData] = await Promise.all([
          slotsRes.json(),
          aptsRes.json(),
          vetsRes.json(),
        ])
        if (cancelled) return

        const currentVet = Array.isArray(vetsData) ? vetsData.find((v: { id: string }) => v.id === vetId) : null
        setVetSchedule(currentVet || null)
        setSlots(slotsData)
        setAppointments(aptsData)
      } catch {
        // ignore
      }
      if (!cancelled) setLoading(false)
    }

    load()

    return () => {
      cancelled = true
    }
  }, [dateStr])

  const isOffDay = (() => {
    if (!vetSchedule?.workDays) return false
    const allowedDays = vetSchedule.workDays.split(",").map(Number)
    return !allowedDays.includes(currentDate.getDay())
  })()

  const DAY_LABELS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]

  function workDaysLabel(): string {
    if (!vetSchedule?.workDays) return ""
    const days = vetSchedule.workDays.split(",").map(Number).sort()
    return days.map((d) => DAY_LABELS[d]).join(", ")
  }

  function prevDay() {
    setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1))
  }

  function nextDay() {
    setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1))
  }

  function goToday() {
    setCurrentDate(new Date())
  }

  const aptMap = new Map<string, Appointment>()
  appointments.forEach((apt) => {
    aptMap.set(apt.time, apt)
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={prevDay}
            className="p-2 text-ink-tertiary hover:text-ink hover:bg-surface-secondary rounded-[var(--radius-btn)] transition-all active:scale-[0.98]"
          >
            <CaretLeft className="w-4 h-4" weight="bold" />
          </button>
          <h2 className="text-base font-bold text-ink tracking-tight min-w-[180px] text-center">
            {currentDate.toLocaleDateString("es-CL", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </h2>
          <button
            onClick={nextDay}
            className="p-2 text-ink-tertiary hover:text-ink hover:bg-surface-secondary rounded-[var(--radius-btn)] transition-all active:scale-[0.98]"
          >
            <CaretRight className="w-4 h-4" weight="bold" />
          </button>
          {!isToday && (
            <button
              onClick={goToday}
              className="text-xs text-ink-secondary hover:text-ink underline underline-offset-2 transition-colors ml-2"
            >
              Hoy
            </button>
          )}
        </div>
        <Link href="/appointments/new">
          <Button size="sm">
            <Plus className="w-3.5 h-3.5" weight="bold" />
            Nueva cita
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12 text-sm text-ink-tertiary">Cargando horarios...</div>
      ) : isOffDay ? (
        <Card padding="lg">
          <div className="text-center">
            <p className="text-sm text-ink-secondary">
              El veterinario no atiende este día.
            </p>
            <p className="text-xs text-ink-tertiary mt-1">
              Atiende: {workDaysLabel()}
            </p>
          </div>
        </Card>
      ) : slots.length === 0 ? (
        <Card padding="lg">
          <div className="text-center">
            <p className="text-sm text-ink-secondary">Sin horarios disponibles para hoy.</p>
          </div>
        </Card>
      ) : (
        <div className="border border-border rounded-[var(--radius-card)] overflow-hidden">
          <div className="grid grid-cols-[80px_1fr] divide-y divide-border">
            {slots.map((slot) => {
              const apt = aptMap.get(slot.time)
              const occupied = !!apt

              return (
                <div
                  key={slot.time}
                  className={`contents ${occupied ? "bg-pale-green/30" : ""}`}
                >
                  <div className="px-3 py-3 text-xs font-mono text-ink-tertiary border-r border-border self-start pt-3.5">
                    {slot.time}
                  </div>
                  <div className="px-4 py-2.5 min-h-[52px] flex items-center">
                    {occupied ? (
                      <div className="flex items-center justify-between w-full gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-ink">{apt.pet.name}</p>
                          <p className="text-xs text-ink-secondary">{apt.reason}</p>
                          <p className="text-[11px] text-ink-tertiary font-mono mt-0.5">
                            {apt.owner.name}
                            <span className="mx-1">·</span>
                            Dr. {apt.vet.name}
                          </p>
                        </div>
                        <div className="shrink-0">
                          <Badge
                            color={
                              apt.status === "confirmed"
                                ? "blue"
                                : apt.status === "completed"
                                  ? "green"
                                  : apt.status === "cancelled"
                                    ? "red"
                                    : "yellow"
                            }
                          >
                            {apt.status === "pending"
                              ? "Pendiente"
                              : apt.status === "confirmed"
                                ? "Confirmada"
                                : apt.status === "completed"
                                  ? "Completada"
                                  : "Cancelada"}
                          </Badge>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-ink-tertiary">Disponible</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
