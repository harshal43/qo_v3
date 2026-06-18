import React from 'react'

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  className = '',
  onClick,
  type = 'button',
  icon: Icon,
}) {
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm',
  }

  const variantClass = `sf-btn-${variant}`

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`sf-btn ${variantClass} ${sizeClasses[size]} ${className}`}
    >
      {loading && (
        <span className="inline-block w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {!loading && Icon && <Icon size={14} />}
      {children}
    </button>
  )
}
