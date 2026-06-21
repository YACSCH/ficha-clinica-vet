import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== "vet") {
    return NextResponse.json({ message: "Solo veterinarios pueden crear registros clínicos" }, { status: 401 })
  }

  try {
    const { reason, diagnosis, treatment, notes, petId } = await request.json()

    if (!reason || !petId) {
      return NextResponse.json(
        { message: "Motivo y mascota son requeridos" },
        { status: 400 }
      )
    }

    const record = await prisma.clinicalRecord.create({
      data: {
        reason,
        diagnosis: diagnosis || null,
        treatment: treatment || null,
        notes: notes || null,
        petId,
        vetId: session.user.id,
      },
      include: { vet: { select: { name: true } } },
    })

    return NextResponse.json(record, { status: 201 })
  } catch (error) {
    console.error("Create clinical record error:", error)
    return NextResponse.json({ message: "Error al crear registro clínico" }, { status: 500 })
  }
}
