"use client"

import { forwardRef } from "react"

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  helperText?: string
  error?: string
  options: { value: string; label: string }[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, helperText, error, options, placeholder, id, className = "", ...props }, ref) => {
    const selectId = id || `select-${label.toLowerCase().replace(/\s+/g, "-")}`
    return (
      <div className="space-y-1.5">
        <label htmlFor={selectId} className="block text-xs font-medium text-ink-secondary tracking-wide uppercase">
          {label}
        </label>
        <select
          ref={ref}
          id={selectId}
          className={`w-full px-3 py-2 bg-white border rounded-[var(--radius-btn)] text-sm text-ink transition-colors duration-150
            focus:outline-none focus:border-ink focus:ring-0
            ${error ? "border-pale-red-text" : "border-border hover:border-ink/30"}
            ${className}`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="text-xs text-pale-red-text">{error}</p>}
        {helperText && !error && <p className="text-xs text-ink-tertiary">{helperText}</p>}
      </div>
    )
  }
)
Select.displayName = "Select"
