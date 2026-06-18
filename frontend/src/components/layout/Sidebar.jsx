import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Database, Upload, FileSpreadsheet, ChevronRight, RefreshCw, AlertCircle } from 'lucide-react'
import { loadQueries, selectQuery } from '../../store/slices/querySlice'
import { toggleConnectModal, toggleBatchPanel, setActiveTab } from '../../store/slices/uiSlice'
import { checkSfStatus } from '../../store/slices/snowflakeSlice'
import { Card } from '../common/Card'
import { Badge } from '../common/Badge'
import { Spinner } from '../common/Spinner'

export function Sidebar() {
  const dispatch = useDispatch()
  const queryIds = useSelector((s) => s.query.queryIds)
  const selectedQueryId = useSelector((s) => s.query.selectedQueryId)
  const uploadedFilename = useSelector((s) => s.query.uploadedFilename)
  const sfConnected = useSelector((s) => s.snowflake.connected)
  const sfAccount = useSelector((s) => s.snowflake.account)
  const loading = useSelector((s) => s.query.loading.queries)
  const errors = useSelector((s) => s.query.errors)

  useEffect(() => {
    dispatch(loadQueries())
    dispatch(checkSfStatus())
  }, [dispatch])

  return (
    <aside
      className="flex flex-col w-64 h-[calc(100vh-3.5rem)] border-r overflow-y-auto"
      style={{
        background: 'var(--sf-surface)',
        borderColor: 'var(--sf-border)',
      }}
    >
      {/* Snowflake Connection */}
      <div className="p-4">
        <button
          onClick={() => dispatch(toggleConnectModal())}
          className="w-full sf-btn sf-btn-secondary text-xs justify-between group"
        >
          <span className="flex items-center gap-2">
            <Database size={13} />
            {sfConnected ? `● ${sfAccount}` : 'Connect to Snowflake'}
          </span>
          <ChevronRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
      </div>

      <div className="sf-divider" />

      {/* Query Catalog */}
      <div className="flex-1 p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="sf-label">Query Catalog</span>
          <button
            onClick={() => dispatch(loadQueries())}
            className="sf-btn sf-btn-ghost p-1"
            title="Refresh"
          >
            <RefreshCw size={12} />
          </button>
        </div>

        {loading && (
          <div className="flex items-center gap-2 py-4 text-xs" style={{ color: 'var(--sf-text-muted)' }}>
            <Spinner size={12} /> Loading queries...
          </div>
        )}

        {errors.queries && (
          <div className="flex items-start gap-2 p-2.5 rounded-md text-xs" style={{ background: 'var(--sf-danger-light)', color: 'var(--sf-danger)' }}>
            <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
            {errors.queries}
          </div>
        )}

        {!loading && queryIds.length === 0 && !errors.queries && (
          <div className="text-center py-6">
            <FileSpreadsheet size={20} className="mx-auto mb-2" style={{ color: 'var(--sf-text-muted)' }} />
            <p className="text-xs" style={{ color: 'var(--sf-text-muted)' }}>
              No queries loaded
            </p>
          </div>
        )}

        <div className="space-y-0.5">
          {queryIds.map((qid) => (
            <button
              key={qid}
              onClick={() => {
                dispatch(selectQuery(qid))
                dispatch(setActiveTab('editor'))
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-xs font-medium transition-all ${
                selectedQueryId === qid
                  ? ''
                  : 'hover:bg-[var(--sf-surface-hover)]'
              }`}
              style={
                selectedQueryId === qid
                  ? { background: 'var(--sf-accent-light)', color: 'var(--sf-accent)' }
                  : { color: 'var(--sf-text-secondary)' }
              }
            >
              <ChevronRight
                size={12}
                className={`transition-transform ${selectedQueryId === qid ? 'rotate-90' : ''}`}
              />
              {qid}
            </button>
          ))}
        </div>

        {uploadedFilename && (
          <div className="mt-4 pt-3 border-t" style={{ borderColor: 'var(--sf-border)' }}>
            <Badge variant="success" className="text-2xs">
              <Upload size={10} /> {uploadedFilename}
            </Badge>
          </div>
        )}
      </div>

      <div className="sf-divider" />

      {/* Batch operations */}
      <div className="p-4">
        <button
          onClick={() => dispatch(toggleBatchPanel())}
          className="w-full sf-btn sf-btn-secondary text-xs"
        >
          Batch Operations
        </button>
      </div>
    </aside>
  )
}
