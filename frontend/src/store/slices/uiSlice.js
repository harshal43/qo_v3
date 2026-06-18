import { createSlice } from '@reduxjs/toolkit'

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: true,
    showAdmin: false,
    showConnectModal: false,
    showBatchPanel: false,
    activeTab: 'editor',
    toast: null,
    selectedSuggestions: new Set(),
    resolvedFlags: {},
    showComparison: false,
  },
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload
    },
    toggleAdmin: (state) => {
      state.showAdmin = !state.showAdmin
    },
    setShowAdmin: (state, action) => {
      state.showAdmin = action.payload
    },
    toggleConnectModal: (state) => {
      state.showConnectModal = !state.showConnectModal
    },
    setShowConnectModal: (state, action) => {
      state.showConnectModal = action.payload
    },
    toggleBatchPanel: (state) => {
      state.showBatchPanel = !state.showBatchPanel
    },
    setActiveTab: (state, action) => {
      state.activeTab = action.payload
    },
    setToast: (state, action) => {
      state.toast = action.payload
    },
    clearToast: (state) => {
      state.toast = null
    },
    toggleSuggestion: (state, action) => {
      const num = action.payload
      if (state.selectedSuggestions.has(num)) {
        state.selectedSuggestions.delete(num)
      } else {
        state.selectedSuggestions.add(num)
      }
    },
    selectAllSuggestions: (state, action) => {
      state.selectedSuggestions = new Set(action.payload)
    },
    clearSuggestions: (state) => {
      state.selectedSuggestions.clear()
    },
    setResolvedFlag: (state, action) => {
      const { id, value } = action.payload
      state.resolvedFlags[id] = value
    },
    clearResolvedFlags: (state) => {
      state.resolvedFlags = {}
    },
    setShowComparison: (state, action) => {
      state.showComparison = action.payload
    },
  },
})

export const {
  toggleSidebar,
  setSidebarOpen,
  toggleAdmin,
  setShowAdmin,
  toggleConnectModal,
  setShowConnectModal,
  toggleBatchPanel,
  setActiveTab,
  setToast,
  clearToast,
  toggleSuggestion,
  selectAllSuggestions,
  clearSuggestions,
  setResolvedFlag,
  clearResolvedFlags,
  setShowComparison,
} = uiSlice.actions
export default uiSlice.reducer
