import React, { useState } from 'react'
import { Check, Loader2, AlertTriangle, ChevronDown, ChevronUp, Database, Brain, Sparkles, Zap } from 'lucide-react'

const agentIcons = {
  snowflake_context: Database,
  advisor: Brain,
  optimizer: Sparkles,
  query_runner: Zap,
}

const agentLabels = {
  snowflake_context: 'Schema Context',
  advisor: 'Optimization Advisor',
  optimizer: 'Query Optimizer',
  query_runner: 'Execution Runner',
}

export function AgentStep({ agent, label, status, startTime, endTime, details, error }) {
  const [expanded, setExpanded] = useState(false)
  const Icon = agentIcons[agent] || Brain
  const displayLabel = label || agentLabels[agent] || agent

  const duration = startTime && endTime
    ? `${((endTime - startTime) / 1000).toFixed(1)}s`
    : startTime
    ? `${((Date.now() - startTime) / 1000).toFixed(1)}s`
    : null

  return (
    <div className="group">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-start gap-3 py-2.5 px-1 rounded-md transition-colors hover:bg-[var(--sf-surface-hover)]"
      >
        {/* Status indicator */}
        <div className="flex flex-col items-center mt-0.5">
          <div
            className={`flex items-center justify-center w-6 h-6 rounded-full border-2 transition-all ${
              status === 'complete'
                ? 'border-[var(--sf-success)] bg-[var(--sf-success-light)]'
                : status === 'error'
                ? 'border-[var(--sf-danger)] bg-[var(--sf-danger-light)]'
                : status === 'running'
                ? 'border-[var(--sf-accent)] bg-[var(--sf-accent-light)]'
                : 'border-[var(--sf-border-strong)]'
            }`}
          >
            {status === 'complete' && <Check size={12} style={{ color: 'var(--sf-success)' }} />}
            {status === 'error' && <AlertTriangle size={12} style={{ color: 'var(--sf-danger)' }} />}
            {status === 'running' && (
              <Loader2 size={12} className="animate-spin" style={{ color: 'var(--sf-accent)' }} />
            )}
          </div>
          {/* Connector line */}
          <div className="w-px flex-1 min-h-[16px] mt-1" style={{ background: 'var(--sf-border)' }} />
        </div>

        {/* Content */}
        <div className="flex-1 text-left min-w-0">
          <div className="flex items-center gap-2">
            <Icon size={13} style={{ color: 'var(--sf-text-muted)' }} />
            <span className="text-xs font-semibold" style={{ color: 'var(--sf-text)' }}>
              {displayLabel}
            </span>
            {duration && (
              <span className="text-2xs ml-auto" style={{ color: 'var(--sf-text-muted)' }}>
                {duration}
              </span>
            )}
          </div>

          {status === 'running' && details?.label && (
            <p className="text-2xs mt-0.5 truncate" style={{ color: 'var(--sf-accent)' }}>
              {details.label}
            </p>
          )}

          {status === 'complete' && details?.label && (
            <p className="text-2xs mt-0.5 truncate" style={{ color: 'var(--sf-text-muted)' }}>
              {details.label}
            </p>
          )}
        </div>

        {details && Object.keys(details).length > 1 && (
          <div className="mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {expanded ? <ChevronUp size={12} style={{ color: 'var(--sf-text-muted)' }} /> : <ChevronDown size={12} style={{ color: 'var(--sf-text-muted)' }} />}
          </div>
        )}
      </button>

      {/* Expanded details */}
      {expanded && details && (
        <div className="ml-9 mb-2 p-3 rounded-md text-2xs space-y-1.5" style={{ background: 'var(--sf-surface)' }}>
          {details.tables_fetched && details.tables_fetched.length > 0 && (
            <div>
              <span style={{ color: 'var(--sf-text-muted)' }}>Tables: </span>
              <span style={{ color: 'var(--sf-text-secondary)' }}>{details.tables_fetched.join(', ')}</span>
            </div>
          )}
          {details.suggestions_count !== undefined && (
            <div>
              <span style={{ color: 'var(--sf-text-muted)' }}>Suggestions: </span>
              <span style={{ color: 'var(--sf-text-secondary)' }}>{details.suggestions_count}</span>
            </div>
          )}
          {details.savings_percentage !== undefined && (
            <div>
              <span style={{ color: 'var(--sf-text-muted)' }}>Est. savings: </span>
              <span style={{ color: 'var(--sf-success)' }}>{details.savings_percentage}%</span>
            </div>
          )}
          {details.prompt_tokens !== undefined && (
            <div>
              <span style={{ color: 'var(--sf-text-muted)' }}>Tokens: </span>
              <span style={{ color: 'var(--sf-text-secondary)' }}>
                {details.prompt_tokens} prompt + {details.completion_tokens} completion
              </span>
            </div>
          )}
          {details.cost_usd !== undefined && (
            <div>
              <span style={{ color: 'var(--sf-text-muted)' }}>Cost: </span>
              <span style={{ color: 'var(--sf-text-secondary)' }}>${details.cost_usd?.toFixed?.(4) || details.cost_usd}</span>
            </div>
          )}
          {details.errors && details.errors.length > 0 && (
            <div className="p-2 rounded" style={{ background: 'var(--sf-danger-light)', color: 'var(--sf-danger)' }}>
              {details.errors.join('; ')}
            </div>
          )}
          {error && (
            <div className="p-2 rounded" style={{ background: 'var(--sf-danger-light)', color: 'var(--sf-danger)' }}>
              {error}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
