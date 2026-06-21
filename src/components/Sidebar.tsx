"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut, useSession } from "next-auth/react"
import {
  House,
  PawPrint,
  Calendar,
  Users,
  GearSix,
  SignOut,
  type Icon,
} from "@phosphor-icons/react"

const roleLabel: Record<string, string> = {
  admin: "Administrador",
  vet: "Veterinario",
  owner: "Dueño",
}

type NavItem = {
  href: string
  label: string
  icon: Icon
  roles: string[]
}

const navItems: NavItem[] = [
  { href: "/", label: "Dashboard", icon: House, roles: ["vet"] },
  { href: "/pets", label: "Mascotas", icon: PawPrint, roles: ["vet", "owner"] },
  { href: "/appointments", label: "Citas", icon: Calendar, roles: ["vet", "owner"] },
  { href: "/users", label: "Usuarios", icon: Users, roles: ["admin"] },
  { href: "/params", label: "Parámetros", icon: GearSix, roles: ["admin"] },
]

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const role = session?.user?.role ?? ""

  const visibleItems = navItems.filter((item) => item.roles.includes(role))

  return (
    <aside className="w-64 bg-surface border-r border-border min-h-screen flex flex-col">
      <div className="px-6 pt-8 pb-6 border-b border-border">
        <h1 className="text-lg font-bold text-ink tracking-tight">VetClínica</h1>
        <p className="text-xs text-ink-secondary mt-1.5 font-mono tracking-wide uppercase">
          {session?.user?.name}
          <span className="mx-1.5">·</span>
          {roleLabel[role] || role}
        </p>
      </div>

      <nav className="flex-1 px-3 py-4">
        <ul className="space-y-1">
          {visibleItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-btn)] text-sm transition-all duration-150 ${
                    isActive
                      ? "bg-ink text-white font-medium"
                      : "text-ink-secondary hover:text-ink hover:bg-surface-secondary"
                  }`}
                >
                  <item.icon className="w-4 h-4" weight="bold" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="p-3 border-t border-border">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-btn)] text-sm text-ink-secondary hover:text-ink hover:bg-surface-secondary w-full transition-all duration-150"
        >
          <SignOut className="w-4 h-4" weight="bold" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  )
}
