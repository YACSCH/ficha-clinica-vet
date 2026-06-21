import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card } from "@/components/ui/Card"
import { IconCalendarBlank, IconPawPrint, IconClipboardText } from "@/components/ui/icons"

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect("/login")
  }

  if (session.user.role === "admin") {
    redirect("/users")
  }
  if (session.user.role !== "vet") {
    redirect("/pets")
  }

  const [petsCount, appointmentsToday, totalAppointments] = await Promise.all([
    prisma.pet.count(),
    prisma.appointment.count({
      where: {
        date: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lt: new Date(new Date().setHours(23, 59, 59, 999)),
        },
      },
    }),
    prisma.appointment.count(),
  ])

  const recentAppointments = await prisma.appointment.findMany({
    orderBy: { date: "desc" },
    take: 5,
    include: {
      pet: { select: { name: true, species: true } },
      vet: { select: { name: true } },
    },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink tracking-tight mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-[var(--radius-btn)] bg-surface-secondary flex items-center justify-center">
              <IconPawPrint className="w-5 h-5 text-ink-secondary" />
            </div>
            <div>
              <p className="text-xs text-ink-secondary font-mono tracking-wide uppercase">Total mascotas</p>
              <p className="text-2xl font-bold text-ink mt-0.5 font-mono">{petsCount}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-[var(--radius-btn)] bg-pale-blue flex items-center justify-center">
              <IconCalendarBlank className="w-5 h-5 text-pale-blue-text" />
            </div>
            <div>
              <p className="text-xs text-ink-secondary font-mono tracking-wide uppercase">Citas hoy</p>
              <p className="text-2xl font-bold text-ink mt-0.5 font-mono">{appointmentsToday}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-[var(--radius-btn)] bg-pale-green flex items-center justify-center">
              <IconClipboardText className="w-5 h-5 text-pale-green-text" />
            </div>
            <div>
              <p className="text-xs text-ink-secondary font-mono tracking-wide uppercase">Total citas</p>
              <p className="text-2xl font-bold text-ink mt-0.5 font-mono">{totalAppointments}</p>
            </div>
          </div>
        </Card>
      </div>

      <Card padding="sm">
        <div className="flex items-center justify-between px-2 py-3 border-b border-border">
          <h2 className="text-sm font-semibold text-ink">Citas recientes</h2>
          <Link
            href="/appointments"
            className="text-xs text-ink-secondary hover:text-ink transition-colors font-medium"
          >
            Ver todas
          </Link>
        </div>
        <div className="divide-y divide-border">
          {recentAppointments.map((apt) => (
            <div key={apt.id} className="px-2 py-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink">{apt.pet.name}</p>
                <p className="text-xs text-ink-secondary mt-0.5">
                  {apt.reason}
                  <span className="mx-1.5">·</span>
                  Dr. {apt.vet.name}
                </p>
              </div>
              <span className="text-xs text-ink-secondary font-mono whitespace-nowrap ml-4">
                {new Date(apt.date).toLocaleDateString("es-CL", { day: "numeric", month: "short" })} {apt.time}
              </span>
            </div>
          ))}
          {recentAppointments.length === 0 && (
            <p className="px-2 py-6 text-xs text-ink-tertiary text-center">No hay citas registradas</p>
          )}
        </div>
      </Card>
    </div>
  )
}
