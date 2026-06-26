const http = require('http');
const fs = require('fs');

const PORT = process.env.PORT || 8080;
const LOG_DIR = '/home/LogFiles/Application';
const LOG_PATH = `${LOG_DIR}/app.log`;

// Ensure directory exists
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

function log(level, message, extra = {}) {
  const entry = JSON.stringify({
    level,
    message,
    service: process.env.DD_SERVICE || 'sideCarLogs',
    timestamp: new Date().toISOString(),
    ...extra
  }) + '\n';

  // Write ONLY to file, not stdout
  fs.appendFileSync(LOG_PATH, entry);
}

const server = http.createServer((req, res) => {
  log('info', 'Incoming request', { method: req.method, url: req.url });

  if (req.url === '/error') {
    log('error', 'Simulated error endpoint hit', { url: req.url });
    res.writeHead(500);
    res.end('error');
    return;
  }

  if (req.url === '/warn') {
    log('warn', 'Simulated warning', { url: req.url });
    res.writeHead(200);
    res.end('warned');
    return;
  }

  log('info', 'Request handled successfully', { url: req.url });
  res.writeHead(200);
  res.end('ok');
});

server.listen(PORT, () => {
  log('info', 'Server started', { port: PORT });
});

// Every 15s — heartbeat
setInterval(() => {
  log('info', 'Heartbeat', { uptime_seconds: Math.floor(process.uptime()) });
}, 15000);

// Every 30s — memory usage
setInterval(() => {
  const mem = process.memoryUsage();
  log('info', 'Memory usage', {
    heap_used_mb: (mem.heapUsed / 1024 / 1024).toFixed(2),
    heap_total_mb: (mem.heapTotal / 1024 / 1024).toFixed(2),
  });
}, 30000);

// Every 45s — simulated warning
setInterval(() => {
  log('warn', 'Simulated periodic warning', {
    reason: 'latency spike detected',
    actual_ms: Math.floor(Math.random() * 300) + 100
  });
}, 45000);

// Every 60s — simulated error
setInterval(() => {
  log('error', 'Simulated periodic error', {
    reason: 'downstream service timeout',
    retry_attempt: Math.floor(Math.random() * 3) + 1
  });
}, 60000);