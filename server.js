const express = require('express');
const http = require('http');
const path = require('path');
const { attachRealtime } = require('./lib/realtime.cjs');

const app = express();
const server = http.createServer(app);
attachRealtime(server);
app.get('/api/health', (_req,res) => res.json({ status:'ok', service:'CodeXShare realtime' }));
app.use(express.static(path.join(__dirname,'build')));
app.get('*', (_req,res) => res.sendFile(path.join(__dirname,'build','index.html')));
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log('Listening on port '+PORT));
