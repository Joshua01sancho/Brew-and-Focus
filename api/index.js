import { app } from '../backend/src/app.js';

export default function handler(request, response) {
  const rewrittenUrl = new URL(request.url ?? '/', 'http://localhost');
  const originalApiPath = rewrittenUrl.searchParams.get('__route');

  if (originalApiPath) {
    rewrittenUrl.searchParams.delete('__route');
    request.url = `${originalApiPath}${rewrittenUrl.search}`;
  }

  return app(request, response);
}
