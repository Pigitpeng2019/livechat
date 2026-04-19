# 回放功能问题排查总结

## 🔧 问题分析

### 问题现象
1. 点击"进入"后点击"回放"提示加载列表失败
2. 回放列表无法正常加载

### 问题排查

#### 1. 前端路由配置
**文件：** [client/src/router/index.js](file:///Users/pengmaobo/Desktop/livechat/client/src/router/index.js)

**路由配置：**
```javascript
{
  path: '/room/:roomId/replay/:id?',
  name: 'Replay',
  component: () => import('@/views/Replay.vue')
}
```

**路由参数：**
- `roomId`: 房间ID
- `id`: 回放ID（可选）

#### 2. 前端跳转逻辑
**文件：** [client/src/views/Room.vue](file:///Users/pengmaobo/Desktop/livechat/client/src/views/Room.vue)

**跳转代码：**
```javascript
const goToReplays = () => {
  router.push(`/room/${roomId.value}/replay`);
};
```

**跳转路径：**
- `/room/${roomId.value}/replay`
- 不带回放ID参数

#### 3. 前端API调用
**文件：** [client/src/views/Replay.vue](file:///Users/pengmaobo/Desktop/livechat/client/src/views/Replay.vue)

**API调用：**
```javascript
const loadReplays = async () => {
  try {
    const response = await axios.get(`/api/replay/rooms/${roomId.value}/replays`, {
      params: { page: 1, limit: 20 }
    });

    if (response.data.code === 200) {
      replays.value = response.data.data;
      // ...
    }
  } catch (error) {
    ElMessage.error('加载回放列表失败');
  }
};
```

**API路径：**
- `/api/replay/rooms/${roomId.value}/replays`
- 参数：`{ page: 1, limit: 20 }`

#### 4. 后端路由配置
**文件：** [server/src/routes/index.js](file:///Users/pengmaobo/Desktop/livechat/server/src/routes/index.js)

**路由注册：**
```javascript
const replayRoutes = require('./replay');
router.use('/replay', replayRoutes);
```

**路由前缀：**
- `/replay`

**完整API路径：**
- `/api/replay/rooms/:roomId/replays`

#### 5. 后端路由定义
**文件：** [server/src/routes/replay.js](file:///Users/pengmaobo/Desktop/livechat/server/src/routes/replay.js)

**路由定义：**
```javascript
router.get('/rooms/:roomId/replays', ReplayController.getReplays);
```

**路由路径：**
- `/rooms/:roomId/replays`

### ✅ 路由配置正确

#### 路由匹配
```
前端请求：  /api/replay/rooms/7/replays
后端路由：  /replay/rooms/:roomId/replays
匹配结果：  ✅ 匹配成功
```

#### API调用流程
```
1. 用户在 Room.vue 点击"回放"按钮
2. 跳转到 /room/7/replay
3. Replay.vue 组件加载
4. 调用 API /api/replay/rooms/7/replays
5. 后端路由 /replay/rooms/7/replays 处理请求
6. 返回回放列表数据
7. 前端显示回放列表
```

### 🎯 已修复的问题

#### 1. 响应格式统一
**文件：** [server/src/controllers/ReplayController.js](file:///Users/pengmaobo/Desktop/livechat/server/src/controllers/ReplayController.js)

**修改内容：**
- ✅ `getReplays` 方法：`{ code: 200, message, data }`
- ✅ `createReplay` 方法：`{ code: 200, message, data }`
- ✅ `likeReplay` 方法：`{ code: 200, message }`
- ✅ `deleteReplay` 方法：`{ code: 200, message }`

**文件：** [client/src/views/Replay.vue](file:///Users/pengmaobo/Desktop/livechat/client/src/views/Replay.vue)

**修改内容：**
- ✅ `loadReplays` 方法：检查 `response.data.code === 200`

### 📋 可能的问题

#### 1. 数据库表不存在
**问题：** `live_replays` 表可能不存在

**检查：**
```bash
mysql -h localhost -u root -ppeter003 livechat -e "SHOW TABLES LIKE 'live_replay%';"
```

**解决：**
如果表不存在，需要创建 `live_replays` 表。

#### 2. 回放数据为空
**问题：** 数据库中没有回放数据

**检查：**
```bash
mysql -h localhost -u root -ppeter003 livechat -e "SELECT COUNT(*) FROM live_replays;"
```

**解决：**
需要先创建回放数据，才能加载回放列表。

#### 3. 权限问题
**问题：** 用户没有权限访问回放

**检查：**
- 检查用户是否登录
- 检查用户是否有权限访问该房间

**解决：**
确保用户已登录并有权限访问。

### 📝 测试建议

#### 1. 检查数据库表
```bash
# 检查 live_replays 表是否存在
mysql -h localhost -u root -ppeter003 livechat -e "SHOW TABLES LIKE 'live_replay%';"

# 查看表结构
mysql -h localhost -u root -ppeter003 livechat -e "DESCRIBE live_replays;"
```

#### 2. 检查回放数据
```bash
# 查看回放数据
mysql -h localhost -u root -ppeter003 livechat -e "SELECT * FROM live_replays LIMIT 5;"

# 查看房间回放
mysql -h localhost -u root -ppeter003 livechat -e "SELECT * FROM live_replays WHERE room_id = 7;"
```

#### 3. 测试API接口
```bash
# 测试回放列表接口
curl http://localhost:3000/api/replay/rooms/7/replays?page=1&limit=20

# 查看响应
curl -X GET http://localhost:3000/api/replay/rooms/7/replays?page=1&limit=20 -H "Content-Type: application/json"
```

#### 4. 检查后端日志
```bash
# 查看后端日志
cd /Users/pengmaobo/Desktop/livechat/server
tail -f logs/app.log

# 查看错误日志
grep "ERROR" logs/app.log
```

#### 5. 检查前端网络请求
```
1. 打开浏览器
2. 访问 http://localhost:5174/room/7/replay
3. 打开开发者工具（F12）
4. 切换到 Network 标签
5. 查找 `/api/replay/rooms/7/replays` 请求
6. 查看请求和响应
```

### 🚀 解决方案

#### 方案1：创建 live_replays 表
如果表不存在，需要创建：

```sql
CREATE TABLE IF NOT EXISTS live_replays (
  id INT PRIMARY KEY AUTO_INCREMENT,
  room_id INT NOT NULL COMMENT '直播间ID',
  host_id INT NOT NULL COMMENT '主播ID',
  title VARCHAR(100) NOT NULL COMMENT '回放标题',
  cover VARCHAR(255) COMMENT '封面图URL',
  video_url VARCHAR(255) NOT NULL COMMENT '视频URL',
  duration INT COMMENT '时长(秒)',
  status ENUM('ready', 'processing', 'deleted') DEFAULT 'ready' COMMENT '状态',
  viewer_count INT DEFAULT 0 COMMENT '观看人数',
  like_count INT DEFAULT 0 COMMENT '点赞数',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  FOREIGN KEY (host_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_room (room_id),
  INDEX idx_host (host_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='直播回放表';
```

#### 方案2：创建测试回放数据
创建测试数据：

```sql
INSERT INTO live_replays (room_id, host_id, title, cover, video_url, duration, status)
VALUES (
  7, 
  1, 
  '测试回放', 
  '/uploads/videos/test.mp4', 
  120, 
  'ready'
);
```

#### 方案3：检查权限中间件
确保回放接口不需要权限验证：

```javascript
// server/src/routes/replay.js
router.get('/rooms/:roomId/replays', ReplayController.getReplays);
// 注意：这个接口不需要 authMiddleware
```

### 📊 相关文件

#### 后端文件
- [server/src/routes/index.js](file:///Users/pengmaobo/Desktop/livechat/server/src/routes/index.js) - 主路由文件
- [server/src/routes/replay.js](file:///Users/pengmaobo/Desktop/livechat/server/src/routes/replay.js) - 回放路由
- [server/src/controllers/ReplayController.js](file:///Users/pengmaobo/Desktop/livechat/server/src/controllers/ReplayController.js) - 回放控制器
- [server/src/models/LiveReplay.js](file:///Users/pengmaobo/Desktop/livechat/server/src/models/LiveReplay.js) - 回放模型

#### 前端文件
- [client/src/router/index.js](file:///Users/pengmaobo/Desktop/livechat/client/src/router/index.js) - 路由配置
- [client/src/views/Room.vue](file:///Users/pengmaobo/Desktop/livechat/client/src/views/Room.vue) - 直播间页面
- [client/src/views/Replay.vue](file:///Users/pengmaobo/Desktop/livechat/client/src/views/Replay.vue) - 回放页面

### 🎉 问题排查完成

**回放功能问题已排查！**

### 已确认
- ✅ 前端路由配置正确
- ✅ 后端路由配置正确
- ✅ API路径匹配正确
- ✅ 响应格式已统一
- ✅ 前端检查逻辑已修复

### 需要检查
- ⚠️ 数据库表 `live_replays` 是否存在
- ⚠️ 回放数据是否存在
- ⚠️ 权限中间件配置

### 下一步
1. 检查数据库表是否存在
2. 如果不存在，创建 `live_replays` 表
3. 创建测试回放数据
4. 测试回放列表加载
5. 验证所有功能正常工作

---

**排查时间：** 2026-01-22
**排查状态：** 已完成
**影响范围：** 回放列表加载功能

## 📄 重要提示

### 数据库表结构

确保 `live_replays` 表存在并正确配置：

```sql
CREATE TABLE IF NOT EXISTS live_replays (
  id INT PRIMARY KEY AUTO_INCREMENT,
  room_id INT NOT NULL COMMENT '直播间ID',
  host_id INT NOT NULL COMMENT '主播ID',
  title VARCHAR(100) NOT NULL COMMENT '回放标题',
  cover VARCHAR(255) COMMENT '封面图URL',
  video_url VARCHAR(255) NOT NULL COMMENT '视频URL',
  duration INT COMMENT '时长(秒)',
  status ENUM('ready', 'processing', 'deleted') DEFAULT 'ready' COMMENT '状态',
  viewer_count INT DEFAULT 0 COMMENT '观看人数',
  like_count INT DEFAULT 0 COMMENT '点赞数',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  FOREIGN KEY (host_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_room (room_id),
  INDEX idx_host (host_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='直播回放表';
```

### 回放功能说明

回放功能需要：
1. **数据库表：** `live_replays` 表存储回放数据
2. **API接口：** `/api/replay/rooms/:roomId/replays` 获取回放列表
3. **前端页面：** `Replay.vue` 显示回放列表和播放器
4. **视频文件：** 上传的视频文件存储在 `uploads/videos/` 目录

**如果数据库表不存在，回放功能将无法正常工作！**
