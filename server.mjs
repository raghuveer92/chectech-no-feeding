import { createServer, request as httpRequest } from 'node:http';
import { createReadStream, stat } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, extname, resolve, sep } from 'node:path';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), 'dist');
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 3000);
const backend = new URL(process.env.UPSTREAM_ORIGIN || 'http://127.0.0.1:8082');

if (backend.protocol !== 'http:' || !Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Set a valid PORT and an HTTP UPSTREAM_ORIGIN');
}

const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

function serveFile(req, res, file) {
  stat(file, (error, info) => {
    if (error || !info.isFile()) {
      res.writeHead(404).end('Not found');
      return;
    }

    res.writeHead(200, {
      'Content-Type': contentTypes[extname(file)] || 'application/octet-stream',
      'Content-Length': info.size,
      'Cache-Control': file === resolve(dist, 'index.html') ? 'no-cache' : 'public, max-age=3600',
    });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    createReadStream(file).pipe(res);
  });
}

function proxyApi(req, res, path) {
  const isLoginRequest = path === '/users/login';
  const allowedMethod = isLoginRequest ? 'POST' : 'GET';

  if (req.method !== allowedMethod) {
    res.writeHead(405, { Allow: allowedMethod }).end('Method not allowed');
    return;
  }

  const headers = {
    accept: req.headers.accept || 'application/json',
    ...(req.headers['content-type'] ? { 'content-type': req.headers['content-type'] } : {}),
    ...(req.headers['content-length'] ? { 'content-length': req.headers['content-length'] } : {}),
  };
  if (req.headers.authtoken) headers.authToken = req.headers.authtoken;

  const upstream = httpRequest(new URL(path, backend), { method: req.method, headers }, (response) => {
    res.writeHead(response.statusCode || 502, {
      'Content-Type': response.headers['content-type'] || 'application/json',
      'Cache-Control': 'no-store',
    });
    response.pipe(res);
  });
  upstream.setTimeout(12000, () => upstream.destroy(new Error('Backend timed out')));
  upstream.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: true, message: 'Backend unavailable' }));
    } else {
      res.end();
    }
  });
  if (isLoginRequest) {
    req.pipe(upstream);
  } else {
    upstream.end();
  }
}

createServer((req, res) => {
  let url;
  try {
    url = new URL(req.url, 'http://localhost');
  } catch {
    res.writeHead(400).end('Bad request');
    return;
  }

  const path = url.pathname;
  if (path.startsWith('/api/no-feeding/') || path === '/orders/getAllProductionNumbers' || path === '/users/login') {
    proxyApi(req, res, path + url.search);
    return;
  }
  if (path.startsWith('/api/') || path.startsWith('/orders/')) {
    res.writeHead(404).end('Not found');
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end('Method not allowed');
    return;
  }

  let relativePath;
  try {
    relativePath = decodeURIComponent(path).replace(/^\/+/, '');
  } catch {
    res.writeHead(400).end('Bad request');
    return;
  }
  const file = resolve(dist, relativePath || 'index.html');
  if (file !== dist && !file.startsWith(dist + sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  serveFile(req, res, extname(file) ? file : resolve(dist, 'index.html'));
}).listen(port, host, () => {
  console.log(`Dashboard listening on http://${host}:${port}`);
});
