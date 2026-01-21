# Redis 集成说明

## 概述

本项目已成功集成 Redis 作为缓存和会话管理系统。

## Redis 数据结构

### 1. 用户会话
- **Key**: `session:{token}`
- **Value**: `{ userId, createdAt }`
- **TTL**: 7天 (604800秒)
- **用途**: 存储用户登录会话信息

### 2. 直播间在线用户
- **Key**: `room:{roomId}:users`
- **Type**: Set
- **Value**: userId
- **用途**: 存储直播间内的在线用户ID集合

### 3. 直播间观看人数
- **Key**: `room:{roomId}:viewer_count`
- **Value**: count
- **TTL**: 1小时 (3600秒)
- **用途**: 缓存直播间观看人数

### 4. 直播间点赞数
- **Key**: `room:{roomId}:like_count`
- **Value**: count
- **TTL**: 1小时 (3600秒)
- **用途**: 缓存直播间点赞数

### 5. 用户金币
- **Key**: `user:{userId}:coins`
- **Value**: count
- **TTL**: 1小时 (3600秒)
- **用途**: 缓存用户金币余额

### 6. 热门直播间
- **Key**: `hot_rooms`
- **Type**: ZSet (有序集合)
- **Score**: viewer_count
- **Value**: roomId
- **TTL**: 10分钟 (600秒)
- **用途**: 存储热门直播间排行榜

### 7. 直播状态
- **Key**: `room:{roomId}:status`
- **Value**: `{ status, viewerCount, startedAt }`
- **TTL**: 直播期间 (86400秒)
- **用途**: 存储直播间实时状态

## 安装 Redis

### macOS

```bash
# 使用 Homebrew 安装
brew install redis

# 启动 Redis 服务
brew services start redis

# 检查 Redis 是否运行
redis-cli ping
# 应该返回: PONG
```

### Linux (Ubuntu/Debian)

```bash
# 安装 Redis
sudo apt-get update
sudo apt-get install redis-server

# 启动 Redis 服务
sudo systemctl start redis-server

# 检查 Redis 是否运行
redis-cli ping
# 应该返回: PONG
```

### Docker

```bash
# 拉取 Redis 镜像
docker pull redis:latest

# 运行 Redis 容器
docker run -d -p 6379:6379 --name redis redis:latest

# 检查 Redis 是否运行
docker ps
# 应该看到 redis 容器在运行
```

## 配置说明

### 环境变量

在 `.env` 文件中配置 Redis 连接信息：

```env
# Redis配置
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
```

### 配置说明

- `REDIS_URL`: Redis 连接 URL（优先使用）
- `REDIS_HOST`: Redis 主机地址
- `REDIS_PORT`: Redis 端口号（默认 6379）
- `REDIS_PASSWORD`: Redis 密码（如果有）

## Redis 服务层 API

### 会话管理

```javascript
const { setSession, getSession, deleteSession } = require('./services/redisService');

// 设置会话（7天过期）
await setSession(token, userId);

// 获取会话
const session = await getSession(token);

// 删除会话
await deleteSession(token);
```

### 直播间用户管理

```javascript
const { setRoomUsers, getRoomUsers, addRoomUser, removeRoomUser } = require('./services/redisService');

// 设置直播间用户列表
await setRoomUsers(roomId, userIds);

// 获取直播间用户列表
const users = await getRoomUsers(roomId);

// 添加用户到直播间
await addRoomUser(roomId, userId);

// 从直播间移除用户
await removeRoomUser(roomId, userId);
```

### 观看人数管理

```javascript
const { setViewerCount, getViewerCount, incrementViewerCount, decrementViewerCount } = require('./services/redisService');

// 设置观看人数
await setViewerCount(roomId, 100);

// 获取观看人数
const count = await getViewerCount(roomId);

// 增加观看人数
const newCount = await incrementViewerCount(roomId);

// 减少观看人数
const newCount = await decrementViewerCount(roomId);
```

### 点赞数管理

```javascript
const { setLikeCount, getLikeCount, incrementLikeCount } = require('./services/redisService');

// 设置点赞数
await setLikeCount(roomId, 100);

// 获取点赞数
const count = await getLikeCount(roomId);

// 增加点赞数
const newCount = await incrementLikeCount(roomId);
```

### 用户金币管理

```javascript
const { setUserCoins, getUserCoins } = require('./services/redisService');

// 设置用户金币
await setUserCoins(userId, 1000);

// 获取用户金币
const coins = await getUserCoins(userId);
```

### 热门直播间管理

```javascript
const { addHotRoom, getHotRooms } = require('./services/redisService');

// 添加热门直播间
await addHotRoom(roomId, viewerCount);

// 获取热门直播间（前10个）
const hotRooms = await getHotRooms(10);
```

### 直播状态管理

```javascript
const { setRoomStatus, getRoomStatus, deleteRoomStatus } = require('./services/redisService');

// 设置直播状态
await setRoomStatus(roomId, { status: 'live', viewerCount: 100, startedAt: Date.now() });

// 获取直播状态
const status = await getRoomStatus(roomId);

// 删除直播状态
await deleteRoomStatus(roomId);
```

## 启动应用

### 1. 确保 Redis 已启动

```bash
# 检查 Redis 是否运行
redis-cli ping
```

### 2. 启动后端服务

```bash
cd server
npm run dev
```

### 3. 查看日志

启动后，你应该看到以下日志：

```
info: Redis connected successfully
info: Redis ready to use
info: Server is running on port 3000
info: Database connected successfully
```

## 故障排除

### Redis 连接失败

如果看到以下错误：

```
Redis connection error: connect ECONNREFUSED 127.0.0.1:6379
```

**解决方案**：

1. 检查 Redis 是否正在运行：
   ```bash
   redis-cli ping
   ```

2. 如果 Redis 未运行，启动它：
   ```bash
   # macOS
   brew services start redis
   
   # Linux
   sudo systemctl start redis-server
   ```

3. 检查端口是否被占用：
   ```bash
   lsof -i :6379
   ```

### 端口冲突

如果 6379 端口被占用，可以修改 `.env` 文件中的端口：

```env
REDIS_URL=redis://localhost:6380
REDIS_PORT=6380
```

## 性能优化建议

1. **使用适当的 TTL**: 根据数据更新频率设置合理的过期时间
2. **批量操作**: 对于大量数据，使用 Redis 的批量操作
3. **监控 Redis**: 使用 Redis 的 INFO 命令监控性能
4. **持久化**: 配置 Redis 的 RDB/AOF 持久化策略

## 安全建议

1. **设置密码**: 在生产环境中为 Redis 设置密码
2. **绑定地址**: 限制 Redis 只监听本地地址
3. **防火墙**: 在防火墙中限制 Redis 端口的访问
4. **定期备份**: 定期备份 Redis 数据

## 相关文件

- `server/src/config/redis.js` - Redis 连接配置
- `server/src/services/redisService.js` - Redis 服务层
- `server/.env` - 环境变量配置
- `server/package.json` - 依赖管理
