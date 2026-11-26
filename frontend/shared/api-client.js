function resolveApiBaseUrl() {
  if (typeof document !== 'undefined') {
    const configured = document.querySelector('meta[name="api-base-url"]')?.content?.trim();
    if (configured) return configured;
  }
  if (typeof window !== 'undefined' && window.location.port === '4173') {
    return `${window.location.protocol}//${window.location.hostname}:3000/api/v1`;
  }
  return '/api/v1';
}

/** Create the shared JSON client used by both framework frontends. */
export function createApiClient({ baseUrl = resolveApiBaseUrl(), fetchImpl = globalThis.fetch } = {}) {
  if (typeof fetchImpl !== 'function') {
    throw new TypeError('A Fetch API implementation is required.');
  }

  const normalizedBase = String(baseUrl).replace(/\/+$/, '');
  let csrfToken;

  function currentCsrfToken() {
    if (csrfToken) return csrfToken;
    if (typeof document === 'undefined') return undefined;
    const item = document.cookie.split(';').map((part) => part.trim()).find((part) => part.startsWith('bf_csrf='));
    return item ? decodeURIComponent(item.slice('bf_csrf='.length)) : undefined;
  }

  async function request(path, options = {}) {
    if (typeof path !== 'string' || path.length === 0 || /^[a-z][a-z\d+.-]*:/i.test(path)) {
      throw new TypeError('API paths must be non-empty relative paths.');
    }

    const relativePath = path.replace(/^\/+/, '');
    const headers = new Headers(options.headers ?? {});
    const method = String(options.method ?? 'GET').toUpperCase();
    const activeCsrfToken = currentCsrfToken();
    if (activeCsrfToken && !['GET', 'HEAD', 'OPTIONS'].includes(method) && !headers.has('X-CSRF-Token')) {
      headers.set('X-CSRF-Token', activeCsrfToken);
    }
    const requestOptions = { credentials: 'include', ...options, method, headers };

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
      const message = payload && typeof payload === 'object'
        ? (typeof payload.message === 'string' ? payload.message : payload.error?.message)
        : undefined;
      throw new ApiError(message ?? `API request failed with status ${response.status}.`, { status: response.status, payload });
    }

    if (payload && typeof payload === 'object' && typeof payload.csrfToken === 'string') {
      csrfToken = payload.csrfToken;
    }
    if (relativePath === 'auth/logout' || relativePath === 'auth/password/reset') {
      csrfToken = undefined;
    }

    return payload;
  }

  return Object.freeze({
    request,
    clearCsrfToken: () => { csrfToken = undefined; },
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
