// app.js
const http = require('http');

const PORT = process.env.PORT || 8080;

function log(level, message, extra = {}) {
  console.log(JSON.stringify({
    level,
    message,
    service: process.env.DD_SERVICE || 'sideCar',
    timestamp: new Date().toISOString(),
    ...extra
  }));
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

// Generate periodic logs so you don't need to hit endpoints
setInterval(() => {
  log('info', 'Heartbeat log', { uptime: process.uptime() });
}, 15000);