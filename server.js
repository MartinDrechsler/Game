const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 8080;

let tunnelUrl = null;

function startTunnel() {
  console.log('🔄 Starting public tunnel via Serveo SSH...');
  const tunnel = spawn('ssh', [
    '-o', 'StrictHostKeyChecking=no',
    '-o', 'ServerAliveInterval=30',
    '-o', 'ServerAliveCountMax=3',
    '-R', '80:localhost:8080',
    'serveo.net'
  ]);

  tunnel.stdout.on('data', (data) => {
    const output = data.toString();
    console.log(`[Serveo stdout] ${output.trim()}`);
    const match = output.match(/Forwarding HTTP traffic from (https:\/\/[^\s]+)/);
    if (match) {
      tunnelUrl = match[1];
      console.log(`\n==================================================`);
      console.log(`🌐 PUBLIC HTTPS TUNNEL ACTIVE!`);
      console.log(`📱 iPhone URL: ${tunnelUrl}`);
      console.log(`==================================================\n`);
    }
  });

  tunnel.stderr.on('data', (data) => {
    const output = data.toString();
    console.log(`[Serveo stderr] ${output.trim()}`);
    const match = output.match(/Forwarding HTTP traffic from (https:\/\/[^\s]+)/);
    if (match) {
      tunnelUrl = match[1];
      console.log(`\n==================================================`);
      console.log(`🌐 PUBLIC HTTPS TUNNEL ACTIVE!`);
      console.log(`📱 iPhone URL: ${tunnelUrl}`);
      console.log(`==================================================\n`);
    }
  });

  tunnel.on('close', (code) => {
    console.log(`Serveo tunnel process exited with code ${code}. Restarting tunnel in 5s...`);
    tunnelUrl = null;
    setTimeout(startTunnel, 5000);
  });
}

// Initialize the tunnel
startTunnel();

// Content type mapping for static files
const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.json': 'application/json'
};

// Auto-detect the host machine's local IPv4 network address
function getLocalIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name]) {
      // Filter for IPv4 and non-internal (loopback) addresses
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

const server = http.createServer((req, res) => {
  const clientIp = req.socket.remoteAddress;
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} - Client: ${clientIp}`);

  // Expose API endpoint for the web game to query server IP and active tunnel
  if (req.url === '/api/ip') {
    const localIp = getLocalIp();
    res.writeHead(200, { 
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*' 
    });
    res.end(JSON.stringify({ 
      ip: localIp, 
      port: PORT,
      tunnel: tunnelUrl 
    }));
    return;
  }

  // Resolve file paths
  const relativeUrl = req.url === '/' ? 'index.html' : req.url;
  // Use decodeURI to support URLs with special characters or spaces
  let filePath = path.join(__dirname, decodeURIComponent(relativeUrl));

  // Security: Prevent directory traversal attacks
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(`Server Error: ${err.code}`);
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    }
  });
});

// Bind to 0.0.0.0 to listen on all interfaces, enabling local network access (WiFi)
server.listen(PORT, '0.0.0.0', () => {
  const localIp = getLocalIp();
  console.log(`\n==================================================`);
  console.log(`🟢 SPORE FLIGHT - DEV SERVER STARTED!`);
  console.log(`--------------------------------------------------`);
  console.log(`🖥️  Local:   http://localhost:${PORT}`);
  console.log(`📱 Network: http://${localIp}:${PORT}`);
  console.log(`==================================================\n`);
});
