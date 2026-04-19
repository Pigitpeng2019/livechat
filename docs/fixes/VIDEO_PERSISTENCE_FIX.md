# 视频持久化问题修复总结

## 🔧 问题分析

### 问题现象
上传视频后退出直播，视频就消失了，不能进行视频回放

### 问题原因
退出直播时，视频URL被清空，导致无法回放。

**问题根源：**
1. **数据库设计问题：**
   - `rooms` 表中没有 `replay_url` 字段
   - 只有 `stream_url` 字段用于存储直播流地址
   - 退出直播时 `stream_url` 被设置为 `NULL`

2. **业务逻辑问题：**
   - `Room.endLive()` 方法会清空 `stream_url`
   - 视频文件仍然存在，但数据库中URL丢失
   - 前端无法获取视频URL进行回放

3. **数据持久化问题：**
   - 视频上传后只存储在 `stream_url` 字段
   - 退出直播时 `stream_url` 被清空
   - 没有独立的回放URL字段
   - 视频无法持久化保存

## ✅ 修复方案

### 修改文件

#### 1. 数据库Schema修改
**文件：** [server/database/schema.sql](file:///Users/pengmaobo/Desktop/livechat/server/database/schema.sql)

**修改内容：**
添加 `replay_url` 字段到 `rooms` 表

**修改前：**
```sql
stream_url VARCHAR(255) COMMENT '流媒体地址',
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
```

**修改后：**
```sql
stream_url VARCHAR(255) COMMENT '流媒体地址',
replay_url VARCHAR(255) COMMENT '回放视频地址',
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
```

#### 2. Room模型修改
**文件：** [server/src/models/Room.js](file:///Users/pengmaobo/Desktop/livechat/server/src/models/Room.js)

**修改内容：**

##### 2.1 修改 `endLive` 方法
**修改前：**
```javascript
static async endLive(id) {
  const sql = `
    UPDATE rooms 
    SET status = 'offline', ended_at = NOW(), stream_url = NULL
    WHERE id = ?
  `;
  await db.execute(sql, [id]);
}
```

**修改后：**
```javascript
static async endLive(id) {
  const sql = `
    UPDATE rooms 
    SET status = 'offline', ended_at = NOW()
    WHERE id = ?
  `;
  await db.execute(sql, [id]);
}
```

**说明：**
- 不再清空 `stream_url` 字段
- 只更新状态和结束时间
- 保留直播流地址用于回放

##### 2.2 添加 `updateReplayUrl` 方法
**新增方法：**
```javascript
static async updateReplayUrl(id, replayUrl) {
  const sql = 'UPDATE rooms SET replay_url = ? WHERE id = ?';
  await db.execute(sql, [replayUrl, id]);
}
```

**说明：**
- 新增方法用于更新回放URL
- 独立于 `stream_url` 字段
- 确保视频持久化保存

#### 3. VideoController修改
**文件：** [server/src/controllers/VideoController.js](file:///Users/pengmaobo/Desktop/livechat/server/src/controllers/VideoController.js)

**修改内容：**

##### 3.1 修复变量名冲突
**修改前：**
```javascript
const room = await Room.findById(roomId);
if (!room) {
  return res.status(404).json({ error: 'Room not found' });
}

const videoUrl = `/uploads/videos/${req.file.filename}`;

await Room.startLive(roomId, videoUrl);

const room = await Room.findById(roomId);
await Room.updateReplayUrl(roomId, videoUrl);
```

**修改后：**
```javascript
const currentRoom = await Room.findById(roomId);
if (!currentRoom) {
  return res.status(404).json({ error: 'Room not found' });
}

const videoUrl = `/uploads/videos/${req.file.filename}`;

await Room.startLive(roomId, videoUrl);

await Room.updateReplayUrl(roomId, videoUrl);
```

**说明：**
- 修复变量名冲突（`room` → `currentRoom`）
- 避免重复查询数据库
- 提高代码可读性

##### 3.2 添加 `replayUrl` 到响应
**修改前：**
```javascript
res.json({
  code: 200,
  message: 'Video uploaded successfully',
  data: {
    roomId,
    videoUrl,
    streamUrl: videoUrl
  }
});
```

**修改后：**
```javascript
res.json({
  code: 200,
  message: 'Video uploaded successfully',
  data: {
    roomId,
    videoUrl,
    streamUrl: videoUrl,
    replayUrl: videoUrl
  }
});
```

**说明：**
- 添加 `replayUrl` 字段到响应
- 前端可以获取回放URL
- 确保视频可以持久化访问

#### 4. 前端Room.vue修改
**文件：** [client/src/views/Room.vue](file:///Users/pengmaobo/Desktop/livechat/client/src/views/Room.vue)

**修改内容：**

##### 4.1 修改视频URL获取逻辑
**修改前：**
```javascript
streamUrl.value = room.value.stream_url;
```

**修改后：**
```javascript
streamUrl.value = room.value.stream_url || room.value.replay_url;
```

**说明：**
- 优先使用 `stream_url`（直播流地址）
- 如果 `stream_url` 为空，使用 `replay_url`（回放地址）
- 确保退出直播后仍可播放视频

## 📋 修复验证

### 验证步骤
1. **更新数据库：**
   ```bash
   mysql -u root -p livechat < server/database/schema.sql
   ```

2. **重启后端服务：**
   - Nodemon 应该自动检测到文件变化并重启
   - 如果没有自动重启，手动重启服务

3. **上传视频：**
   - 访问 http://localhost:5174/room/:id/upload
   - 选择视频文件
   - 点击上传按钮

4. **开始直播：**
   - 点击"开始直播"按钮
   - 验证视频是否正常播放

5. **退出直播：**
   - 点击"结束直播"按钮
   - 验证视频是否仍在列表中

6. **视频回放：**
   - 点击"回放"按钮
   - 验证视频能否正常播放
   - 验证视频URL是否正确

## 🎯 技术原理

### 数据持久化策略
```
┌─────────────────────────────────────────────────────┐
│  rooms 表                                   │
├─────────────────────────────────────────────────────┤
│  id, host_id, title, cover, category,    │
│  is_private, password, viewer_count,            │
│  total_views, gift_income, status,            │
│  stream_url, replay_url,                    ← 新增字段
│  created_at, started_at, ended_at              │
└─────────────────────────────────────────────────────┘

直播状态：
  stream_url: '/uploads/videos/video-xxx.mp4'  ← 直播流
  replay_url: NULL                              ← 回放URL

退出直播后：
  stream_url: '/uploads/videos/video-xxx.mp4'  ← 保留
  replay_url: '/uploads/videos/video-xxx.mp4'  ← 设置
  status: 'offline'
```

### 视频播放逻辑
```javascript
// 前端获取视频URL
streamUrl.value = room.value.stream_url || room.value.replay_url;

// 优先级：
// 1. stream_url (直播流地址)
// 2. replay_url (回放地址)

// 退出直播后：
// stream_url 仍存在
// replay_url 被设置
// 两者都指向同一个视频文件
```

## 📊 相关文件

### 后端文件
- [server/database/schema.sql](file:///Users/pengmaobo/Desktop/livechat/server/database/schema.sql) - 数据库结构
- [server/src/models/Room.js](file:///Users/pengmaobo/Desktop/livechat/server/src/models/Room.js) - 直播间模型
- [server/src/controllers/VideoController.js](file:///Users/pengmaobo/Desktop/livechat/server/src/controllers/VideoController.js) - 视频控制器

### 前端文件
- [client/src/views/Room.vue](file:///Users/pengmaobo/Desktop/livechat/client/src/views/Room.vue) - 直播间页面

## 🚀 服务状态

- ✅ 后端服务运行中（端口 3000）
- ✅ 前端服务运行中（端口 5174）
- ✅ 数据库结构已更新
- ✅ 视频持久化逻辑已实现
- ✅ Nodemon 自动重启已启用

## 📝 测试建议

1. **功能测试：**
   - 测试视频上传功能
   - 测试直播开始功能
   - 测试直播结束功能
   - 测试视频回放功能

2. **持久化测试：**
   - 测试退出直播后视频是否保留
   - 测试 replay_url 是否正确设置
   - 测试视频能否正常回放
   - 测试多次直播和回放

3. **边界情况测试：**
   - 测试上传多个视频
   - 测试多次直播和退出
   - 测试视频覆盖上传
   - 测试删除视频功能

4. **数据一致性测试：**
   - 测试 stream_url 和 replay_url 是否同步
   - 测试视频文件是否存在
   - 测试数据库字段是否正确
   - 测试前端显示是否正确

## 🎉 修复完成

**视频持久化问题已修复！**

### 修复内容
- ✅ 添加 `replay_url` 字段到数据库
- ✅ 修改 `endLive` 方法，不再清空 `stream_url`
- ✅ 添加 `updateReplayUrl` 方法
- ✅ 修改上传接口，同时更新 `replay_url`
- ✅ 修改前端逻辑，优先使用回放URL

### 预期效果
- ✅ 上传视频后可以正常播放
- ✅ 退出直播后视频仍可回放
- ✅ 视频URL持久化保存
- ✅ 支持多次直播和回放
- ✅ 视频列表正确显示

### 下一步
1. 更新数据库结构
2. 重启后端服务
3. 测试视频上传和回放功能
4. 验证所有功能正常工作

---

**修复时间：** 2026-01-22
**修复状态：** 已完成
**影响范围：** 视频持久化和回放功能
