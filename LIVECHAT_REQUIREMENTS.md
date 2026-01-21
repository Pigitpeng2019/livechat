# 视频直播聊天App需求文档

## 项目概述

### 项目名称
视频直播聊天App (LiveChat)

### 项目描述
一个基于WebRTC和WebSocket技术的实时视频直播聊天应用，支持用户创建直播间、观看直播、实时聊天、发送礼物等功能。

### 目标用户
- 主播：创建直播间，与观众互动
- 观众：观看直播，参与聊天，发送礼物

## 功能需求

### 1. 用户系统
#### 1.1 用户注册/登录
- 支持手机号注册/登录
- 支持邮箱注册/登录
- 支持第三方登录（微信、QQ、Google）
- JWT token认证

#### 1.2 用户信息管理
- 用户头像上传
- 昵称设置
- 个人简介
- 关注/粉丝管理
- 黑名单功能

### 2. 直播功能
#### 2.1 创建直播间
- 选择直播封面
- 设置直播标题
- 选择直播分类
- 设置直播权限（公开/私密）
- 开启美颜滤镜

#### 2.2 视频直播
- 实时视频推流
- 音视频同步
- 网络自适应
- 断线重连
- 屏幕共享

#### 2.3 观看直播
- 实时观看直播
- 切换清晰度
- 全屏播放
- 横竖屏切换
- 暂停/恢复播放

### 3. 聊天功能
#### 3.1 实时聊天
- 发送文字消息
- 发送表情
- 发送图片
- 消息同步
- 聊天记录保存

#### 3.2 聊天管理
- 禁言功能
- 敏感词过滤
- 消息审核
- 聊天记录查询

### 4. 礼物系统
#### 4.1 礼物展示
- 礼物列表展示
- 礼物动画效果
- 礼物排行榜

#### 4.2 发送礼物
- 选择礼物
- 连送功能
- 礼物数量选择
- 礼物特效

#### 4.3 礼物管理
- 礼物配置
- 礼物价格设置
- 礼物收益统计

### 5. 互动功能
#### 5.1 点赞
- 点赞动画
- 点赞计数
- 点赞排行榜

#### 5.2 关注
- 关注主播
- 取消关注
- 关注列表
- 粉丝列表

#### 5.3 分享
- 分享直播间
- 生成分享链接
- 分享到社交平台

### 6. 直播管理
#### 6.1 直播列表
- 热门直播推荐
- 分类浏览
- 搜索直播
- 直播状态显示

#### 6.2 直播间管理
- 在线人数统计
- 观看时长统计
- 礼物收益统计
- 直播回放
- 直播数据报表

### 7. 管理后台
#### 7.1 用户管理
- 用户列表
- 用户信息查看
- 用户封禁
- 用户解封

#### 7.2 直播管理
- 直播列表
- 直播审核
- 违规直播处理
- 直播数据统计

#### 7.3 内容管理
- 礼物管理
- 分类管理
- 敏感词管理
- 公告管理

## 技术栈

### 前端
- 框架：Vue 3
- UI组件库：Element Plus
- 视频通信：WebRTC
- 实时通信：Socket.io-client
- 状态管理：Pinia
- 路由：Vue Router
- HTTP请求：Axios

### 后端
- 运行环境：Node.js
- 框架：Express
- 实时通信：Socket.io
- 视频流媒体：Kurento / Janus
- 数据库：MySQL
- 缓存：Redis
- 认证：JWT

### 数据库设计

#### 用户表 (users)
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL UNIQUE,
  phone VARCHAR(20),
  email VARCHAR(100),
  password VARCHAR(255) NOT NULL,
  avatar VARCHAR(255),
  nickname VARCHAR(50),
  bio TEXT,
  followers_count INT DEFAULT 0,
  following_count INT DEFAULT 0,
  coins INT DEFAULT 0,
  is_banned BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### 关注表 (follows)
```sql
CREATE TABLE follows (
  id INT PRIMARY KEY AUTO_INCREMENT,
  follower_id INT NOT NULL,
  following_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (follower_id) REFERENCES users(id),
  FOREIGN KEY (following_id) REFERENCES users(id),
  UNIQUE KEY unique_follow (follower_id, following_id)
);
```

#### 直播间表 (rooms)
```sql
CREATE TABLE rooms (
  id INT PRIMARY KEY AUTO_INCREMENT,
  host_id INT NOT NULL,
  title VARCHAR(100) NOT NULL,
  cover VARCHAR(255),
  category VARCHAR(50),
  is_private BOOLEAN DEFAULT FALSE,
  viewer_count INT DEFAULT 0,
  total_views INT DEFAULT 0,
  gift_income INT DEFAULT 0,
  status ENUM('live', 'offline', 'banned') DEFAULT 'offline',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ended_at TIMESTAMP NULL,
  FOREIGN KEY (host_id) REFERENCES users(id)
);
```

#### 礼物表 (gifts)
```sql
CREATE TABLE gifts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  icon VARCHAR(255) NOT NULL,
  price INT NOT NULL,
  animation VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 礼物记录表 (gift_records)
```sql
CREATE TABLE gift_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  room_id INT NOT NULL,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  gift_id INT NOT NULL,
  count INT DEFAULT 1,
  total_coins INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (room_id) REFERENCES rooms(id),
  FOREIGN KEY (sender_id) REFERENCES users(id),
  FOREIGN KEY (receiver_id) REFERENCES users(id),
  FOREIGN KEY (gift_id) REFERENCES gifts(id)
);
```

#### 聊天消息表 (chat_messages)
```sql
CREATE TABLE chat_messages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  room_id INT NOT NULL,
  user_id INT NOT NULL,
  message TEXT NOT NULL,
  message_type ENUM('text', 'emoji', 'image') DEFAULT 'text',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (room_id) REFERENCES rooms(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

#### 黑名单表 (blacklist)
```sql
CREATE TABLE blacklist (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  blocked_user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (blocked_user_id) REFERENCES users(id),
  UNIQUE KEY unique_block (user_id, blocked_user_id)
);
```

## 接口设计

### 用户相关
- POST /api/auth/register - 用户注册
- POST /api/auth/login - 用户登录
- GET /api/user/profile - 获取用户信息
- PUT /api/user/profile - 更新用户信息
- POST /api/user/avatar - 上传头像
- POST /api/user/follow - 关注用户
- DELETE /api/user/follow/:id - 取消关注
- GET /api/user/followers - 获取粉丝列表
- GET /api/user/following - 获取关注列表

### 直播相关
- POST /api/room/create - 创建直播间
- GET /api/room/list - 获取直播间列表
- GET /api/room/:id - 获取直播间详情
- POST /api/room/:id/start - 开始直播
- POST /api/room/:id/end - 结束直播
- GET /api/room/hot - 获取热门直播
- GET /api/room/search - 搜索直播

### 聊天相关
- POST /api/chat/send - 发送消息
- GET /api/chat/history/:roomId - 获取聊天记录

### 礼物相关
- GET /api/gift/list - 获取礼物列表
- POST /api/gift/send - 发送礼物
- GET /api/gift/records/:roomId - 获取礼物记录

### WebSocket事件
- 连接事件
  - `connection` - 建立连接
  - `disconnect` - 断开连接

- 直播间事件
  - `join_room` - 加入直播间
  - `leave_room` - 离开直播间
  - `room_update` - 直播间更新

- 聊天事件
  - `send_message` - 发送消息
  - `receive_message` - 接收消息
  - `user_join` - 用户加入
  - `user_leave` - 用户离开

- 礼物事件
  - `send_gift` - 发送礼物
  - `receive_gift` - 接收礼物

- 互动事件
  - `like` - 点赞
  - `follow` - 关注

## 开发计划

### 第一阶段：基础功能（1-2周）
1. 项目初始化
2. 用户认证系统
3. 基础UI框架搭建
4. 数据库设计实现

### 第二阶段：核心功能（2-3周）
1. 视频直播功能
2. 实时聊天功能
3. 直播间管理

### 第三阶段：互动功能（1-2周）
1. 礼物系统
2. 点赞功能
3. 关注功能

### 第四阶段：管理后台（1-2周）
1. 用户管理
2. 直播管理
3. 数据统计

### 第五阶段：优化完善（1周）
1. 性能优化
2. 用户体验优化
3. 测试和修复bug

## 非功能性需求

### 性能要求
- 支持同时在线用户数：1000+
- 视频延迟：< 2秒
- 消息延迟：< 100ms
- 页面加载时间：< 3秒

### 安全要求
- 用户密码加密存储
- JWT token认证
- HTTPS加密传输
- 防止SQL注入
- 防止XSS攻击
- 敏感词过滤

### 兼容性要求
- 支持主流浏览器
- 支持移动端适配
- 支持iOS和Android

## 部署架构

### 服务器配置
- 应用服务器：Node.js服务器
- 数据库服务器：MySQL
- 缓存服务器：Redis
- 流媒体服务器：Kurento/Janus
- CDN：静态资源分发

### 网络架构
- 负载均衡
- 高可用部署
- 数据备份
- 监控告警

## 项目结构

```
livechat/
├── client/                 # 前端项目
│   ├── src/
│   │   ├── components/    # 组件
│   │   ├── views/        # 页面
│   │   ├── store/        # 状态管理
│   │   ├── router/       # 路由
│   │   ├── utils/        # 工具函数
│   │   └── assets/       # 静态资源
│   ├── package.json
│   └── vite.config.js
├── server/                # 后端项目
│   ├── src/
│   │   ├── controllers/  # 控制器
│   │   ├── models/       # 数据模型
│   │   ├── routes/       # 路由
│   │   ├── middleware/   # 中间件
│   │   ├── services/     # 业务逻辑
│   │   └── utils/        # 工具函数
│   ├── database/         # 数据库
│   └── package.json
└── README.md
```

## 后续扩展

### 计划功能
- 直播回放功能
- 多人连麦功能
- 虚拟礼物特效
- 游戏互动功能
- 直播带货功能
- VIP会员系统
- 打赏排行榜
- 直播预告功能
- 直播推荐算法
- 数据分析平台

### 技术升级
- AI智能推荐
- 实时翻译
- 语音识别
- 人脸识别
- 内容审核AI
