import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card } from "@/components/ui/Card"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { IconPlus } from "@/components/ui/icons"

const speciesIcons: Record<string, string> = {
  dog: "🐕", cat: "🐈", bird: "🐦", rabbit: "🐇",
  hamster: "🐹", fish: "🐟", reptile: "🦎", other: "🐾",
}

export default async function PetsPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect("/login")
  }

  const isVet = session.user.role === "vet"
  const isOwner = session.user.role === "owner"

  const pets = await prisma.pet.findMany({
    where: isOwner ? { ownerId: session.user.id } : {},
    include: {
      owner: { select: { id: true, name: true, email: true } },
      _count: { select: { appointments: true, clinicalRecords: true, vaccinations: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div>
      <PageHeader
        title="Mascotas"
        description={isVet ? "Todas las mascotas registradas en la clínica" : "Tus mascotas registradas"}
        action={
          <Link href="/pets/new">
            <Button size="sm">
              <IconPlus className="w-3.5 h-3.5" />
              Nueva mascota
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pets.map((pet) => (
          <Link key={pet.id} href={`/pets/${pet.id}`} className="block group">
            <Card className="transition-all duration-150 group-hover:border-ink/20">
              <div className="flex items-start gap-3 mb-3">
                <span className="text-2xl mt-0.5">{speciesIcons[pet.species] || speciesIcons.other}</span>
                <div className="min-w-0">
                  <h3 className="font-semibold text-ink truncate">{pet.name}</h3>
                  <p className="text-xs text-ink-secondary font-mono tracking-wide uppercase mt-0.5">
                    {pet.species}{pet.breed ? ` · ${pet.breed}` : ""}
                  </p>
                </div>
              </div>

              <div className="space-y-0.5 text-xs text-ink-secondary">
                {pet.weight && (
                  <p><span className="text-ink-tertiary font-mono">Peso</span> {pet.weight} kg</p>
                )}
                {pet.birthDate && (
                  <p><span className="text-ink-tertiary font-mono">Edad</span>{" "}
                    {Math.floor(
                      (new Date().getTime() - new Date(pet.birthDate).getTime()) /
                        (365.25 * 24 * 60 * 60 * 1000)
                    )} años
                  </p>
                )}
              </div>

              {isVet && (
                <p className="text-xs text-ink-tertiary mt-2 font-mono">
                  {pet.owner.name}
                </p>
              )}

              <div className="flex gap-3 mt-3 pt-3 border-t border-border text-[11px] text-ink-tertiary font-mono">
                <span>{pet._count.clinicalRecords} consultas</span>
                <span>{pet._count.vaccinations} vacunas</span>
                <span>{pet._count.appointments} citas</span>
              </div>
            </Card>
          </Link>
        ))}

        {pets.length === 0 && (
          <div className="col-span-full">
            <Card padding="lg">
              <div className="text-center">
                <p className="text-sm text-ink-secondary mb-4">No hay mascotas registradas</p>
                <Link href="/pets/new">
                  <Button size="sm">
                    <IconPlus className="w-3.5 h-3.5" />
                    Registrar primera mascota
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
