import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getAvailableSlots } from "@/lib/slots"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const date = searchParams.get("date")
  const vetId = searchParams.get("vetId")

  if (!date || !vetId) {
    return NextResponse.json(
      { message: "Fecha y veterinario son requeridos" },
      { status: 400 }
    )
  }

  const slots = await getAvailableSlots(date, vetId)
  return NextResponse.json(slots)
}
