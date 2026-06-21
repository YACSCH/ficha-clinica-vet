import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { jwtVerify } from "jose"
import { NextResponse } from "next/server"

const secret = new TextEncoder().encode(process.env.NEXTAUTH_SECRET!)

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json()

    if (!token || !password || password.length < 6) {
      return NextResponse.json(
        { message: "Token inválido o contraseña muy corta (mínimo 6 caracteres)" },
        { status: 400 }
      )
    }

    let payload: { userId: string; email: string; purpose: string }
    try {
      const { payload: verified } = await jwtVerify(token, secret)
      payload = verified as unknown as typeof payload
    } catch {
      return NextResponse.json(
        { message: "El enlace de configuración es inválido o expiró. Solicita uno nuevo al administrador." },
        { status: 401 }
      )
    }

    if (payload.purpose !== "setup") {
      return NextResponse.json({ message: "Token inválido" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({ where: { id: payload.userId } })
    if (!user) {
      return NextResponse.json({ message: "Usuario no encontrado" }, { status: 404 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    })

    return NextResponse.json({ message: "Contraseña configurada exitosamente" })
  } catch (error) {
    console.error("Setup error:", error)
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 })
  }
}
