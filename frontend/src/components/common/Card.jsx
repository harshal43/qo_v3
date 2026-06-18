import React from 'react'

export function Card({ children, className = '', title, badge, icon: Icon, noPadding = false }) {
  return (
    <div className={`sf-card ${className}`}>
      {(title || Icon) && (
        <div className="flex items-center justify-between px-5 py-3.5 border-b" style={{ borderColor: 'var(--sf-border)' }}>
          <div className="flex items-center gap-2">
            {Icon && <Icon size={14} style={{ color: 'var(--sf-accent)' }} />}
            <span className="sf-label">{title}</span>
            {badge && (
              <span className="sf-badge" style={{ background: 'var(--sf-accent-light)', color: 'var(--sf-accent)' }}>
                {badge}
              </span>
            )}
          </div>
        </div>
      )}
      <div className={noPadding ? '' : 'p-5'}>{children}</div>
    </div>
  )
}
