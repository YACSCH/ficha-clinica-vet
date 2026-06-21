import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  const isOwner = session.user.role === "owner"

  const pets = await prisma.pet.findMany({
    where: isOwner ? { ownerId: session.user.id } : {},
    include: {
      owner: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(pets)
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  try {
    const { name, species, breed, birthDate, weight, color, ownerId } = await request.json()

    if (!name || !species) {
      return NextResponse.json(
        { message: "Nombre y especie son requeridos" },
        { status: 400 }
      )
    }

    const resolvedOwnerId =
      ownerId && session.user.role !== "owner" ? ownerId : session.user.id

    const pet = await prisma.pet.create({
      data: {
        name,
        species,
        breed: breed || null,
        birthDate: birthDate ? new Date(birthDate) : null,
        weight: weight || null,
        color: color || null,
        ownerId: resolvedOwnerId,
      },
    })

    return NextResponse.json(pet, { status: 201 })
  } catch (error) {
    console.error("Create pet error:", error)
    return NextResponse.json(
      { message: "Error al crear mascota" },
      { status: 500 }
    )
  }
}
