# 视频直播聊天App技术架构设计

## 系统架构图

```
┌─────────────────────────────────────────────────────────────┐
│                         客户端层                               │
├─────────────────────────────────────────────────────────────┤
│  Web端 (Vue3)  │  移动端 (H5)  │  管理后台 (Vue3)              │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                         网关层                                │
├─────────────────────────────────────────────────────────────┤
│  Nginx (负载均衡、反向代理、静态资源服务)                      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                         应用层                                │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  HTTP服务     │  │  WebSocket   │  │  流媒体服务   │      │
│  │  (Express)    │  │  (Socket.io)  │  │  (Kurento)   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                         数据层                                │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   MySQL      │  │    Redis     │  │   文件存储    │      │
│  │  (主数据)    │  │  (缓存/会话)  │  │  (图片/视频)  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

## 技术选型

### 前端技术栈

#### Web端
- **框架**: Vue 3 (Composition API)
- **构建工具**: Vite
- **UI组件库**: Element Plus
- **状态管理**: Pinia
- **路由**: Vue Router 4
- **HTTP客户端**: Axios
- **实时通信**: Socket.io-client
- **视频通信**: WebRTC
- **样式**: SCSS
- **代码规范**: ESLint + Prettier

#### 移动端
- **框架**: Vue 3
- **UI组件库**: Vant
- **其他**: 与Web端保持一致

#### 管理后台
- **框架**: Vue 3
- **UI组件库**: Element Plus
- **其他**: 与Web端保持一致

### 后端技术栈

#### 核心框架
- **运行环境**: Node.js 18+
- **框架**: Express.js
- **HTTP服务**: Express
- **WebSocket服务**: Socket.io
- **流媒体服务**: Kurento Media Server

#### 数据存储
- **关系型数据库**: MySQL 8.0
- **缓存**: Redis 7.0
- **文件存储**: 本地存储 / OSS

#### 认证与安全
- **认证**: JWT (jsonwebtoken)
- **加密**: bcrypt
- **HTTPS**: SSL证书
- **安全中间件**: helmet, cors

#### 工具库
- **验证**: joi
- **日志**: winston
- **日期处理**: moment.js / dayjs
- **文件上传**: multer
- **环境变量**: dotenv

### 基础设施

#### 服务器
- **操作系统**: Ubuntu 22.04 LTS
- **Web服务器**: Nginx
- **进程管理**: PM2
- **容器化**: Docker (可选)

#### 监控与运维
- **日志收集**: ELK Stack (可选)
- **监控**: Prometheus + Grafana (可选)
- **错误追踪**: Sentry (可选)

## 数据库设计

### MySQL数据库

#### 数据库配置
```sql
-- 创建数据库
CREATE DATABASE livechat CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE livechat;
```

#### 表结构

**用户表 (users)**
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
  phone VARCHAR(20) UNIQUE COMMENT '手机号',
  email VARCHAR(100) UNIQUE COMMENT '邮箱',
  password VARCHAR(255) NOT NULL COMMENT '密码(加密)',
  avatar VARCHAR(255) COMMENT '头像URL',
  nickname VARCHAR(50) COMMENT '昵称',
  bio TEXT COMMENT '个人简介',
  gender ENUM('male', 'female', 'other') COMMENT '性别',
  birthday DATE COMMENT '生日',
  followers_count INT DEFAULT 0 COMMENT '粉丝数',
  following_count INT DEFAULT 0 COMMENT '关注数',
  coins INT DEFAULT 0 COMMENT '金币余额',
  level INT DEFAULT 1 COMMENT '用户等级',
  exp INT DEFAULT 0 COMMENT '经验值',
  is_banned BOOLEAN DEFAULT FALSE COMMENT '是否被封禁',
  is_verified BOOLEAN DEFAULT FALSE COMMENT '是否认证',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_username (username),
  INDEX idx_phone (phone),
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

**关注表 (follows)**
```sql
CREATE TABLE follows (
  id INT PRIMARY KEY AUTO_INCREMENT,
  follower_id INT NOT NULL COMMENT '关注者ID',
  following_id INT NOT NULL COMMENT '被关注者ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '关注时间',
  FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_follow (follower_id, following_id),
  INDEX idx_follower (follower_id),
  INDEX idx_following (following_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='关注表';
```

**直播间表 (rooms)**
```sql
CREATE TABLE rooms (
  id INT PRIMARY KEY AUTO_INCREMENT,
  host_id INT NOT NULL COMMENT '主播ID',
  title VARCHAR(100) NOT NULL COMMENT '直播标题',
  cover VARCHAR(255) COMMENT '封面图URL',
  category VARCHAR(50) COMMENT '分类',
  is_private BOOLEAN DEFAULT FALSE COMMENT '是否私密',
  password VARCHAR(50) COMMENT '私密密码',
  viewer_count INT DEFAULT 0 COMMENT '当前观看人数',
  total_views INT DEFAULT 0 COMMENT '总观看人数',
  gift_income INT DEFAULT 0 COMMENT '礼物收益(金币)',
  status ENUM('live', 'offline', 'banned') DEFAULT 'offline' COMMENT '直播状态',
  stream_url VARCHAR(255) COMMENT '流媒体地址',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  started_at TIMESTAMP NULL COMMENT '开始时间',
  ended_at TIMESTAMP NULL COMMENT '结束时间',
  FOREIGN KEY (host_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_host (host_id),
  INDEX idx_status (status),
  INDEX idx_category (category),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='直播间表';
```

**礼物表 (gifts)**
```sql
CREATE TABLE gifts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL COMMENT '礼物名称',
  icon VARCHAR(255) NOT NULL COMMENT '礼物图标URL',
  price INT NOT NULL COMMENT '礼物价格(金币)',
  animation VARCHAR(255) COMMENT '动画效果URL',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  sort_order INT DEFAULT 0 COMMENT '排序',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX idx_active (is_active),
  INDEX idx_sort (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='礼物表';
```

**礼物记录表 (gift_records)**
```sql
CREATE TABLE gift_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  room_id INT NOT NULL COMMENT '直播间ID',
  sender_id INT NOT NULL COMMENT '发送者ID',
  receiver_id INT NOT NULL COMMENT '接收者ID',
  gift_id INT NOT NULL COMMENT '礼物ID',
  count INT DEFAULT 1 COMMENT '数量',
  total_coins INT NOT NULL COMMENT '总金币数',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '发送时间',
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (gift_id) REFERENCES gifts(id),
  INDEX idx_room (room_id),
  INDEX idx_sender (sender_id),
  INDEX idx_receiver (receiver_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='礼物记录表';
```

**聊天消息表 (chat_messages)**
```sql
CREATE TABLE chat_messages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  room_id INT NOT NULL COMMENT '直播间ID',
  user_id INT NOT NULL COMMENT '用户ID',
  message TEXT NOT NULL COMMENT '消息内容',
  message_type ENUM('text', 'emoji', 'image', 'system') DEFAULT 'text' COMMENT '消息类型',
  is_deleted BOOLEAN DEFAULT FALSE COMMENT '是否删除',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '发送时间',
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_room (room_id),
  INDEX idx_user (user_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='聊天消息表';
```

**黑名单表 (blacklist)**
```sql
CREATE TABLE blacklist (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT '用户ID',
  blocked_user_id INT NOT NULL COMMENT '被拉黑用户ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '拉黑时间',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (blocked_user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_block (user_id, blocked_user_id),
  INDEX idx_user (user_id),
  INDEX idx_blocked_user (blocked_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='黑名单表';
```

**点赞记录表 (likes)**
```sql
CREATE TABLE likes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  room_id INT NOT NULL COMMENT '直播间ID',
  user_id INT NOT NULL COMMENT '用户ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '点赞时间',
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_room (room_id),
  INDEX idx_user (user_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='点赞记录表';
```

**分类表 (categories)**
```sql
CREATE TABLE categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  icon VARCHAR(255) COMMENT '分类图标',
  sort_order INT DEFAULT 0 COMMENT '排序',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX idx_active (is_active),
  INDEX idx_sort (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分类表';
```

**敏感词表 (sensitive_words)**
```sql
CREATE TABLE sensitive_words (
  id INT PRIMARY KEY AUTO_INCREMENT,
  word VARCHAR(100) NOT NULL COMMENT '敏感词',
  replacement VARCHAR(100) COMMENT '替换词',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  UNIQUE KEY unique_word (word),
  INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='敏感词表';
```

### Redis数据结构

#### 缓存设计

**用户会话**
```
Key: session:{token}
Value: {userId, username, expireTime}
TTL: 7天
```

**直播间在线用户**
```
Key: room:{roomId}:users
Type: Set
Value: userId
```

**直播间观看人数**
```
Key: room:{roomId}:viewer_count
Value: count
TTL: 1小时
```

**直播间点赞数**
```
Key: room:{roomId}:like_count
Value: count
TTL: 1小时
```

**用户金币**
```
Key: user:{userId}:coins
Value: count
TTL: 1小时
```

**热门直播间**
```
Key: hot_rooms
Type: ZSet
Score: viewer_count
Value: roomId
TTL: 10分钟
```

**直播状态**
```
Key: room:{roomId}:status
Value: {status, viewer_count, started_at}
TTL: 直播期间
```

## API接口设计

### RESTful API规范

#### 通用响应格式
```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

#### 错误响应格式
```json
{
  "code": 400,
  "message": "error message",
  "data": null
}
```

#### 状态码说明
- 200: 成功
- 400: 请求参数错误
- 401: 未授权
- 403: 禁止访问
- 404: 资源不存在
- 500: 服务器错误

### 用户认证接口

#### 注册
```
POST /api/auth/register
Content-Type: application/json

Request:
{
  "username": "string",
  "password": "string",
  "phone": "string",
  "email": "string"
}

Response:
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "userId": 1,
    "username": "string",
    "token": "string"
  }
}
```

#### 登录
```
POST /api/auth/login
Content-Type: application/json

Request:
{
  "username": "string",
  "password": "string"
}

Response:
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "userId": 1,
    "username": "string",
    "token": "string",
    "avatar": "string",
    "coins": 100
  }
}
```

#### 获取用户信息
```
GET /api/user/profile
Authorization: Bearer {token}

Response:
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "username": "string",
    "nickname": "string",
    "avatar": "string",
    "bio": "string",
    "followers_count": 100,
    "following_count": 50,
    "coins": 1000,
    "level": 5,
    "exp": 5000
  }
}
```

### 直播间接口

#### 创建直播间
```
POST /api/room/create
Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "title": "string",
  "cover": "string",
  "category": "string",
  "is_private": false,
  "password": "string"
}

Response:
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "roomId": 1,
    "title": "string",
    "cover": "string",
    "stream_url": "string"
  }
}
```

#### 获取直播间列表
```
GET /api/room/list?page=1&limit=20&category=string

Response:
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [
      {
        "id": 1,
        "title": "string",
        "cover": "string",
        "host": {
          "id": 1,
          "username": "string",
          "avatar": "string"
        },
        "viewer_count": 100,
        "status": "live",
        "category": "string"
      }
    ],
    "total": 100,
    "page": 1,
    "limit": 20
  }
}
```

#### 开始直播
```
POST /api/room/:id/start
Authorization: Bearer {token}

Response:
{
  "code": 200,
  "message": "直播开始",
  "data": {
    "stream_url": "string",
    "room_id": 1
  }
}
```

#### 结束直播
```
POST /api/room/:id/end
Authorization: Bearer {token}

Response:
{
  "code": 200,
  "message": "直播结束",
  "data": {
    "duration": 3600,
    "total_views": 1000,
    "gift_income": 5000
  }
}
```

### 聊天接口

#### 发送消息
```
POST /api/chat/send
Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "room_id": 1,
  "message": "string",
  "message_type": "text"
}

Response:
{
  "code": 200,
  "message": "发送成功",
  "data": {
    "id": 1,
    "message": "string",
    "user": {
      "id": 1,
      "username": "string",
      "avatar": "string"
    },
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

### 礼物接口

#### 获取礼物列表
```
GET /api/gift/list

Response:
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "玫瑰",
      "icon": "string",
      "price": 10,
      "animation": "string"
    }
  ]
}
```

#### 发送礼物
```
POST /api/gift/send
Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "room_id": 1,
  "gift_id": 1,
  "count": 1
}

Response:
{
  "code": 200,
  "message": "发送成功",
  "data": {
    "gift_id": 1,
    "count": 1,
    "total_coins": 10,
    "sender_coins": 990
  }
}
```

## WebSocket事件设计

### 连接事件

#### 客户端连接
```javascript
// 客户端
const socket = io('http://localhost:3000', {
  auth: { token: 'your-jwt-token' }
});

socket.on('connect', () => {
  console.log('Connected to server');
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
});
```

#### 服务端连接
```javascript
// 服务端
io.on('connection', (socket) => {
  const userId = socket.handshake.auth.userId;
  
  socket.on('disconnect', () => {
    // 处理断开连接
  });
});
```

### 直播间事件

#### 加入直播间
```javascript
// 客户端
socket.emit('join_room', { room_id: 1 });

// 服务端
socket.on('join_room', async (data) => {
  const { room_id } = data;
  socket.join(`room:${room_id}`);
  
  // 通知其他用户
  socket.to(`room:${room_id}`).emit('user_join', {
    user_id: userId,
    username: username
  });
});
```

#### 离开直播间
```javascript
// 客户端
socket.emit('leave_room', { room_id: 1 });

// 服务端
socket.on('leave_room', (data) => {
  const { room_id } = data;
  socket.leave(`room:${room_id}`);
  
  // 通知其他用户
  socket.to(`room:${room_id}`).emit('user_leave', {
    user_id: userId,
    username: username
  });
});
```

### 聊天事件

#### 发送消息
```javascript
// 客户端
socket.emit('send_message', {
  room_id: 1,
  message: 'Hello',
  message_type: 'text'
});

// 服务端
socket.on('send_message', async (data) => {
  const { room_id, message, message_type } = data;
  
  // 保存到数据库
  const msg = await saveMessage(room_id, userId, message, message_type);
  
  // 广播给直播间所有用户
  io.to(`room:${room_id}`).emit('receive_message', msg);
});

// 客户端接收
socket.on('receive_message', (message) => {
  console.log('New message:', message);
});
```

### 礼物事件

#### 发送礼物
```javascript
// 客户端
socket.emit('send_gift', {
  room_id: 1,
  gift_id: 1,
  count: 1
});

// 服务端
socket.on('send_gift', async (data) => {
  const { room_id, gift_id, count } = data;
  
  // 扣除金币
  await deductCoins(userId, gift_id * count);
  
  // 记录礼物
  const record = await saveGiftRecord(room_id, userId, gift_id, count);
  
  // 广播给直播间所有用户
  io.to(`room:${room_id}`).emit('receive_gift', record);
});

// 客户端接收
socket.on('receive_gift', (gift) => {
  console.log('New gift:', gift);
  // 显示礼物动画
});
```

### 互动事件

#### 点赞
```javascript
// 客户端
socket.emit('like', { room_id: 1 });

// 服务端
socket.on('like', async (data) => {
  const { room_id } = data;
  
  // 更新点赞数
  const count = await incrementLikeCount(room_id);
  
  // 广播给直播间所有用户
  io.to(`room:${room_id}`).emit('like_update', { count });
});

// 客户端接收
socket.on('like_update', (data) => {
  console.log('Like count:', data.count);
});
```

#### 关注
```javascript
// 客户端
socket.emit('follow', { host_id: 1 });

// 服务端
socket.on('follow', async (data) => {
  const { host_id } = data;
  
  // 添加关注关系
  await followUser(userId, host_id);
  
  // 通知被关注者
  io.to(`user:${host_id}`).emit('new_follower', {
    follower_id: userId,
    follower_name: username
  });
});
```

## 安全设计

### 认证与授权

#### JWT Token认证
```javascript
// 生成Token
const jwt = require('jsonwebtoken');
const token = jwt.sign(
  { userId: user.id, username: user.username },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);

// 验证Token
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ code: 401, message: '未授权' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ code: 401, message: 'Token无效' });
  }
};
```

### 数据加密

#### 密码加密
```javascript
const bcrypt = require('bcrypt');

// 加密密码
const hashedPassword = await bcrypt.hash(password, 10);

// 验证密码
const isMatch = await bcrypt.compare(password, hashedPassword);
```

### 敏感词过滤

```javascript
const filterSensitiveWords = (text) => {
  // 从数据库或缓存中获取敏感词列表
  const sensitiveWords = getSensitiveWords();
  
  let filteredText = text;
  sensitiveWords.forEach(word => {
    const regex = new RegExp(word, 'gi');
    filteredText = filteredText.replace(regex, '***');
  });
  
  return filteredText;
};
```

### 请求限流

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100 // 限制100个请求
});

app.use('/api/', limiter);
```

## 性能优化

### 数据库优化

#### 索引优化
```sql
-- 为常用查询字段添加索引
CREATE INDEX idx_rooms_status ON rooms(status);
CREATE INDEX idx_rooms_category ON rooms(category);
CREATE INDEX idx_chat_messages_room ON chat_messages(room_id);
```

#### 查询优化
```javascript
// 使用分页查询
const getRooms = async (page, limit) => {
  const offset = (page - 1) * limit;
  return await Room.findAll({
    offset,
    limit,
    order: [['created_at', 'DESC']]
  });
};
```

### 缓存优化

#### Redis缓存
```javascript
const getCachedRooms = async () => {
  const cached = await redis.get('hot_rooms');
  if (cached) {
    return JSON.parse(cached);
  }
  
  const rooms = await getHotRoomsFromDB();
  await redis.setex('hot_rooms', 600, JSON.stringify(rooms)); // 缓存10分钟
  
  return rooms;
};
```

### CDN加速

#### 静态资源CDN
```javascript
// 配置CDN域名
const CDN_DOMAIN = 'https://cdn.yourdomain.com';

// 上传文件到CDN
const uploadToCDN = async (file) => {
  const url = `${CDN_DOMAIN}/uploads/${file.filename}`;
  return url;
};
```

## 部署架构

### 服务器配置

#### Nginx配置
```nginx
upstream backend {
    server 127.0.0.1:3000;
    server 127.0.0.1:3001;
}

server {
    listen 80;
    server_name yourdomain.com;

    # 静态资源
    location /static/ {
        alias /var/www/livechat/client/dist/static/;
        expires 30d;
    }

    # API代理
    location /api/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket代理
    location /socket.io/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### PM2配置
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'livechat-server',
    script: './src/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
};
```

### 监控与日志

#### Winston日志配置
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

## 开发规范

### 代码规范

#### ESLint配置
```javascript
// .eslintrc.js
module.exports = {
  env: {
    browser: true,
    node: true,
    es2021: true
  },
  extends: [
    'eslint:recommended',
    'plugin:vue/vue3-recommended'
  ],
  parserOptions: {
    ecmaVersion: 12,
    sourceType: 'module'
  },
  rules: {
    'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
    'no-debugger': process.env.NODE_ENV === 'production' ? 'warn' : 'off'
  }
};
```

### Git工作流

#### 分支策略
- `main`: 生产环境分支
- `develop`: 开发分支
- `feature/*`: 功能分支
- `bugfix/*`: 修复分支

#### 提交规范
```
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式调整
refactor: 重构
test: 测试相关
chore: 构建/工具相关
```

## 测试策略

### 单元测试
```javascript
// 使用Jest进行单元测试
describe('User Service', () => {
  test('should create user', async () => {
    const user = await createUser({
      username: 'test',
      password: 'password'
    });
    expect(user.username).toBe('test');
  });
});
```

### 集成测试
```javascript
// 使用Supertest进行API测试
const request = require('supertest');
const app = require('./src/app');

test('POST /api/auth/login', async () => {
  const response = await request(app)
    .post('/api/auth/login')
    .send({ username: 'test', password: 'password' });
  expect(response.status).toBe(200);
});
```

## 总结

本技术架构设计涵盖了视频直播聊天App的完整技术栈，包括：

1. **系统架构**: 分层架构设计，清晰的职责划分
2. **技术选型**: 基于成熟稳定的技术栈
3. **数据库设计**: 完整的表结构和索引设计
4. **API设计**: RESTful API和WebSocket事件设计
5. **安全设计**: 认证、加密、过滤等安全措施
6. **性能优化**: 缓存、CDN、数据库优化
7. **部署架构**: Nginx、PM2等生产环境配置
8. **开发规范**: 代码规范和Git工作流

该架构设计为后续的开发工作提供了清晰的技术指导。
