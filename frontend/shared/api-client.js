/** Create a small JSON API client for the future shared /api/v1 service. */
export function createApiClient({ baseUrl = '/api/v1', fetchImpl = globalThis.fetch } = {}) {
  if (typeof fetchImpl !== 'function') {
    throw new TypeError('A Fetch API implementation is required.');
  }

  const normalizedBase = String(baseUrl).replace(/\/+$/, '');

  async function request(path, options = {}) {
    if (typeof path !== 'string' || path.length === 0 || /^[a-z][a-z\d+.-]*:/i.test(path)) {
      throw new TypeError('API paths must be non-empty relative paths.');
    }

    const relativePath = path.replace(/^\/+/, '');
    const headers = new Headers(options.headers ?? {});
    const requestOptions = { ...options, headers };

    if (options.body !== undefined && !(options.body instanceof FormData)) {
      headers.set('Content-Type', headers.get('Content-Type') ?? 'application/json');
      if (typeof options.body !== 'string') {
        requestOptions.body = JSON.stringify(options.body);
      }
    }

    const response = await fetchImpl(`${normalizedBase}/${relativePath}`, requestOptions);
    const contentType = response.headers.get('content-type') ?? '';
    let payload = null;

    if (response.status !== 204) {
      if (contentType.includes('application/json')) {
        payload = await response.json();
      } else {
        const text = await response.text();
        payload = text || null;
      }
    }

    if (!response.ok) {
      const message = payload && typeof payload === 'object' && typeof payload.message === 'string'
        ? payload.message
        : `API request failed with status ${response.status}.`;
      throw new ApiError(message, { status: response.status, payload });
    }

    return payload;
  }

  return Object.freeze({
    request,
    get: (path, options) => request(path, { ...options, method: 'GET' }),
    post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
    put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
    patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
    delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
  });
}

export class ApiError extends Error {
  constructor(message, { status, payload } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}
