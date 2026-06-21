type BadgeColor = "red" | "blue" | "green" | "yellow" | "gray"

interface BadgeProps {
  children: React.ReactNode
  color?: BadgeColor
  className?: string
}

const colorStyles: Record<BadgeColor, string> = {
  red: "bg-pale-red text-pale-red-text",
  blue: "bg-pale-blue text-pale-blue-text",
  green: "bg-pale-green text-pale-green-text",
  yellow: "bg-pale-yellow text-pale-yellow-text",
  gray: "bg-surface-secondary text-ink-secondary",
}

export function Badge({ children, color = "gray", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide uppercase ${colorStyles[color]} ${className}`}
    >
      {children}
    </span>
  )
}
