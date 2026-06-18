import { configureStore } from '@reduxjs/toolkit'
import themeReducer from './slices/themeSlice'
import jobReducer from './slices/jobSlice'
import queryReducer from './slices/querySlice'
import snowflakeReducer from './slices/snowflakeSlice'
import uiReducer from './slices/uiSlice'

export const store = configureStore({
  reducer: {
    theme: themeReducer,
    job: jobReducer,
    query: queryReducer,
    snowflake: snowflakeReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['job/setEventSource'],
        ignoredPaths: ['job.eventSource'],
      },
    }),
})
