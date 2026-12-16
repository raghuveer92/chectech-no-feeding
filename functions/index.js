const http = require('node:http');
const {onRequest} = require('firebase-functions/v2/https');

const UPSTREAM_HOST = '182.72.236.143';
const UPSTREAM_PORT = 8082;

function proxyRequest(req, res) {
  const requestUrl = new URL(req.originalUrl || req.url, 'http://localhost');
  const allowedPath = requestUrl.pathname.startsWith('/api/no-feeding/') ||
    requestUrl.pathname === '/orders/getAllProductionNumbers' ||
    requestUrl.pathname === '/users/login';

  const isLoginRequest = requestUrl.pathname === '/users/login';
  const allowedMethod = isLoginRequest ? 'POST' : 'GET';

  if (req.method !== allowedMethod || !allowedPath) {
    res.status(404).send('Not found');
    return;
  }

  const headers = {
    accept: req.get('accept') || 'application/json',
    ...(req.get('content-type') ? {'content-type': req.get('content-type')} : {}),
  };
  if (req.get('content-length')) headers['content-length'] = req.get('content-length');
  const authToken = req.get('authToken');
  if (authToken) headers.authToken = authToken;

  const upstream = http.request({
    hostname: UPSTREAM_HOST,
    port: UPSTREAM_PORT,
    path: requestUrl.pathname + requestUrl.search,
    method: 'GET',
    headers,
  }, (upstreamResponse) => {
    res.status(upstreamResponse.statusCode || 502);
    res.set('Cache-Control', 'no-store');
    res.set('Content-Type', upstreamResponse.headers['content-type'] || 'application/json');
    upstreamResponse.pipe(res);
  });

  upstream.setTimeout(12000, () => upstream.destroy(new Error('Upstream timed out')));
  upstream.on('error', () => {
    if (!res.headersSent) res.status(502).json({error: true, message: 'Backend unavailable'});
    else res.end();
  });
  if (isLoginRequest) {
    req.pipe(upstream);
  } else {
    upstream.end();
  }
}

exports.apiProxy = onRequest({
  region: 'asia-south1',
  invoker: 'public',
  timeoutSeconds: 30,
  maxInstances: 3,
}, proxyRequest);
