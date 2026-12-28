const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.vcf': 'text/vcard; charset=UTF-8',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml; charset=UTF-8',
  '.txt': 'text/plain; charset=UTF-8'
};

const server = http.createServer((req, res) => {
  // Manejar URL limpia y decodificar caracteres especiales de forma segura
  let reqPath = '/';
  try {
    reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch (e) {
    reqPath = '/';
  }
  if (reqPath === '/api/oficios') {
    https.get('https://oficios-ahome-api.gmramgarcia.workers.dev', {
      headers: { 'Origin': 'https://oficiosahome.online' }
    }, (apiRes) => {
      let body = '';
      apiRes.on('data', chunk => { body += chunk; });
      apiRes.on('end', () => {
        res.writeHead(apiRes.statusCode || 200, {
          'Content-Type': 'application/json; charset=UTF-8',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'no-cache'
        });
        res.end(body);
      });
    }).on('error', (err) => {
      res.writeHead(502, { 'Content-Type': 'application/json; charset=UTF-8' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    });
    return;
  }

  if (reqPath === '/' || reqPath === '') {
    reqPath = '/index.html';
  }

  // Prevenir vulnerabilidad de Path Traversal
  const safeSuffix = path.normalize(reqPath).replace(/^(\.\.(\/|\\|$))+/, '');
  const filePath = path.resolve(PUBLIC_DIR, '.' + path.sep + safeSuffix);
  const resolvedRoot = path.resolve(PUBLIC_DIR);
  if (filePath !== resolvedRoot && !filePath.startsWith(resolvedRoot + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=UTF-8' });
    res.end('403 Acceso denegado');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT' || err.code === 'EISDIR') {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end('<h1>404 No encontrado</h1><p>El archivo solicitado no existe en Oficios Ahome.</p>');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=UTF-8' });
        res.end(`Error de servidor: ${err.code}`);
      }
    } else {
      const isStaticAsset = ['.png', '.jpg', '.jpeg', '.svg', '.ico', '.webp'].includes(ext);
      const cacheControl = isStaticAsset
        ? 'public, max-age=86400, stale-while-revalidate=604800'
        : 'no-cache';

      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': cacheControl,
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(content);
    }
  });
});

server.listen(PORT, () => {
  console.log(`[Oficios Ahome] Servidor activo en http://localhost:${PORT}`);
});
