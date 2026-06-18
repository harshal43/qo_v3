import React from 'react'
import { useSelector } from 'react-redux'
import { TrendingDown, Clock, Database, Zap, BarChart3 } from 'lucide-react'
import { Card } from '../common/Card'
import { Badge } from '../common/Badge'

function MetricCard({ icon: Icon, label, value, subtext, variant = 'default' }) {
  const colors = {
    default: { text: 'var(--sf-text)', sub: 'var(--sf-text-muted)' },
    success: { text: 'var(--sf-success)', sub: 'var(--sf-text-muted)' },
    warning: { text: 'var(--sf-warning)', sub: 'var(--sf-text-muted)' },
  }
  const c = colors[variant] || colors.default

  return (
    <div className="p-4 rounded-lg" style={{ background: 'var(--sf-surface)' }}>
      <div className="flex items-center gap-1.5 mb-2">
        <Icon size={12} style={{ color: 'var(--sf-text-muted)' }} />
        <span className="text-2xs font-semibold uppercase tracking-wider" style={{ color: 'var(--sf-text-muted)' }}>
          {label}
        </span>
      </div>
      <p className="text-xl font-bold font-mono" style={{ color: c.text }}>
        {value}
      </p>
      {subtext && (
        <p className="text-2xs mt-0.5" style={{ color: c.sub }}>
          {subtext}
        </p>
      )}
    </div>
  )
}

export function CostMetrics() {
  const optimizeResult = useSelector((s) => s.job.optimizeResult || s.query.optimizeResult)
  const comparisonResult = useSelector((s) => s.job.comparisonResult || s.query.comparisonResult)

  const cc = optimizeResult?.cost_comparison
  const pre = comparisonResult?.pre
  const post = comparisonResult?.post

  if (!cc && !comparisonResult) return null

  return (
    <Card title="Metrics" icon={BarChart3}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Credit comparison */}
        {cc && (
          <>
            <MetricCard
              icon={Database}
              label="Original Credits"
              value={cc.original_credits?.toFixed?.(2) || cc.original_credits}
              subtext="Before optimization"
            />
            <MetricCard
              icon={Database}
              label="Optimized Credits"
              value={cc.estimated_optimized_credits?.toFixed?.(2) || cc.estimated_optimized_credits}
              subtext="After optimization"
              variant="success"
            />
            <MetricCard
              icon={TrendingDown}
              label="Credits Saved"
              value={cc.credits_saved?.toFixed?.(2) || cc.credits_saved}
              subtext={`${cc.savings_percentage}% reduction`}
              variant="success"
            />
            <MetricCard
              icon={Zap}
              label="Est. Savings"
              value={`${cc.savings_percentage}%`}
              subtext={cc.savings_reasoning}
              variant="success"
            />
          </>
        )}

        {/* Live comparison metrics */}
        {comparisonResult && pre && post && (
          <>
            {pre.elapsed_ms !== null && post.elapsed_ms !== null && (
              <MetricCard
                icon={Clock}
                label="Execution Time"
                value={`${pre.elapsed_ms}ms → ${post.elapsed_ms}ms`}
                subtext={`${(((post.elapsed_ms - pre.elapsed_ms) / pre.elapsed_ms) * 100).toFixed(1)}%`}
                variant={post.elapsed_ms < pre.elapsed_ms ? 'success' : 'warning'}
              />
            )}
            {pre.bytes_scanned !== null && post.bytes_scanned !== null && (
              <MetricCard
                icon={Database}
                label="Bytes Scanned"
                value={`${(pre.bytes_scanned / 1e6).toFixed(1)}M → ${(post.bytes_scanned / 1e6).toFixed(1)}M`}
                subtext={`${(((post.bytes_scanned - pre.bytes_scanned) / pre.bytes_scanned) * 100).toFixed(1)}%`}
                variant={post.bytes_scanned < pre.bytes_scanned ? 'success' : 'warning'}
              />
            )}
            {pre.partitions_scanned !== null && post.partitions_scanned !== null && (
              <MetricCard
                icon={BarChart3}
                label="Partitions"
                value={`${pre.partitions_scanned} → ${post.partitions_scanned}`}
                subtext={`${(((post.partitions_scanned - pre.partitions_scanned) / pre.partitions_scanned) * 100).toFixed(1)}%`}
                variant={post.partitions_scanned < pre.partitions_scanned ? 'success' : 'warning'}
              />
            )}
            {pre.credits !== null && post.credits !== null && (
              <MetricCard
                icon={Zap}
                label="Live Credits"
                value={`${pre.credits?.toFixed?.(4)} → ${post.credits?.toFixed?.(4)}`}
                subtext={`${(((post.credits - pre.credits) / pre.credits) * 100).toFixed(1)}%`}
                variant={post.credits < pre.credits ? 'success' : 'warning'}
              />
            )}
          </>
        )}
      </div>
    </Card>
  )
}
