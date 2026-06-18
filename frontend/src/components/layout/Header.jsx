import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Snowflake, Moon, Sun, Settings, PanelLeft, PanelLeftClose } from 'lucide-react'
import { toggleTheme } from '../../store/slices/themeSlice'
import { toggleSidebar, toggleAdmin } from '../../store/slices/uiSlice'
import { setModel } from '../../store/slices/querySlice'
import { Button } from '../common/Button'

export function Header() {
  const dispatch = useDispatch()
  const theme = useSelector((s) => s.theme.mode)
  const sidebarOpen = useSelector((s) => s.ui.sidebarOpen)
  const selectedModel = useSelector((s) => s.query.selectedModel)
  const models = useSelector((s) => s.query.models)

  return (
    <header
      className="sticky top-0 z-50 flex items-center justify-between px-5 h-14 border-b"
      style={{
        background: 'var(--sf-surface-raised)',
        borderColor: 'var(--sf-border)',
        boxShadow: 'var(--sf-shadow-soft)',
      }}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={() => dispatch(toggleSidebar())}
          className="sf-btn sf-btn-ghost p-1.5"
          title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
        >
          {sidebarOpen ? <PanelLeftClose size={16} /> : <PanelLeft size={16} />}
        </button>

        <div className="flex items-center gap-2">
          <div
            className="flex items-center justify-center w-7 h-7 rounded-md"
            style={{ background: 'var(--sf-accent-light)' }}
          >
            <Snowflake size={16} style={{ color: 'var(--sf-accent)' }} />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-tight" style={{ color: 'var(--sf-text)' }}>
              Query Optimizer
            </span>
            <span className="text-2xs font-medium" style={{ color: 'var(--sf-text-muted)' }}>
              Snowflake SQL
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Model selector */}
        <select
          value={selectedModel}
          onChange={(e) => dispatch(setModel(e.target.value))}
          className="sf-input text-xs py-1.5 px-2.5 w-40"
        >
          {models.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>

        <div className="w-px h-5 mx-1" style={{ background: 'var(--sf-border)' }} />

        <Button
          variant="ghost"
          size="sm"
          onClick={() => dispatch(toggleTheme())}
          icon={theme === 'dark' ? Sun : Moon}
          className="p-1.5"
        />

        <Button
          variant="ghost"
          size="sm"
          onClick={() => dispatch(toggleAdmin())}
          icon={Settings}
          className="p-1.5"
        />
      </div>
    </header>
  )
}
