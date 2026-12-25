const { Server } = require('socket.io');
const ACTIONS = require('../src/Actions');
const MAX_CODE = 128 * 1024;
const MAX_CLIENTS = 24;
const ROOM_PATTERN = /^[a-zA-Z0-9_-]{3,128}$/;
const validCode = code => typeof code === 'string' && Buffer.byteLength(code, 'utf8') <= MAX_CODE;

function attachRealtime(server, options = {}) {
  const io = new Server(server, { transports: ['websocket'], maxHttpBufferSize: MAX_CODE + 4096, ...options });
  const rooms = new Map();
  const clientsFor = key => [...(io.sockets.adapter.rooms.get(key) || [])].map(socketId => ({
    socketId, username: io.sockets.sockets.get(socketId)?.data.username || 'Participant',
  }));

  function leave(socket) {
    const key = socket.data.roomKey;
    if (!key) return;
    socket.leave(key);
    socket.to(key).emit(ACTIONS.DISCONNECTED, { socketId: socket.id, username: socket.data.username });
    delete socket.data.roomKey;
    const room = rooms.get(key);
    if (room && !io.sockets.adapter.rooms.get(key)?.size) {
      // Retain the last document temporarily for short connection interruptions.
      room.expiry = setTimeout(() => {
        if (!io.sockets.adapter.rooms.get(key)?.size) rooms.delete(key);
      }, 5 * 60 * 1000);
      room.expiry.unref?.();
    }
  }

  io.on('connection', socket => {
    socket.on(ACTIONS.JOIN, (data, ack) => {
      const reply = typeof ack === 'function' ? ack : () => {};
      const roomId = data?.roomId;
      const username = typeof data?.username === 'string' ? data.username.trim().slice(0, 60) : '';
      if (!ROOM_PATTERN.test(roomId || '') || !username) return reply({ ok:false, error:'Enter a valid room ID and name.' });
      const key = 'codex:'+roomId;
      if (socket.data.roomKey === key) return reply({ ok:true });
      if ((io.sockets.adapter.rooms.get(key)?.size ?? 0) >= MAX_CLIENTS) return reply({ ok:false, error:'Room is full.' });
      if (!rooms.has(key) && rooms.size >= 500) return reply({ ok:false, error:'Server is busy. Please retry.' });
      if (socket.data.roomKey) leave(socket);
      let room = rooms.get(key);
      if (!room) {
        room = { code: validCode(data?.resumeCode) ? data.resumeCode : '', expiry:null };
        rooms.set(key,room);
      }
      if (room.expiry) { clearTimeout(room.expiry); room.expiry = null; }
      socket.data.roomKey = key;
      socket.data.username = username;
      socket.join(key);
      // Server is the source of truth for the document within this instance.
      socket.emit(ACTIONS.CODE_CHANGE, { code:room.code });
      io.to(key).emit(ACTIONS.JOINED, { clients:clientsFor(key), username, socketId:socket.id });
      reply({ ok:true });
    });
    socket.on(ACTIONS.CODE_CHANGE, data => {
      const key = socket.data.roomKey;
      if (!key || !rooms.has(key) || !validCode(data?.code)) return;
      rooms.get(key).code = data.code;
      socket.to(key).emit(ACTIONS.CODE_CHANGE, {code:data.code});
    });
    socket.on(ACTIONS.LEAVE, () => leave(socket));
    socket.on('disconnecting', () => leave(socket));
  });
  return io;
}
module.exports = { attachRealtime };
