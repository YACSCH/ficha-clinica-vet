import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card } from "@/components/ui/Card"
import { PageHeader } from "@/components/ui/PageHeader"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { IconPlus } from "@/components/ui/icons"
import VetCalendarView from "./VetCalendarView"

const statusBadge: Record<string, { color: "yellow" | "blue" | "green" | "red"; label: string }> = {
  pending: { color: "yellow", label: "Pendiente" },
  confirmed: { color: "blue", label: "Confirmada" },
  completed: { color: "green", label: "Completada" },
  cancelled: { color: "red", label: "Cancelada" },
}

export default async function AppointmentsPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/login")

  const isVet = session.user.role === "vet"

  if (isVet) {
    return (
      <div>
        <PageHeader
          title="Calendario de citas"
          description="Vista diaria de todas las citas agendadas"
        />
        <VetCalendarView />
      </div>
    )
  }

  const appointments = await prisma.appointment.findMany({
    where: { ownerId: session.user.id },
    orderBy: { date: "desc" },
    include: {
      pet: { select: { name: true, species: true } },
      owner: { select: { name: true } },
      vet: { select: { name: true } },
    },
  })

  return (
    <div>
      <PageHeader
        title="Citas agendadas"
        description="Tus citas agendadas"
        action={
          <Link href="/appointments/new">
            <Button size="sm">
              <IconPlus className="w-3.5 h-3.5" />
              Nueva cita
            </Button>
          </Link>
        }
      />

      {appointments.length === 0 && (
        <Card padding="lg">
          <div className="text-center">
            <p className="text-sm text-ink-secondary mb-4">No hay citas agendadas</p>
            <Link href="/appointments/new">
              <Button size="sm">
                <IconPlus className="w-3.5 h-3.5" />
                Agendar primera cita
              </Button>
            </Link>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {appointments.map((apt) => {
          const badge = statusBadge[apt.status] || { color: "gray" as const, label: apt.status }
          return (
            <Card key={apt.id} padding="sm">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-semibold text-ink">{apt.pet.name}</h3>
                    <Badge color={badge.color}>{badge.label}</Badge>
                  </div>
                  <p className="text-xs text-ink-secondary">{apt.reason}</p>
                  <div className="flex gap-3 mt-1.5 text-[11px] text-ink-tertiary font-mono">
                    <span>Dr. {apt.vet.name}</span>
                    <span>{apt.owner.name}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-medium text-ink font-mono">
                    {new Date(apt.date).toLocaleDateString("es-CL", { day: "numeric", month: "short" })}
                  </p>
                  <p className="text-xs text-ink-secondary font-mono">{apt.time} hrs</p>
                </div>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
