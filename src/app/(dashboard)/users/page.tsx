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
import { EditUserButton } from "./UserActions"

const roleConfig: Record<string, { color: "red" | "blue" | "gray"; label: string }> = {
  admin: { color: "red", label: "Administrador" },
  vet: { color: "blue", label: "Veterinario" },
  owner: { color: "gray", label: "Dueño" },
}

export default async function UsersPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== "admin") {
    redirect("/")
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, role: true, phone: true, workDays: true, workStart: true, workEnd: true, createdAt: true },
  })

  return (
    <div>
      <PageHeader
        title="Usuarios"
        description="Gestión de usuarios del sistema"
        action={
          <Link href="/users/new">
            <Button size="sm">
              <IconPlus className="w-3.5 h-3.5" />
              Nuevo usuario
            </Button>
          </Link>
        }
      />

      <Card padding="sm">
        <table className="w-full">
          <thead>
            <tr className="text-left text-[11px] text-ink-tertiary font-mono tracking-wide uppercase">
              <th className="p-3 font-medium">Nombre</th>
              <th className="p-3 font-medium">Email</th>
              <th className="p-3 font-medium">Rol</th>
              <th className="p-3 font-medium">Teléfono</th>
              <th className="p-3 font-medium">Registrado</th>
              <th className="p-3 font-medium w-16">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((user) => {
              const role = roleConfig[user.role] || { color: "gray" as const, label: user.role }
              return (
                <tr key={user.id} className="text-sm text-ink">
                  <td className="p-3 font-medium">{user.name}</td>
                  <td className="p-3 text-ink-secondary">{user.email}</td>
                  <td className="p-3">
                    <Badge color={role.color}>{role.label}</Badge>
                  </td>
                  <td className="p-3 text-ink-secondary font-mono text-xs">{user.phone || "—"}</td>
                  <td className="p-3 text-ink-tertiary font-mono text-xs">
                    {new Date(user.createdAt).toLocaleDateString("es-CL")}
                  </td>
                  <td className="p-3">
                    <EditUserButton user={user} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
