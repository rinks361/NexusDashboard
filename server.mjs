import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

function getLanAddresses(port) {
  const interfaces = os.networkInterfaces();
  const candidates = [];

  for (const [iface, addrs] of Object.entries(interfaces)) {
    if (!addrs) continue;
    for (const addr of addrs) {
      if (addr.family !== 'IPv4' || addr.internal) continue;
      const ip = addr.address;
      const isLinkLocal = ip.startsWith('169.254.');
      const lowerName = iface.toLowerCase();
      const isVirtual =
        lowerName.includes('virtual') ||
        lowerName.includes('vbox') ||
        lowerName.includes('vmware') ||
        lowerName.includes('hyper-v') ||
        lowerName.includes('vethernet') ||
        lowerName.includes('wsl') ||
        lowerName.includes('docker');

      let score = 0;
      if (isLinkLocal) score += 100;
      if (isVirtual) score += 50;
      if (lowerName.includes('wi-fi') || lowerName.includes('wifi') || lowerName.includes('wlan')) {
        score -= 10;
      }

      candidates.push({
        iface,
        ip,
        url: `http://${ip}:${port}`,
        score,
      });
    }
  }

  candidates.sort((a, b) => a.score - b.score || a.iface.localeCompare(b.iface));
  return candidates.map(({ iface, ip, url }) => ({ iface, ip, url }));
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-cache',
  });
  res.end(body);
}

function createServer(getActivePort) {
  return http.createServer((req, res) => {
    const method = req.method || 'GET';
    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed');
      return;
    }

    let reqPath = '/';
    try {
      const parsed = new URL(req.url || '/', 'http://localhost');
      reqPath = decodeURIComponent(parsed.pathname);
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad Request');
      return;
    }

    if (reqPath === '/api/network-info') {
      const port = getActivePort();
      sendJson(res, 200, {
        port,
        hostname: os.hostname(),
        localUrl: `http://localhost:${port}`,
        lanUrls: getLanAddresses(port),
      });
      return;
    }

    if (reqPath === '/') {
      reqPath = '/index.html';
    }

    const relativePath = reqPath.replace(/^\/+/, '');
    const resolved = path.resolve(PUBLIC_DIR, relativePath);
    const publicPrefix = PUBLIC_DIR.endsWith(path.sep) ? PUBLIC_DIR : PUBLIC_DIR + path.sep;

    if (resolved !== PUBLIC_DIR && !resolved.startsWith(publicPrefix)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    fs.stat(resolved, (statErr, stats) => {
      if (statErr || !stats.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }

      const ext = path.extname(resolved).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      });

      if (method === 'HEAD') {
        res.end();
        return;
      }

      const stream = fs.createReadStream(resolved);
      stream.on('error', () => {
        if (!res.headersSent) {
          res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        }
        res.end('Internal Server Error');
      });
      stream.pipe(res);
    });
  });
}

function printBanner(port) {
  const lanUrls = getLanAddresses(port);
  const localUrl = `http://localhost:${port}`;

  console.log('');
  console.log('+==================================================================+');
  console.log('|                 NEXUS // OS  --  LOCAL OPS SERVER                |');
  console.log('+==================================================================+');
  console.log(`  Local (PC):       ${localUrl}`);
  if (lanUrls.length === 0) {
    console.log('  iPad Pro (LAN):   No external IPv4 LAN interface detected');
  } else {
    lanUrls.forEach((entry, idx) => {
      const label = idx === 0 ? 'iPad Pro (LAN):  ' : '                  ';
      console.log(`  ${label} ${entry.url}  [${entry.iface}]`);
    });
  }
  console.log('');
  console.log('  WINDOWS FIREWALL: Click "Allow" on Private/Domain network if');
  console.log('                    Windows Defender asks for Node.js access.');
  console.log('  IPAD FULLSCREEN:  Open the LAN URL in Safari on your iPad Pro,');
  console.log('                    tap Share -> "Add to Home Screen", then');
  console.log('                    launch NEXUS OS from your Home Screen.');
  console.log('+==================================================================+');
  console.log('  Press Ctrl+C to stop the server.');
  console.log('');
}

const startPort = Number(process.env.PORT) || 8787;
const maxPort = 8795;

function listenWithFallback(port) {
  let activePort = port;
  const server = createServer(() => activePort);

  server.once('error', (err) => {
    if (err && err.code === 'EADDRINUSE' && port < maxPort) {
      console.warn(`[WARN] Port ${port} in use, trying ${port + 1}...`);
      listenWithFallback(port + 1);
      return;
    }
    console.error('[ERROR] Failed to start server:', err);
    process.exit(1);
  });

  server.listen(port, '0.0.0.0', () => {
    const addr = server.address();
    activePort = typeof addr === 'object' && addr ? addr.port : port;
    printBanner(activePort);
  });
}

listenWithFallback(startPort);
