const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;

/** One call to the privacy endpoints; the server's own message is thrown when it refuses. */
export async function privacyApi<T>(token: string | null, path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(typeof data?.detail === 'string' ? data.detail : `The server refused (${response.status}).`);
  }
  return response.json();
}
