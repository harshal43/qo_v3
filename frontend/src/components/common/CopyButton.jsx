import React, { useState, useCallback } from 'react'
import { Copy, Check } from 'lucide-react'

export function CopyButton({ text, className = '' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [text]);

  return (
    <button
      onClick={handleCopy}
      className={`sf-btn sf-btn-ghost text-xs px-2 py-1 ${className}`}
      title="Copy to clipboard"
    >
      {copied ? <Check size={12} style={{ color: 'var(--sf-success)' }} /> : <Copy size={12} />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}
