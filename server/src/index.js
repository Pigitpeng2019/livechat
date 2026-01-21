require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const logger = require('./utils/logger');
const { connectRedis, closeRedis } = require('./config/redis');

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

io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);

  socket.on('join_room', async (data) => {
    try {
      const { room_id, user_id, username } = data;
      
      socket.join(`room:${room_id}`);
      
      socket.data.room_id = room_id;
      socket.data.user_id = user_id;
      socket.data.username = username;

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
      const { room_id } = data;
      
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
      const { room_id, user_id, username, avatar, message, message_type } = data;
      
      const messageData = {
        id: Date.now(),
        room_id,
        user_id,
        username,
        avatar,
        message,
        message_type: message_type || 'text',
        timestamp: new Date().toISOString()
      };

      io.to(`room:${room_id}`).emit('receive_message', messageData);

      logger.info(`Message sent in room ${room_id} by ${username}`);
    } catch (error) {
      logger.error('Send message error:', error);
    }
  });

  socket.on('send_gift', async (data) => {
    try {
      const { room_id, sender_id, sender_name, sender_avatar, receiver_id, gift_id, gift_name, gift_icon, count, total_coins } = data;
      
      const giftData = {
        id: Date.now(),
        room_id,
        sender_id,
        sender_name,
        sender_avatar,
        receiver_id,
        gift_id,
        gift_name,
        gift_icon,
        count,
        total_coins,
        timestamp: new Date().toISOString()
      };

      io.to(`room:${room_id}`).emit('receive_gift', giftData);

      logger.info(`Gift sent in room ${room_id} by ${sender_name}`);
    } catch (error) {
      logger.error('Send gift error:', error);
    }
  });

  socket.on('like', async (data) => {
    try {
      const { room_id } = data;
      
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
    await connectRedis();
    
    server.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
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
