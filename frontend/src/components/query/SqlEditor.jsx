import React, { useRef, useEffect } from 'react'
import Editor from '@monaco-editor/react'

export function SqlEditor({ value, onChange, readOnly = false, height = '100%' }) {
  const editorRef = useRef(null)

  const handleMount = (editor, monaco) => {
    editorRef.current = editor

    // Custom theme for light/dark
    monaco.editor.defineTheme('sf-light', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'keyword.sql', foreground: '2496ED', fontStyle: 'bold' },
        { token: 'identifier.sql', foreground: '0F172A' },
        { token: 'string.sql', foreground: '10B981' },
        { token: 'number.sql', foreground: 'F59E0B' },
        { token: 'comment.sql', foreground: '94A3B8', fontStyle: 'italic' },
      ],
      colors: {
        'editor.background': '#FFFFFF',
        'editor.lineHighlightBackground': '#F7F9FA',
        'editorLineNumber.foreground': '#94A3B8',
        'editor.selectionBackground': 'rgba(36,150,237,0.15)',
        'editor.inactiveSelectionBackground': 'rgba(36,150,237,0.08)',
      },
    })

    monaco.editor.defineTheme('sf-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'keyword.sql', foreground: '38BDF8', fontStyle: 'bold' },
        { token: 'identifier.sql', foreground: 'F1F5F9' },
        { token: 'string.sql', foreground: '34D399' },
        { token: 'number.sql', foreground: 'FBBF24' },
        { token: 'comment.sql', foreground: '64748B', fontStyle: 'italic' },
      ],
      colors: {
        'editor.background': '#0F172A',
        'editor.lineHighlightBackground': '#1E293B',
        'editorLineNumber.foreground': '#64748B',
        'editor.selectionBackground': 'rgba(56,189,248,0.15)',
        'editor.inactiveSelectionBackground': 'rgba(56,189,248,0.08)',
      },
    })

    // Determine current theme
    const isDark = document.documentElement.classList.contains('dark')
    monaco.editor.setTheme(isDark ? 'sf-dark' : 'sf-light')

    // Listen for theme changes
    const observer = new MutationObserver(() => {
      const dark = document.documentElement.classList.contains('dark')
      monaco.editor.setTheme(dark ? 'sf-dark' : 'sf-light')
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    // Keyboard shortcut
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      // Trigger analyze - parent should handle this via onKeyCommand
    })
  }

  return (
    <div className="rounded-lg overflow-hidden border" style={{ borderColor: 'var(--sf-border)' }}>
      <Editor
        height={height}
        defaultLanguage="sql"
        value={value}
        onChange={onChange}
        theme="sf-light"
        onMount={handleMount}
        options={{
          readOnly,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          fontSize: 13,
          lineNumbers: 'on',
          wordWrap: 'on',
          automaticLayout: true,
          scrollbar: { verticalScrollbarSize: 6, horizontalScrollbarSize: 6 },
          padding: { top: 12, bottom: 12 },
          folding: true,
          renderLineHighlight: 'line',
          matchBrackets: 'always',
          bracketPairColorization: { enabled: true },
        }}
        loading={
          <div className="flex items-center justify-center h-40 text-xs" style={{ color: 'var(--sf-text-muted)' }}>
            Loading editor...
          </div>
        }
      />
    </div>
  )
}
