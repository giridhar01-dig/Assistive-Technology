// Local preview proxy: route browser API requests through the same origin.
// Not a production reverse proxy. The preview stack uses demo credentials.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- CommonJS preview entry point
const http = require('node:http');

const server = http.createServer((req, res) => {
  const prefixedApi = req.url === '/preview-api' || req.url.startsWith('/preview-api/');
  const api = prefixedApi || req.url === '/api/v1' || req.url.startsWith('/api/v1/');
  const headers = { ...req.headers };
  if (api) {
    // The API's local CORS allowlist accepts this development origin.
    // Never expose this local-only proxy as a production security boundary.
    if (headers.origin) headers.origin = 'http://localhost:3000';
    delete headers['x-forwarded-for'];
    delete headers['x-forwarded-host'];
    delete headers['x-forwarded-proto'];
  }
  const apiPort = Number(process.env.PREVIEW_API_PORT || 4001);
  const frontendPort = Number(process.env.PREVIEW_FRONTEND_PORT || 3001);
  headers.host = `localhost:${api ? apiPort : frontendPort}`;
  const upstream = http.request({
    hostname: '127.0.0.1',
    port: api ? apiPort : frontendPort,
    method: req.method,
    path: prefixedApi ? req.url.slice('/preview-api'.length) || '/' : req.url,
    headers,
  }, (response) => {
    res.writeHead(response.statusCode || 502, response.headers);
    response.pipe(res);
  });
  upstream.on('error', () => {
    if (!res.headersSent) res.writeHead(502, { 'content-type': 'text/plain' });
    res.end('Preview service unavailable');
  });
  req.pipe(upstream);
});
const port = Number(process.env.PREVIEW_PORT || 3000);
server.listen(port, '0.0.0.0', () => console.log(`App preview listening on port ${port}`));
