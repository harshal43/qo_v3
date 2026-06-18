const VITE_BASE = import.meta.env.VITE_API_BASE;
const ROOT = VITE_BASE ? VITE_BASE.replace(/\/$/, '') : 'http://localhost:8000';
const STREAM_BASE = ROOT + '/api/stream';

/**
 * Create an SSE connection for streaming agent progress.
 * @param {string} endpoint - 'analyze' | 'optimize' | 'analyze-custom' | 'optimize-custom' | 'execute-comparison'
 * @param {object} payload - Request body
 * @param {object} callbacks - { onOpen, onEvent, onError, onClose }
 * @returns {EventSource}
 */
export function createSSEStream(endpoint, payload, callbacks = {}) {
  const url = `${STREAM_BASE}/${endpoint}`;

  // For POST with SSE, we need fetch + ReadableStream since EventSource only supports GET
  const controller = new AbortController();

  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'text/event-stream',
    },
    body: JSON.stringify(payload),
    signal: controller.signal,
  }).then(async (response) => {
    if (!response.ok) {
      const text = await response.text();
      callbacks.onError?.(new Error(`HTTP ${response.status}: ${text}`));
      return;
    }

    callbacks.onOpen?.();

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        let currentEvent = null;
        let currentData = null;

        for (const line of lines) {
          if (line.startsWith('event: ')) {
            currentEvent = line.slice(7).trim();
          } else if (line.startsWith('data: ')) {
            currentData = line.slice(6).trim();
          } else if (line === '' && currentEvent && currentData) {
            try {
              const parsed = JSON.parse(currentData);
              callbacks.onEvent?.(currentEvent, parsed);
            } catch (e) {
              callbacks.onEvent?.(currentEvent, { raw: currentData });
            }
            currentEvent = null;
            currentData = null;
          }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        callbacks.onError?.(err);
      }
    } finally {
      callbacks.onClose?.();
    }
  }).catch((err) => {
    if (err.name !== 'AbortError') {
      callbacks.onError?.(err);
    }
  });

  return {
    close: () => controller.abort(),
  };
}
