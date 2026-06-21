interface ErrorMessageProps {
  message: string
  className?: string
}

export function ErrorMessage({ message, className = "" }: ErrorMessageProps) {
  return (
    <div className={`bg-pale-red border border-pale-red/40 text-pale-red-text px-4 py-3 rounded-[var(--radius-btn)] text-sm ${className}`}>
      {message}
    </div>
  )
}
