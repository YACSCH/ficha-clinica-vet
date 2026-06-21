import "dotenv/config"
import { PrismaClient } from "../src/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import bcrypt from "bcryptjs"

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 10)
  const vetPassword = await bcrypt.hash("vet123", 10)
  const ownerPassword = await bcrypt.hash("owner123", 10)

  await prisma.user.upsert({
    where: { email: "admin@clinica.com" },
    update: {},
    create: {
      name: "Administrador",
      email: "admin@clinica.com",
      password: adminPassword,
      role: "admin",
      phone: "555-0000",
    },
  })

  const vet = await prisma.user.upsert({
    where: { email: "vet@clinica.com" },
    update: {},
    create: {
      name: "Dr. García",
      email: "vet@clinica.com",
      password: vetPassword,
      role: "vet",
      phone: "555-0100",
    },
  })

  const owner = await prisma.user.upsert({
    where: { email: "owner@ejemplo.com" },
    update: {},
    create: {
      name: "María López",
      email: "owner@ejemplo.com",
      password: ownerPassword,
      role: "owner",
      phone: "555-0200",
    },
  })

  const max = await prisma.pet.upsert({
    where: { id: "seed-pet-1" },
    update: {},
    create: {
      id: "seed-pet-1",
      name: "Max",
      species: "dog",
      breed: "Golden Retriever",
      birthDate: new Date("2020-03-15"),
      weight: 30.5,
      color: "Dorado",
      ownerId: owner.id,
    },
  })

  await prisma.clinicalRecord.upsert({
    where: { id: "seed-record-1" },
    update: {},
    create: {
      id: "seed-record-1",
      petId: max.id,
      vetId: vet.id,
      date: new Date("2024-01-15"),
      reason: "Control general",
      diagnosis: "Saludable",
      treatment: "Vacunación al día",
      notes: "Paciente en buen estado",
    },
  })

  await prisma.vaccination.upsert({
    where: { id: "seed-vacc-1" },
    update: {},
    create: {
      id: "seed-vacc-1",
      petId: max.id,
      vetId: vet.id,
      name: "Rabia",
      date: new Date("2024-01-15"),
      nextDoseDate: new Date("2025-01-15"),
    },
  })

  await prisma.param.upsert({
    where: { key: "business_hours_start" },
    update: {},
    create: { key: "business_hours_start", value: "08:00" },
  })
  await prisma.param.upsert({
    where: { key: "business_hours_end" },
    update: {},
    create: { key: "business_hours_end", value: "20:00" },
  })
  await prisma.param.upsert({
    where: { key: "slot_duration_minutes" },
    update: {},
    create: { key: "slot_duration_minutes", value: "30" },
  })

  await prisma.appointment.upsert({
    where: { id: "seed-appt-1" },
    update: {},
    create: {
      id: "seed-appt-1",
      petId: max.id,
      ownerId: owner.id,
      vetId: vet.id,
      date: new Date("2024-06-20"),
      time: "10:00",
      endTime: "10:30",
      status: "pending",
      reason: "Revisión anual",
    },
  })

  console.log("Seed completado exitosamente")
  console.log("Admin login:  admin@clinica.com / admin123")
  console.log("Vet login:    vet@clinica.com / vet123")
  console.log("Owner login:  owner@ejemplo.com / owner123")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
