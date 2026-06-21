"use client"

import type { IconWeight } from "@phosphor-icons/react"
import {
  CalendarBlank as CalendarBlankIcon,
  PawPrint as PawPrintIcon,
  ClipboardText as ClipboardTextIcon,
  Plus as PlusIcon,
  CheckCircle as CheckCircleIcon,
} from "@phosphor-icons/react"

type IconProps = { className?: string; weight?: IconWeight }

export function IconCalendarBlank({ className, weight = "bold" }: IconProps) {
  return <CalendarBlankIcon className={className} weight={weight} />
}
export function IconPawPrint({ className, weight = "bold" }: IconProps) {
  return <PawPrintIcon className={className} weight={weight} />
}
export function IconClipboardText({ className, weight = "bold" }: IconProps) {
  return <ClipboardTextIcon className={className} weight={weight} />
}
export function IconPlus({ className, weight = "bold" }: IconProps) {
  return <PlusIcon className={className} weight={weight} />
}
export function IconCheckCircle({ className, weight = "bold" }: IconProps) {
  return <CheckCircleIcon className={className} weight={weight} />
}
