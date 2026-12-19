export async function api(path, options = {}) {
  const response = await fetch('/api' + path, {
    ...options,
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers }
  });
  if (response.status === 204) return null;
  let payload;
  try { payload = await response.json(); } catch { throw new Error('Unexpected server response. Is the API running?'); }
  if (!response.ok) {
    const error = new Error(payload.error?.message || 'Request failed.');
    error.fields = payload.error?.fields || {};
    error.status = response.status;
    throw error;
  }
  return payload.data ?? payload;
}
