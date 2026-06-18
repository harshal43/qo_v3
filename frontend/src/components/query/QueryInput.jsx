import React, { useState, useRef, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Upload, FileSpreadsheet, Type, Database, X, AlertCircle } from 'lucide-react'
import { SqlEditor } from './SqlEditor'
import { Card } from '../common/Card'
import { Button } from '../common/Button'
import { Badge } from '../common/Badge'
import { uploadExcelFile, setCustomQueryText, setCustomCredits } from '../../store/slices/querySlice'
import { toggleConnectModal } from '../../store/slices/uiSlice'

const MODES = [
  { id: 'catalog', label: 'Catalog', icon: Database },
  { id: 'custom', label: 'Custom SQL', icon: Type },
  { id: 'excel', label: 'Upload', icon: FileSpreadsheet },
]

export function QueryInput() {
  const dispatch = useDispatch()
  const [mode, setMode] = useState('catalog')
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef(null)

  const queryDetail = useSelector((s) => s.query.queryDetail)
  const customQueryText = useSelector((s) => s.query.customQueryText)
  const customCredits = useSelector((s) => s.query.customCredits)
  const uploadedFilename = useSelector((s) => s.query.uploadedFilename)
  const sfConnected = useSelector((s) => s.snowflake.connected)
  const sfAccount = useSelector((s) => s.snowflake.account)
  const uploadLoading = useSelector((s) => s.query.loading.queries)

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) dispatch(uploadExcelFile(file))
  }, [dispatch])

  const handleFileSelect = useCallback((e) => {
    const file = e.target.files[0]
    if (file) dispatch(uploadExcelFile(file))
  }, [dispatch])

  const currentQuery = queryDetail?.query_text || customQueryText || ''
  const credits = queryDetail?.credits || parseFloat(customCredits) || 0

  return (
    <div className="flex flex-col h-full">
      {/* Mode tabs */}
      <div className="flex items-center gap-1 mb-3 p-1 rounded-lg" style={{ background: 'var(--sf-surface)' }}>
        {MODES.map((m) => {
          const Icon = m.icon
          const active = mode === m.id
          return (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                active ? '' : 'hover:bg-[var(--sf-surface-hover)]'
              }`}
              style={
                active
                  ? { background: 'var(--sf-surface-raised)', color: 'var(--sf-accent)', boxShadow: 'var(--sf-shadow-soft)' }
                  : { color: 'var(--sf-text-muted)' }
              }
            >
              <Icon size={13} />
              {m.label}
            </button>
          )
        })}
      </div>

      {/* Mode content */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Catalog mode */}
        {mode === 'catalog' && (
          <>
            {queryDetail ? (
              <>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="ghost">{queryDetail.query_id}</Badge>
                    {queryDetail.credits > 0 && (
                      <Badge variant="warning">{queryDetail.credits.toFixed(2)} credits</Badge>
                    )}
                  </div>
                </div>
                <div className="flex-1 min-h-0">
                  <SqlEditor value={queryDetail.query_text} readOnly height="100%" />
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <Database size={32} className="mb-3" style={{ color: 'var(--sf-text-muted)' }} />
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--sf-text-secondary)' }}>
                  Select a query from the catalog
                </p>
                <p className="text-xs" style={{ color: 'var(--sf-text-muted)' }}>
                  Choose a query from the sidebar to analyze
                </p>
              </div>
            )}
          </>
        )}

        {/* Custom SQL mode */}
        {mode === 'custom' && (
          <>
            <div className="flex items-center gap-3 mb-2">
              <input
                type="number"
                placeholder="Credits (optional)"
                value={customCredits}
                onChange={(e) => dispatch(setCustomCredits(e.target.value))}
                className="sf-input w-36 text-xs"
                step="0.01"
              />
            </div>
            <div className="flex-1 min-h-0">
              <SqlEditor
                value={customQueryText}
                onChange={(val) => dispatch(setCustomQueryText(val || ''))}
                height="100%"
              />
            </div>
          </>
        )}

        {/* Upload mode */}
        {mode === 'excel' && (
          <div className="flex-1 flex flex-col items-center justify-center">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileSelect}
              className="hidden"
            />
            <div
              onClick={() => !uploadLoading && fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              className="w-full max-w-md p-8 rounded-xl border-2 border-dashed text-center cursor-pointer transition-all"
              style={{
                borderColor: dragOver ? 'var(--sf-accent)' : uploadedFilename ? 'var(--sf-success)' : 'var(--sf-border-strong)',
                background: dragOver ? 'var(--sf-accent-light)' : 'var(--sf-surface)',
              }}
            >
              {uploadLoading ? (
                <div className="flex items-center justify-center gap-2 text-sm" style={{ color: 'var(--sf-text-muted)' }}>
                  <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Uploading...
                </div>
              ) : uploadedFilename ? (
                <>
                  <FileSpreadsheet size={28} className="mx-auto mb-2" style={{ color: 'var(--sf-success)' }} />
                  <p className="text-sm font-medium" style={{ color: 'var(--sf-text)' }}>{uploadedFilename}</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--sf-text-muted)' }}>Click or drop to replace</p>
                </>
              ) : (
                <>
                  <Upload size={28} className="mx-auto mb-2" style={{ color: 'var(--sf-text-muted)' }} />
                  <p className="text-sm font-medium" style={{ color: 'var(--sf-text-secondary)' }}>
                    {dragOver ? 'Drop to upload' : 'Drag & drop here, or click to browse'}
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'var(--sf-text-muted)' }}>
                    Supports .xlsx, .xls, .csv
                  </p>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
