import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import {
  fetchQueryIds as apiFetchQueryIds,
  fetchQueryDetail as apiFetchQueryDetail,
  fetchModels as apiFetchModels,
  uploadExcel as apiUploadExcel,
  analyzeQuery as apiAnalyzeQuery,
  optimizeQuery as apiOptimizeQuery,
  analyzeCustomQuery as apiAnalyzeCustom,
  optimizeCustomQuery as apiOptimizeCustom,
  executeComparison as apiExecuteComparison,
  batchAnalyzeQueries as apiBatchAnalyze,
  batchOptimizeQueries as apiBatchOptimize,
  qualifyStrategy as apiQualifyStrategy,
} from '../../services/api'

export const loadQueries = createAsyncThunk('query/loadQueries', apiFetchQueryIds)
export const loadQueryDetail = createAsyncThunk('query/loadQueryDetail', apiFetchQueryDetail)
export const loadModels = createAsyncThunk('query/loadModels', apiFetchModels)
export const uploadExcelFile = createAsyncThunk('query/uploadExcel', apiUploadExcel)
export const runAnalyze = createAsyncThunk('query/analyze', apiAnalyzeQuery)
export const runOptimize = createAsyncThunk('query/optimize', apiOptimizeQuery)
export const runAnalyzeCustom = createAsyncThunk('query/analyzeCustom', apiAnalyzeCustom)
export const runOptimizeCustom = createAsyncThunk('query/optimizeCustom', apiOptimizeCustom)
export const runComparison = createAsyncThunk('query/comparison', apiExecuteComparison)
export const runBatchAnalyze = createAsyncThunk('query/batchAnalyze', apiBatchAnalyze)
export const runBatchOptimize = createAsyncThunk('query/batchOptimize', apiBatchOptimize)
export const runQualify = createAsyncThunk('query/qualify', apiQualifyStrategy)

const querySlice = createSlice({
  name: 'query',
  initialState: {
    queryIds: [],
    selectedQueryId: null,
    queryDetail: null,
    models: [],
    selectedModel: 'gpt-4o',
    strategy: '',
    customQueryText: '',
    customCredits: '',
    uploadedFilename: null,
    batchItems: [],
    analyzeResult: null,
    optimizeResult: null,
    comparisonResult: null,
    loading: {
      queries: false,
      detail: false,
      analyze: false,
      optimize: false,
      comparison: false,
      batch: false,
    },
    errors: {},
  },
  reducers: {
    selectQuery: (state, action) => {
      state.selectedQueryId = action.payload
      state.queryDetail = null
      state.analyzeResult = null
      state.optimizeResult = null
      state.comparisonResult = null
    },
    setModel: (state, action) => {
      state.selectedModel = action.payload
    },
    setStrategy: (state, action) => {
      state.strategy = action.payload
    },
    setCustomQueryText: (state, action) => {
      state.customQueryText = action.payload
    },
    setCustomCredits: (state, action) => {
      state.customCredits = action.payload
    },
    clearResults: (state) => {
      state.analyzeResult = null
      state.optimizeResult = null
      state.comparisonResult = null
    },
    setBatchItems: (state, action) => {
      state.batchItems = action.payload
    },
    clearUploadedFile: (state) => {
      state.uploadedFilename = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadQueries.pending, (state) => { state.loading.queries = true })
      .addCase(loadQueries.fulfilled, (state, action) => {
        state.queryIds = action.payload
        state.loading.queries = false
      })
      .addCase(loadQueries.rejected, (state, action) => {
        state.loading.queries = false
        state.errors.queries = action.error.message
      })
      .addCase(loadQueryDetail.pending, (state) => { state.loading.detail = true })
      .addCase(loadQueryDetail.fulfilled, (state, action) => {
        state.queryDetail = action.payload
        state.loading.detail = false
      })
      .addCase(loadModels.fulfilled, (state, action) => {
        state.models = action.payload
        if (action.payload.length > 0 && !state.selectedModel) {
          state.selectedModel = action.payload[0]
        }
      })
      .addCase(uploadExcelFile.fulfilled, (state, action) => {
        state.uploadedFilename = action.payload.filename
        state.queryIds = action.payload.query_ids || []
      })
      .addCase(runAnalyze.pending, (state) => { state.loading.analyze = true })
      .addCase(runAnalyze.fulfilled, (state, action) => {
        state.analyzeResult = action.payload
        state.loading.analyze = false
      })
      .addCase(runAnalyze.rejected, (state, action) => {
        state.loading.analyze = false
        state.errors.analyze = action.error.message
      })
      .addCase(runOptimize.pending, (state) => { state.loading.optimize = true })
      .addCase(runOptimize.fulfilled, (state, action) => {
        state.optimizeResult = action.payload
        state.loading.optimize = false
      })
      .addCase(runOptimize.rejected, (state, action) => {
        state.loading.optimize = false
        state.errors.optimize = action.error.message
      })
      .addCase(runAnalyzeCustom.pending, (state) => { state.loading.analyze = true })
      .addCase(runAnalyzeCustom.fulfilled, (state, action) => {
        state.analyzeResult = action.payload
        state.loading.analyze = false
      })
      .addCase(runOptimizeCustom.pending, (state) => { state.loading.optimize = true })
      .addCase(runOptimizeCustom.fulfilled, (state, action) => {
        state.optimizeResult = action.payload
        state.loading.optimize = false
      })
      .addCase(runComparison.pending, (state) => { state.loading.comparison = true })
      .addCase(runComparison.fulfilled, (state, action) => {
        state.comparisonResult = action.payload
        state.loading.comparison = false
      })
      .addCase(runComparison.rejected, (state, action) => {
        state.loading.comparison = false
        state.errors.comparison = action.error.message
      })
      .addCase(runBatchAnalyze.pending, (state) => { state.loading.batch = true })
      .addCase(runBatchAnalyze.fulfilled, (state) => { state.loading.batch = false })
      .addCase(runBatchOptimize.pending, (state) => { state.loading.batch = true })
      .addCase(runBatchOptimize.fulfilled, (state) => { state.loading.batch = false })
  },
})

export const {
  selectQuery,
  setModel,
  setStrategy,
  setCustomQueryText,
  setCustomCredits,
  clearResults,
  setBatchItems,
  clearUploadedFile,
} = querySlice.actions
export default querySlice.reducer
