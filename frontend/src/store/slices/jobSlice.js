import { createSlice } from '@reduxjs/toolkit'

const jobSlice = createSlice({
  name: 'job',
  initialState: {
    activeJobId: null,
    jobType: null,
    status: 'idle',
    agents: [],
    analyzeResult: null,
    optimizeResult: null,
    comparisonResult: null,
    error: null,
    eventSource: null,
    isConnected: false,
  },
  reducers: {
    startJob: (state, action) => {
      const { jobId, jobType } = action.payload
      state.activeJobId = jobId
      state.jobType = jobType
      state.status = 'running'
      state.agents = []
      state.analyzeResult = null
      state.optimizeResult = null
      state.comparisonResult = null
      state.error = null
      state.isConnected = true
    },
    addAgent: (state, action) => {
      state.agents.push({
        ...action.payload,
        startTime: Date.now(),
      })
    },
    updateAgent: (state, action) => {
      const { agent, updates } = action.payload
      const idx = state.agents.findLastIndex((a) => a.agent === agent)
      if (idx !== -1) {
        state.agents[idx] = { ...state.agents[idx], ...updates }
      }
    },
    completeAgent: (state, action) => {
      const { agent, updates } = action.payload
      const idx = state.agents.findLastIndex((a) => a.agent === agent)
      if (idx !== -1) {
        state.agents[idx] = {
          ...state.agents[idx],
          ...updates,
          status: 'complete',
          endTime: Date.now(),
        }
      }
    },
    setAnalyzeResult: (state, action) => {
      state.analyzeResult = action.payload
    },
    setOptimizeResult: (state, action) => {
      state.optimizeResult = action.payload
    },
    setComparisonResult: (state, action) => {
      state.comparisonResult = action.payload
    },
    setJobError: (state, action) => {
      state.status = 'error'
      state.error = action.payload
      state.isConnected = false
    },
    completeJob: (state) => {
      state.status = 'complete'
      state.isConnected = false
    },
    setEventSource: (state, action) => {
      state.eventSource = action.payload
    },
    disconnectJob: (state) => {
      if (state.eventSource) {
        state.eventSource.close()
      }
      state.eventSource = null
      state.isConnected = false
      state.status = state.status === 'running' ? 'idle' : state.status
    },
    resetJob: (state) => {
      if (state.eventSource) {
        state.eventSource.close()
      }
      state.activeJobId = null
      state.jobType = null
      state.status = 'idle'
      state.agents = []
      state.analyzeResult = null
      state.optimizeResult = null
      state.comparisonResult = null
      state.error = null
      state.eventSource = null
      state.isConnected = false
    },
  },
})

export const {
  startJob,
  addAgent,
  updateAgent,
  completeAgent,
  setAnalyzeResult,
  setOptimizeResult,
  setComparisonResult,
  setJobError,
  completeJob,
  setEventSource,
  disconnectJob,
  resetJob,
} = jobSlice.actions
export default jobSlice.reducer
