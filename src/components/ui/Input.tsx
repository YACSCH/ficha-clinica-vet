"use client"

import { forwardRef } from "react"

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  helperText?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, helperText, error, id, className = "", ...props }, ref) => {
    const inputId = id || `input-${label.toLowerCase().replace(/\s+/g, "-")}`
    return (
      <div className="space-y-1.5">
        <label htmlFor={inputId} className="block text-xs font-medium text-ink-secondary tracking-wide uppercase">
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          className={`w-full px-3 py-2 bg-white border rounded-[var(--radius-btn)] text-sm text-ink placeholder:text-ink-tertiary transition-colors duration-150
            focus:outline-none focus:border-ink focus:ring-0
            ${error ? "border-pale-red-text" : "border-border hover:border-ink/30"}
            ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-pale-red-text">{error}</p>}
        {helperText && !error && <p className="text-xs text-ink-tertiary">{helperText}</p>}
      </div>
    )
  }
)
Input.displayName = "Input"
