const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const onlineUsers = new Map();
const groupRooms = new Map();
const port = process.env.PORT || 3000;

app.use(express.static(__dirname));

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

function normalizeHandle(value) {
  return String(value || '')
    .trim()
    .replace(/^@/, '')
    .toLowerCase();
}

function targetSocket(handle) {
  return onlineUsers.get(normalizeHandle(handle));
}

io.on('connection', socket => {
  socket.on('register', value => {
    const handle = normalizeHandle(value);
    if (!handle) return;

    socket.data.handle = handle;
    onlineUsers.set(handle, socket.id);
  });

  socket.on('group:join', ({ room }) => {
    if (!room || typeof room !== 'string') return;
    const handle = socket.data.handle;
    if (!handle) return;

    socket.join(room);
    const members = groupRooms.get(room) || new Set();
    members.add(handle);
    groupRooms.set(room, members);
    socket.emit('group:participants', {
      participants: [...members]
    });
  });

  socket.on('group:offer', ({ room, to, offer }) => {
    const recipient = targetSocket(to);
    if (recipient) {
      io.to(recipient).emit('group:offer', {
        room,
        from: socket.data.handle,
        offer
      });
    }
  });

  socket.on('group:answer', ({ room, to, answer }) => {
    const recipient = targetSocket(to);
    if (recipient) {
      io.to(recipient).emit('group:answer', {
        room,
        from: socket.data.handle,
        answer
      });
    }
  });

  socket.on('group:ice', ({ room, to, candidate }) => {
    const recipient = targetSocket(to);
    if (recipient) {
      io.to(recipient).emit('group:ice', {
        room,
        from: socket.data.handle,
        candidate
      });
    }
  });

  socket.on('group:end', ({ room }) => {
    if (!room) return;
    socket.leave(room);
    const members = groupRooms.get(room);
    if (members) {
      members.delete(socket.data.handle);
      if (!members.size) groupRooms.delete(room);
    }
  });

  socket.on('call:offer', ({ to, offer }) => {
    const recipient = targetSocket(to);
    if (!recipient) {
      socket.emit('call:unavailable');
      return;
    }

    io.to(recipient).emit('call:incoming', {
      from: socket.data.handle,
      offer
    });
  });

  socket.on('call:answer', ({ to, answer }) => {
    const recipient = targetSocket(to);
    if (recipient) {
      io.to(recipient).emit('call:answer', { answer });
    }
  });

  socket.on('call:ice', ({ to, candidate }) => {
    const recipient = targetSocket(to);
    if (recipient) {
      io.to(recipient).emit('call:ice', { candidate });
    }
  });

  socket.on('call:end', ({ to }) => {
    const recipient = targetSocket(to);
    if (recipient) {
      io.to(recipient).emit('call:end');
    }
  });

  socket.on('disconnect', () => {
    if (socket.data.handle &&
        onlineUsers.get(socket.data.handle) === socket.id) {
      onlineUsers.delete(socket.data.handle);
    }

    for (const [room, members] of groupRooms.entries()) {
      members.delete(socket.data.handle);
      if (!members.size) groupRooms.delete(room);
    }
  });
});

server.listen(port, () => {
  console.log(`Vintage Titans running at http://localhost:${port}`);
});
