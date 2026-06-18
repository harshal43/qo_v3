import React from 'react'

export function EmptyState({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      {Icon && (
        <div className="mb-3 p-3 rounded-xl" style={{ background: 'var(--sf-surface)' }}>
          <Icon size={24} style={{ color: 'var(--sf-text-muted)' }} />
        </div>
      )}
      <p className="text-sm font-medium mb-1" style={{ color: 'var(--sf-text-secondary)' }}>
        {title}
      </p>
      {subtitle && (
        <p className="text-xs mb-4" style={{ color: 'var(--sf-text-muted)' }}>
          {subtitle}
        </p>
      )}
      {action}
    </div>
  )
}
