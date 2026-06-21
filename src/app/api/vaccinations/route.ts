import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { parseDate } from "@/lib/slots"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== "vet") {
    return NextResponse.json({ message: "Solo veterinarios pueden registrar vacunas" }, { status: 401 })
  }

  try {
    const { name, date, nextDoseDate, notes, petId } = await request.json()

    if (!name || !date || !petId) {
      return NextResponse.json(
        { message: "Nombre, fecha y mascota son requeridos" },
        { status: 400 }
      )
    }

    const vaccination = await prisma.vaccination.create({
      data: {
        name,
        date: parseDate(date),
        nextDoseDate: nextDoseDate ? parseDate(nextDoseDate) : null,
        notes: notes || null,
        petId,
        vetId: session.user.id,
      },
      include: { vet: { select: { name: true } } },
    })

    return NextResponse.json(vaccination, { status: 201 })
  } catch (error) {
    console.error("Create vaccination error:", error)
    return NextResponse.json({ message: "Error al registrar vacuna" }, { status: 500 })
  }
}
