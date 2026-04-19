require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const logger = require('./utils/logger');
const { connectRedis, closeRedis } = require('./config/redis');
const { verifyToken } = require('./utils/jwt');

const routes = require('./routes');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST']
  }
});

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: '请求过于频繁，请稍后再试'
});

app.use('/api/', limiter);

// Protect uploads: require a valid JWT either via Authorization header or ?token= query
const authForStatic = (req, res, next) => {
  try {
    let token = null;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.substring(7);
    } else if (req.query && req.query.token) {
      token = req.query.token;
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).send('Unauthorized');
    }

    req.user = decoded;
    next();
  } catch (err) {
    logger.error('authForStatic error:', err);
    return res.status(401).send('Unauthorized');
  }
};

app.use('/uploads', authForStatic, express.static('uploads'));

app.use('/api', routes);

app.get('/', (req, res) => {
  res.json({
    code: 200,
    message: 'LiveChat Server is running',
    data: {
      version: '1.0.0',
      timestamp: new Date().toISOString()
    }
  });
});

// Socket.IO authentication using JWT token passed in handshake (auth.token) or query
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) return next(new Error('Authentication error: token required'));

    const decoded = verifyToken(token);
    if (!decoded) return next(new Error('Authentication error: invalid token'));

    socket.data.user = decoded;
    socket.data.user_id = decoded.id || decoded.user_id || decoded.sub;
    socket.data.username = decoded.username || decoded.name || decoded.sub;
    next();
  } catch (err) {
    logger.error('Socket auth error:', err);
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);

  socket.on('join_room', async (data) => {
    try {
      const { room_id } = data || {};
      if (!room_id) return;

      // Use authenticated identity from socket.data, do not trust client-sent user fields
      const user_id = socket.data.user_id;
      const username = socket.data.username;

      socket.join(`room:${room_id}`);

      socket.data.room_id = room_id;

      socket.to(`room:${room_id}`).emit('user_join', {
        user_id,
        username,
        timestamp: new Date().toISOString()
      });

      logger.info(`User ${username} joined room ${room_id}`);
    } catch (error) {
      logger.error('Join room error:', error);
    }
  });

  socket.on('leave_room', async (data) => {
    try {
      const room_id = (data && data.room_id) || socket.data.room_id;
      if (!room_id) return;

      socket.leave(`room:${room_id}`);

      socket.to(`room:${room_id}`).emit('user_leave', {
        user_id: socket.data.user_id,
        username: socket.data.username,
        timestamp: new Date().toISOString()
      });

      logger.info(`User ${socket.data.username} left room ${room_id}`);
    } catch (error) {
      logger.error('Leave room error:', error);
    }
  });

  socket.on('send_message', async (data) => {
    try {
      const room_id = (data && data.room_id) || socket.data.room_id;
      const message = data && data.message;
      const message_type = data && data.message_type;

      if (!room_id || typeof message !== 'string' || message.trim().length === 0) return;
      if (message.length > 2000) return; // basic length protection

      const messageData = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        room_id,
        user_id: socket.data.user_id,
        username: socket.data.username,
        avatar: socket.data.user && socket.data.user.avatar,
        message: message.trim(),
        message_type: message_type || 'text',
        timestamp: new Date().toISOString()
      };

      io.to(`room:${room_id}`).emit('receive_message', messageData);

      logger.info(`Message sent in room ${room_id} by ${socket.data.username}`);
    } catch (error) {
      logger.error('Send message error:', error);
    }
  });

  socket.on('send_gift', async (data) => {
    try {
      const room_id = (data && data.room_id) || socket.data.room_id;
      const { receiver_id, gift_id, gift_name, gift_icon } = data || {};
      let { count, total_coins } = data || {};

      if (!room_id || !gift_id) return;
      count = parseInt(count, 10) || 1;
      total_coins = parseFloat(total_coins) || 0;

      const giftData = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        room_id,
        sender_id: socket.data.user_id,
        sender_name: socket.data.username,
        sender_avatar: socket.data.user && socket.data.user.avatar,
        receiver_id,
        gift_id,
        gift_name,
        gift_icon,
        count,
        total_coins,
        timestamp: new Date().toISOString()
      };

      io.to(`room:${room_id}`).emit('receive_gift', giftData);

      logger.info(`Gift sent in room ${room_id} by ${socket.data.username}`);
    } catch (error) {
      logger.error('Send gift error:', error);
    }
  });

  socket.on('like', async (data) => {
    try {
      const room_id = (data && data.room_id) || socket.data.room_id;
      if (!room_id) return;

      io.to(`room:${room_id}`).emit('like_update', {
        room_id,
        timestamp: new Date().toISOString()
      });

      logger.info(`Like in room ${room_id}`);
    } catch (error) {
      logger.error('Like error:', error);
    }
  });

  socket.on('disconnect', () => {
    if (socket.data.room_id) {
      socket.to(`room:${socket.data.room_id}`).emit('user_leave', {
        user_id: socket.data.user_id,
        username: socket.data.username,
        timestamp: new Date().toISOString()
      });
    }
    
    logger.info(`Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    // try to connect to Redis but do not prevent server from starting in dev
    await connectRedis();
  } catch (error) {
    logger.error('Redis connection failed (continuing without Redis):', error);
  }

  server.listen(PORT, () => {
    logger.info(`Server is running on port ${PORT}`);
  });
};

startServer();

const gracefulShutdown = async (signal) => {
  logger.info(`Received ${signal}, shutting down gracefully...`);
  
  try {
    await closeRedis();
    process.exit(0);
  } catch (error) {
    logger.error('Error during shutdown:', error);
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

module.exports = { app, io };
