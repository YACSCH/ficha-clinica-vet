import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  const { id } = await params

  const apt = await prisma.appointment.findUnique({ where: { id } })
  if (!apt) {
    return NextResponse.json({ message: "Cita no encontrada" }, { status: 404 })
  }

  if (session.user.role === "owner" && apt.ownerId !== session.user.id) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  try {
    const { status, notes } = await request.json()
    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(notes !== undefined && { notes }),
      },
    })
    return NextResponse.json(updated)
  } catch (error) {
    console.error("Update appointment error:", error)
    return NextResponse.json({ message: "Error al actualizar" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  const { id } = await params

  const apt = await prisma.appointment.findUnique({ where: { id } })
  if (!apt) {
    return NextResponse.json({ message: "Cita no encontrada" }, { status: 404 })
  }

  if (session.user.role === "owner" && apt.ownerId !== session.user.id) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  await prisma.appointment.delete({ where: { id } })
  return NextResponse.json({ message: "Cita cancelada" })
}
