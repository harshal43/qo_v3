import React from 'react'
import { useSelector } from 'react-redux'
import { Activity, X } from 'lucide-react'
import { AgentStep } from './AgentStep'
import { Button } from '../common/Button'
import { disconnectJob } from '../../store/slices/jobSlice'
import { useDispatch } from 'react-redux'

export function AgentTimeline() {
  const dispatch = useDispatch()
  const { agents, status, error, isConnected, jobType } = useSelector((s) => s.job)

  if (agents.length === 0 && status === 'idle') return null

  const isRunning = status === 'running'

  return (
    <div className="sf-card overflow-hidden">
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b"
        style={{ borderColor: 'var(--sf-border)', background: 'var(--sf-surface)' }}
      >
        <div className="flex items-center gap-2">
          <Activity size={13} style={{ color: 'var(--sf-accent)' }} />
          <span className="sf-label">Agent Timeline</span>
          {isRunning && (
            <span className="flex items-center gap-1.5 text-2xs" style={{ color: 'var(--sf-accent)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--sf-accent)] animate-pulse" />
              Live
            </span>
          )}
        </div>
        {isConnected && (
          <Button variant="ghost" size="sm" className="p-1" onClick={() => dispatch(disconnectJob())}>
            <X size={12} />
          </Button>
        )}
      </div>

      <div className="px-3 py-2 max-h-80 overflow-y-auto">
        {agents.map((agent, idx) => (
          <AgentStep key={`${agent.agent}-${idx}`} {...agent} />
        ))}

        {status === 'error' && error && (
          <div className="ml-9 mt-2 p-2.5 rounded-md text-xs" style={{ background: 'var(--sf-danger-light)', color: 'var(--sf-danger)' }}>
            {error}
          </div>
        )}

        {status === 'complete' && (
          <div className="ml-9 mt-2 flex items-center gap-2 text-2xs" style={{ color: 'var(--sf-success)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--sf-success)]" />
            All agents completed successfully
          </div>
        )}
      </div>
    </div>
  )
}
