import { prisma } from "./prisma"

export function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export type Slot = {
  time: string
  endTime: string
  available: boolean
}

async function getParam(key: string, fallback: string): Promise<string> {
  const param = await prisma.param.findUnique({ where: { key } })
  return param?.value ?? fallback
}

export async function getBusinessHours() {
  const [start, end, duration] = await Promise.all([
    getParam("business_hours_start", "08:00"),
    getParam("business_hours_end", "20:00"),
    getParam("slot_duration_minutes", "30"),
  ])
  return { start, end, slotMinutes: parseInt(duration, 10) }
}

export function generateSlots(start: string, end: string, slotMinutes: number): { time: string; endTime: string }[] {
  const slots: { time: string; endTime: string }[] = []
  const [startH, startM] = start.split(":").map(Number)
  const [endH, endM] = end.split(":").map(Number)
  const startTotal = startH * 60 + startM
  const endTotal = endH * 60 + endM

  for (let m = startTotal; m + slotMinutes <= endTotal; m += slotMinutes) {
    const h = Math.floor(m / 60)
    const min = m % 60
    const eh = Math.floor((m + slotMinutes) / 60)
    const emin = (m + slotMinutes) % 60
    slots.push({
      time: `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`,
      endTime: `${String(eh).padStart(2, "0")}:${String(emin).padStart(2, "0")}`,
    })
  }
  return slots
}

export function isOverlapping(
  time: string,
  endTime: string,
  appointments: { time: string; endTime: string }[]
): boolean {
  const newStart = toMinutes(time)
  const newEnd = toMinutes(endTime)
  return appointments.some((apt) => {
    const aptStart = toMinutes(apt.time)
    const aptEnd = toMinutes(apt.endTime)
    return newStart < aptEnd && newEnd > aptStart
  })
}

function toMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

export async function getAvailableSlots(
  date: string,
  vetId: string
): Promise<Slot[]> {
  const { start: businessStart, end: businessEnd, slotMinutes } = await getBusinessHours()

  const vet = await prisma.user.findUnique({
    where: { id: vetId },
    select: { workDays: true, workStart: true, workEnd: true },
  })

  if (vet?.workDays) {
    const dayOfWeek = parseDate(date).getDay()
    const allowedDays = vet.workDays.split(",").map(Number)
    if (!allowedDays.includes(dayOfWeek)) return []
  }

  const start = vet?.workStart || businessStart
  const end = vet?.workEnd || businessEnd

  const appointments = await prisma.appointment.findMany({
    where: {
      vetId,
      date: parseDate(date),
      status: { notIn: ["cancelled"] },
    },
    select: { time: true, endTime: true },
  })

  return generateSlots(start, end, slotMinutes).map((slot) => ({
    ...slot,
    available: !isOverlapping(slot.time, slot.endTime, appointments),
  }))
}
