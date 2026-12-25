import http from 'node:http';
import realtime from '../lib/realtime.cjs';

// Vercel's Node function runtime accepts the exported HTTP server and
// routes WebSocket upgrades to it. Socket.IO uses WebSocket transport only.
const server = http.createServer((_req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control':'no-store' });
  res.end(JSON.stringify({ status:'ok', service:'CodeXShare realtime' }));
});
realtime.attachRealtime(server, { path: '/api/socket-io', addTrailingSlash: false });
export default server;
