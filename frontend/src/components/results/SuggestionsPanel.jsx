import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Lightbulb, CheckSquare, Square, AlertTriangle } from 'lucide-react'
import { Card } from '../common/Card'
import { EmptyState } from '../common/EmptyState'
import { toggleSuggestion, selectAllSuggestions, clearSuggestions } from '../../store/slices/uiSlice'

export function SuggestionsPanel() {
  const dispatch = useDispatch()
  const analyzeResult = useSelector((s) => s.job.analyzeResult || s.query.analyzeResult)
  const selected = useSelector((s) => s.ui.selectedSuggestions)
  const jobStatus = useSelector((s) => s.job.status)
  const isRunning = jobStatus === 'running' && useSelector((s) => s.job.jobType)?.includes('analyze')

  const suggestions = analyzeResult?.parsed_suggestions || []
  const humanFlags = analyzeResult?.human_flags || []

  const allSelected = suggestions.length > 0 && suggestions.every((s) => selected.has(s.number))

  if (isRunning) {
    return (
      <Card title="Suggestions" icon={Lightbulb}>
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-2">
            <span className="w-5 h-5 border-2 border-[var(--sf-accent)] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs" style={{ color: 'var(--sf-text-muted)' }}>Analyzing query...</p>
          </div>
        </div>
      </Card>
    )
  }

  if (!analyzeResult || suggestions.length === 0) {
    return (
      <Card title="Suggestions" icon={Lightbulb}>
        <EmptyState
          icon={Lightbulb}
          title="No suggestions yet"
          subtitle="Click Analyze to get optimization suggestions"
        />
      </Card>
    )
  }

  return (
    <Card
      title="Suggestions"
      icon={Lightbulb}
      badge={`${selected.size}/${suggestions.length}`}
    >
      <div className="space-y-1 max-h-[420px] overflow-y-auto pr-1">
        {/* Select all */}
        <button
          onClick={() => allSelected ? dispatch(clearSuggestions()) : dispatch(selectAllSuggestions(suggestions.map((s) => s.number)))}
          className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs font-medium mb-2 transition-colors hover:bg-[var(--sf-surface-hover)]"
          style={{ color: 'var(--sf-accent)' }}
        >
          {allSelected ? <CheckSquare size={14} /> : <Square size={14} />}
          {allSelected ? 'Deselect all' : 'Select all'}
        </button>

        {suggestions.map((s) => {
          const checked = selected.has(s.number)
          return (
            <label
              key={s.number}
              className={`flex items-start gap-2.5 p-3 rounded-lg cursor-pointer transition-all border ${
                checked ? '' : 'border-transparent hover:bg-[var(--sf-surface-hover)]'
              }`}
              style={
                checked
                  ? { background: 'var(--sf-accent-light)', borderColor: 'var(--sf-accent)' }
                  : {}
              }
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => dispatch(toggleSuggestion(s.number))}
                className="mt-0.5 w-4 h-4 rounded border-2 cursor-pointer flex-shrink-0"
                style={{
                  accentColor: 'var(--sf-accent)',
                  borderColor: checked ? 'var(--sf-accent)' : 'var(--sf-border-strong)',
                }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold leading-snug" style={{ color: 'var(--sf-text)' }}>
                  {s.number}. {s.title}
                </p>
                {s.body && (
                  <p className="text-2xs mt-1 leading-relaxed" style={{ color: 'var(--sf-text-secondary)' }}>
                    {s.body}
                  </p>
                )}
              </div>
            </label>
          )
        })}
      </div>

      {/* Human flags */}
      {humanFlags.length > 0 && (
        <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--sf-border)' }}>
          <div className="flex items-center gap-1.5 mb-3">
            <AlertTriangle size={12} style={{ color: 'var(--sf-warning)' }} />
            <span className="sf-label" style={{ color: 'var(--sf-warning)' }}>Human Input Required</span>
          </div>
          <div className="space-y-3">
            {humanFlags.map((flag) => (
              <div key={flag.id} className="p-3 rounded-lg" style={{ background: 'var(--sf-warning-light)' }}>
                <p className="text-xs font-medium mb-1" style={{ color: 'var(--sf-text)' }}>
                  {flag.title}
                </p>
                <p className="text-2xs mb-2" style={{ color: 'var(--sf-text-secondary)' }}>
                  {flag.description}
                </p>
                <input
                  type="text"
                  placeholder={flag.placeholder}
                  className="sf-input text-xs"
                  onChange={(e) => dispatch(require('../../store/slices/uiSlice').setResolvedFlag({ id: flag.id, value: e.target.value }))}
                />
                {flag.sql_snippet && (
                  <code className="block mt-2 p-1.5 rounded text-2xs font-mono" style={{ background: 'var(--sf-surface)', color: 'var(--sf-text-muted)' }}>
                    {flag.sql_snippet}
                  </code>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}
