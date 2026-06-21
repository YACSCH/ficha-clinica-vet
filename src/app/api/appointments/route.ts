import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getBusinessHours, generateSlots, isOverlapping, parseDate } from "@/lib/slots"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const dateParam = searchParams.get("date")

  const isOwner = session.user.role === "owner"

  const where: Record<string, unknown> = isOwner ? { ownerId: session.user.id } : {}

  if (dateParam) {
    where.date = parseDate(dateParam)
  }

  const appointments = await prisma.appointment.findMany({
    where,
    orderBy: { time: "asc" },
    include: {
      pet: { select: { name: true, species: true } },
      owner: { select: { name: true } },
      vet: { select: { name: true } },
    },
  })

  return NextResponse.json(appointments)
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  try {
    const { date, time, reason, petId, vetId, notes } = await request.json()

    if (!date || !time || !reason || !petId) {
      return NextResponse.json(
        { message: "Fecha, hora, motivo y mascota son requeridos" },
        { status: 400 }
      )
    }

    const pet = await prisma.pet.findUnique({ where: { id: petId } })
    if (!pet) {
      return NextResponse.json({ message: "Mascota no encontrada" }, { status: 404 })
    }

    const resolvedVetId = vetId || session.user.id

    const { start, end, slotMinutes } = await getBusinessHours()
    const allSlots = generateSlots(start, end, slotMinutes)
    const requestedSlot = allSlots.find((s) => s.time === time)

    if (!requestedSlot) {
      return NextResponse.json(
        { message: "El horario no está dentro del horario de atención" },
        { status: 400 }
      )
    }

    const existing = await prisma.appointment.findMany({
      where: {
        vetId: resolvedVetId,
        date: parseDate(date),
        status: { notIn: ["cancelled"] },
      },
      select: { time: true, endTime: true },
    })

    if (isOverlapping(requestedSlot.time, requestedSlot.endTime, existing)) {
      return NextResponse.json(
        { message: "El horario seleccionado ya está ocupado" },
        { status: 409 }
      )
    }

    const appointment = await prisma.appointment.create({
      data: {
        date: parseDate(date),
        time: requestedSlot.time,
        endTime: requestedSlot.endTime,
        reason,
        notes: notes || null,
        petId,
        ownerId: pet.ownerId,
        vetId: resolvedVetId,
        status: "pending",
      },
    })

    return NextResponse.json(appointment, { status: 201 })
  } catch (error) {
    console.error("Create appointment error:", error)
    return NextResponse.json({ message: "Error al agendar cita" }, { status: 500 })
  }
}
