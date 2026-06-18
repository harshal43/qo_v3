import React from 'react'
import { useSelector } from 'react-redux'
import { Sparkles, Copy, Check } from 'lucide-react'
import { Card } from '../common/Card'
import { CopyButton } from '../common/CopyButton'
import { EmptyState } from '../common/EmptyState'
import { SqlEditor } from '../query/SqlEditor'

export function OptimizedQueryPanel() {
  const optimizeResult = useSelector((s) => s.job.optimizeResult || s.query.optimizeResult)
  const jobStatus = useSelector((s) => s.job.status)
  const isRunning = jobStatus === 'running' && useSelector((s) => s.job.jobType)?.includes('optimize')

  const optimizedQuery = optimizeResult?.optimizer_result?.optimized_query || ''
  const explanation = optimizeResult?.optimizer_result?.explanation || ''
  const savings = optimizeResult?.cost_comparison || {}

  if (isRunning) {
    return (
      <Card title="Optimized Query" icon={Sparkles}>
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-2">
            <span className="w-5 h-5 border-2 border-[var(--sf-accent)] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs" style={{ color: 'var(--sf-text-muted)' }}>Optimizing query...</p>
          </div>
        </div>
      </Card>
    )
  }

  if (!optimizeResult || !optimizedQuery) {
    return (
      <Card title="Optimized Query" icon={Sparkles}>
        <EmptyState
          icon={Sparkles}
          title="No optimized query yet"
          subtitle="Select suggestions and click Optimize"
        />
      </Card>
    )
  }

  return (
    <Card title="Optimized Query" icon={Sparkles} badge={`${savings.savings_percentage || 0}% savings`}>
      <div className="space-y-4">
        {/* SQL */}
        <div className="relative">
          <div className="absolute top-2 right-2 z-10">
            <CopyButton text={optimizedQuery} />
          </div>
          <SqlEditor value={optimizedQuery} readOnly height="240px" />
        </div>

        {/* Explanation */}
        {explanation && (
          <div className="p-3 rounded-lg border-l-2" style={{ background: 'var(--sf-surface)', borderColor: 'var(--sf-success)' }}>
            <p className="text-2xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--sf-success)' }}>
              Explanation
            </p>
            <div className="text-xs leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--sf-text-secondary)' }}>
              {explanation}
            </div>
          </div>
        )}

        {/* Change summary */}
        {optimizeResult?.optimizer_result?.change_summary && (
          <div className="p-3 rounded-lg" style={{ background: 'var(--sf-accent-light)' }}>
            <p className="text-2xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--sf-accent)' }}>
              Change Summary
            </p>
            <div className="text-xs leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--sf-text-secondary)' }}>
              {optimizeResult.optimizer_result.change_summary}
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}
