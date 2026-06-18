import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import {
  connectSnowflake as apiConnect,
  checkSnowflakeStatus as apiStatus,
  disconnectSnowflake as apiDisconnect,
  fetchSnowflakeQueries as apiFetchQueries,
} from '../../services/api'

export const connectSf = createAsyncThunk('snowflake/connect', apiConnect)
export const checkSfStatus = createAsyncThunk('snowflake/status', apiStatus)
export const disconnectSf = createAsyncThunk('snowflake/disconnect', apiDisconnect)
export const fetchSfQueries = createAsyncThunk('snowflake/queries', apiFetchQueries)

const snowflakeSlice = createSlice({
  name: 'snowflake',
  initialState: {
    connected: false,
    account: null,
    queries: [],
    selectedCategory: 'all',
    loading: false,
    error: null,
  },
  reducers: {
    setSfCategory: (state, action) => {
      state.selectedCategory = action.payload
    },
    clearSfError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(connectSf.pending, (state) => { state.loading = true; state.error = null })
      .addCase(connectSf.fulfilled, (state, action) => {
        state.connected = true
        state.account = action.payload.account
        state.loading = false
      })
      .addCase(connectSf.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      .addCase(checkSfStatus.fulfilled, (state, action) => {
        state.connected = action.payload.connected
        state.account = action.payload.account
      })
      .addCase(disconnectSf.fulfilled, (state) => {
        state.connected = false
        state.account = null
        state.queries = []
      })
      .addCase(fetchSfQueries.fulfilled, (state, action) => {
        state.queries = action.payload.rows || []
      })
  },
})

export const { setSfCategory, clearSfError } = snowflakeSlice.actions
export default snowflakeSlice.reducer
