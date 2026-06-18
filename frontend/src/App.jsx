import React from 'react'
import { useSelector } from 'react-redux'
import { Header } from './components/layout/Header'
import { Sidebar } from './components/layout/Sidebar'

export default function App() {
  const sidebarOpen = useSelector((s) => s.ui.sidebarOpen)

  return (
    <div className="flex flex-col h-screen" style={{ background: 'var(--sf-bg)' }}>
      <Header />
      <div className="flex flex-1 overflow-hidden">
        {sidebarOpen && <Sidebar />}
        <main className="flex-1 overflow-auto p-6" style={{ color: 'var(--sf-text)' }}>
          <div className="flex items-center justify-center h-full">
            <p style={{ color: 'var(--sf-text-muted)' }}>Select a query from the sidebar to get started.</p>
          </div>
        </main>
      </div>
    </div>
  )
}
