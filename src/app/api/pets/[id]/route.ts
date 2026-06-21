import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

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

  if (!pet) {
    return NextResponse.json({ message: "Mascota no encontrada" }, { status: 404 })
  }

  if (session.user.role === "owner" && pet.ownerId !== session.user.id) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  return NextResponse.json(pet)
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  const { id } = await params

  const pet = await prisma.pet.findUnique({ where: { id } })
  if (!pet) {
    return NextResponse.json({ message: "Mascota no encontrada" }, { status: 404 })
  }

  if (session.user.role === "owner" && pet.ownerId !== session.user.id) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  try {
    const data = await request.json()
    const updated = await prisma.pet.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.species && { species: data.species }),
        ...(data.breed !== undefined && { breed: data.breed }),
        ...(data.birthDate !== undefined && { birthDate: data.birthDate ? new Date(data.birthDate) : null }),
        ...(data.weight !== undefined && { weight: data.weight }),
        ...(data.color !== undefined && { color: data.color }),
      },
    })
    return NextResponse.json(updated)
  } catch (error) {
    console.error("Update pet error:", error)
    return NextResponse.json({ message: "Error al actualizar" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== "vet") {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  const { id } = await params

  await prisma.pet.delete({ where: { id } })
  return NextResponse.json({ message: "Eliminada" })
}
