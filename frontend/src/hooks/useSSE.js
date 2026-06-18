import { useCallback } from 'react'
import { useDispatch } from 'react-redux'
import { createSSEStream } from '../services/sse'
import {
  startJob,
  addAgent,
  completeAgent,
  setAnalyzeResult,
  setOptimizeResult,
  setComparisonResult,
  setJobError,
  completeJob,
  setEventSource,
} from '../store/slices/jobSlice'
import { setToast } from '../store/slices/uiSlice'

export function useSSE() {
  const dispatch = useDispatch();

  const startStream = useCallback((endpoint, payload, jobType) => {
    dispatch(startJob({ jobId: Date.now().toString(), jobType }));

    const stream = createSSEStream(endpoint, payload, {
      onOpen: () => {
        dispatch(setToast({ message: 'Connected to stream', type: 'info' }));
      },
      onEvent: (event, data) => {
        switch (event) {
          case 'agent_start':
            dispatch(addAgent({
              agent: data.agent,
              label: data.label,
              status: 'running',
              timestamp: data.timestamp,
            }));
            break;

          case 'agent_complete':
            dispatch(completeAgent({
              agent: data.agent,
              updates: {
                label: data.label,
                ...data,
              },
            }));
            break;

          case 'job_complete':
            if (jobType === 'analyze' || jobType === 'analyze_custom') {
              dispatch(setAnalyzeResult(data));
            } else if (jobType === 'optimize' || jobType === 'optimize_custom') {
              dispatch(setOptimizeResult(data));
            } else if (jobType === 'comparison') {
              dispatch(setComparisonResult(data));
            }
            dispatch(completeJob());
            dispatch(setToast({ message: 'Job complete', type: 'success' }));
            break;

          case 'job_error':
            dispatch(setJobError(data.error || 'Unknown error'));
            dispatch(setToast({ message: data.error || 'Job failed', type: 'error' }));
            break;

          case 'heartbeat':
            // Keep-alive, ignore
            break;

          default:
            console.log('SSE event:', event, data);
        }
      },
      onError: (err) => {
        dispatch(setJobError(err.message));
        dispatch(setToast({ message: err.message, type: 'error' }));
      },
      onClose: () => {
        dispatch(setEventSource(null));
      },
    });

    dispatch(setEventSource(stream));
    return stream;
  }, [dispatch]);

  return { startStream };
}
