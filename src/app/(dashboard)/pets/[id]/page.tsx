import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { Card } from "@/components/ui/Card"
import { ClinicalRecordForm } from "./ClinicalRecordForm"
import { VaccinationForm } from "./VaccinationForm"

const speciesLabels: Record<string, string> = {
  dog: "Perro", cat: "Gato", bird: "Ave", rabbit: "Conejo",
  hamster: "Hámster", fish: "Pez", reptile: "Reptil", other: "Otro",
}

export default async function PetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/login")

  const { id } = await params

  const pet = await prisma.pet.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, email: true, phone: true } },
      clinicalRecords: {
        orderBy: { date: "desc" },
        include: { vet: { select: { name: true } } },
      },
      vaccinations: {
        orderBy: { date: "desc" },
        include: { vet: { select: { name: true } } },
      },
    },
  })

  if (!pet) redirect("/pets")

  const isOwner = session.user.role === "owner" && pet.ownerId === session.user.id
  const isVet = session.user.role === "vet"

  if (session.user.role === "owner" && !isOwner) {
    redirect("/pets")
  }

  return (
    <div>
      <Card className="mb-6">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-ink tracking-tight">{pet.name}</h1>
            <p className="text-sm text-ink-secondary">
              {speciesLabels[pet.species] || pet.species}
              {pet.breed ? ` · ${pet.breed}` : ""}
              {pet.color ? ` · ${pet.color}` : ""}
            </p>
            <div className="flex gap-3 text-xs text-ink-tertiary font-mono pt-1">
              {pet.weight && <span>{pet.weight} kg</span>}
              {pet.birthDate && (
                <span>
                  {Math.floor((new Date().getTime() - new Date(pet.birthDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000))} años
                </span>
              )}
            </div>
          </div>
          <div className="text-right text-xs text-ink-secondary">
            <p className="text-xs font-medium text-ink tracking-wide uppercase mb-1">Dueño</p>
            <p>{pet.owner.name}</p>
            <p className="text-ink-tertiary font-mono">{pet.owner.email}</p>
            {pet.owner.phone && <p className="text-ink-tertiary font-mono">{pet.owner.phone}</p>}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card padding="sm">
          <div className="flex items-center justify-between px-2 py-3 border-b border-border">
            <h2 className="text-sm font-semibold text-ink">Historial clínico</h2>
            {isVet && <ClinicalRecordForm petId={pet.id} />}
          </div>
          <div className="divide-y divide-border">
            {pet.clinicalRecords.map((record) => (
              <div key={record.id} className="px-2 py-3">
                <div className="flex items-center justify-between text-xs text-ink-tertiary font-mono mb-1">
                  <span>{new Date(record.date).toLocaleDateString("es-CL")}</span>
                  <span>Dr. {record.vet.name}</span>
                </div>
                <p className="text-sm font-medium text-ink">{record.reason}</p>
                {record.diagnosis && (
                  <p className="text-xs text-ink-secondary mt-1">
                    <span className="text-ink-tertiary font-mono">Diagnóstico</span> {record.diagnosis}
                  </p>
                )}
                {record.treatment && (
                  <p className="text-xs text-ink-secondary">
                    <span className="text-ink-tertiary font-mono">Tratamiento</span> {record.treatment}
                  </p>
                )}
                {record.notes && (
                  <p className="text-xs text-ink-tertiary mt-1">{record.notes}</p>
                )}
              </div>
            ))}
            {pet.clinicalRecords.length === 0 && (
              <p className="px-2 py-6 text-xs text-ink-tertiary text-center">Sin registros clínicos</p>
            )}
          </div>
        </Card>

        <Card padding="sm">
          <div className="flex items-center justify-between px-2 py-3 border-b border-border">
            <h2 className="text-sm font-semibold text-ink">Vacunas</h2>
            {isVet && <VaccinationForm petId={pet.id} />}
          </div>
          <div className="divide-y divide-border">
            {pet.vaccinations.map((vacc) => (
              <div key={vacc.id} className="px-2 py-3">
                <div className="flex items-center justify-between text-xs text-ink-tertiary font-mono mb-1">
                  <span>{new Date(vacc.date).toLocaleDateString("es-CL")}</span>
                  <span>Dr. {vacc.vet.name}</span>
                </div>
                <p className="text-sm font-medium text-ink">{vacc.name}</p>
                {vacc.nextDoseDate && (
                  <p className="text-xs text-ink-secondary mt-1">
                    <span className="text-ink-tertiary font-mono">Próxima dosis</span>{" "}
                    {new Date(vacc.nextDoseDate).toLocaleDateString("es-CL")}
                  </p>
                )}
                {vacc.notes && <p className="text-xs text-ink-tertiary mt-1">{vacc.notes}</p>}
              </div>
            ))}
            {pet.vaccinations.length === 0 && (
              <p className="px-2 py-6 text-xs text-ink-tertiary text-center">Sin vacunas registradas</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
