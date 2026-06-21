interface CardProps {
  children: React.ReactNode
  className?: string
  padding?: "sm" | "md" | "lg"
  as?: "div" | "section" | "article"
}

const paddings = {
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
}

export function Card({ children, className = "", padding = "md", as: Tag = "div" }: CardProps) {
  return (
    <Tag
      className={`bg-surface border border-border rounded-[var(--radius-card)] ${paddings[padding]} ${className}`}
    >
      {children}
    </Tag>
  )
}
