import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { SignJWT } from "jose"
import { NextResponse } from "next/server"

const secret = new TextEncoder().encode(process.env.NEXTAUTH_SECRET!)

export async function GET(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const role = searchParams.get("role")

  if (role === "vet" || role === "owner") {
    const users = await prisma.user.findMany({
      where: { role },
      select: { id: true, name: true, workDays: true, workStart: true, workEnd: true },
      orderBy: { name: "asc" },
    })
    return NextResponse.json(users)
  }

  if (session.user.role !== "admin") {
    return NextResponse.json({ message: "Solo administradores" }, { status: 401 })
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, role: true, phone: true, createdAt: true },
  })

  return NextResponse.json(users)
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ message: "Solo administradores pueden crear usuarios" }, { status: 401 })
  }

  try {
    const { name, email, password, role, phone, workDays, workStart, workEnd } = await request.json()

    if (!name || !email) {
      return NextResponse.json(
        { message: "Nombre y email son requeridos" },
        { status: 400 }
      )
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ message: "El email ya está registrado" }, { status: 400 })
    }

    const needsSetup = (role === "vet" || role === "admin") && !password
    const hashedPassword = needsSetup
      ? await bcrypt.hash(crypto.randomUUID(), 10)
      : await bcrypt.hash(password!, 10)

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role || "owner",
        phone: phone || null,
        workDays: workDays || null,
        workStart: workStart || null,
        workEnd: workEnd || null,
      },
    })

    let setupUrl: string | undefined

    if (needsSetup) {
      const token = await new SignJWT({
        userId: user.id,
        email: user.email,
        purpose: "setup",
      })
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime("7d")
        .sign(secret)

      const origin = new URL(request.url).origin
      setupUrl = `${origin}/setup?token=${token}`
    }

    return NextResponse.json(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        setupUrl,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Create user error:", error)
    return NextResponse.json({ message: "Error al crear usuario" }, { status: 500 })
  }
}
