"use client"

import { forwardRef } from "react"

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  helperText?: string
  error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, helperText, error, id, className = "", ...props }, ref) => {
    const textareaId = id || `textarea-${label?.toLowerCase().replace(/\s+/g, "-") || Math.random().toString(36).slice(2)}`
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={textareaId} className="block text-xs font-medium text-ink-secondary tracking-wide uppercase">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={`w-full px-3 py-2 bg-white border rounded-[var(--radius-btn)] text-sm text-ink placeholder:text-ink-tertiary transition-colors duration-150 resize-none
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
Textarea.displayName = "Textarea"
