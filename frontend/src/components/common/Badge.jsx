import React from 'react'

const variants = {
  default: { bg: 'var(--sf-accent-light)', color: 'var(--sf-accent)' },
  success: { bg: 'var(--sf-success-light)', color: 'var(--sf-success)' },
  warning: { bg: 'var(--sf-warning-light)', color: 'var(--sf-warning)' },
  danger: { bg: 'var(--sf-danger-light)', color: 'var(--sf-danger)' },
  ghost: { bg: 'var(--sf-surface)', color: 'var(--sf-text-muted)' },
}

export function Badge({ children, variant = 'default', className = '' }) {
  const style = variants[variant] || variants.default
  return (
    <span
      className={`sf-badge ${className}`}
      style={{ background: style.bg, color: style.color }}
    >
      {children}
    </span>
  )
}
