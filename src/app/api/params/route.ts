import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  const params = await prisma.param.findMany({ orderBy: { key: "asc" } })
  return NextResponse.json(params)
}

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  try {
    const { key, value } = await request.json()

    if (!key || value === undefined) {
      return NextResponse.json({ message: "Key y value son requeridos" }, { status: 400 })
    }

    const param = await prisma.param.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    })

    return NextResponse.json(param)
  } catch (error) {
    console.error("Update param error:", error)
    return NextResponse.json({ message: "Error al actualizar parámetro" }, { status: 500 })
  }
}
