# LiveChat - 视频直播聊天应用

一个基于Vue 3、Node.js、WebSocket和MySQL的实时视频直播聊天应用。

## 功能特性

### 用户系统
- 用户注册/登录
- JWT Token认证
- 个人信息管理
- 关注/粉丝系统

### 直播功能
- 创建直播间
- 实时视频推流
- 观看直播
- 直播间管理
- 热门直播推荐
- 直播搜索

### 聊天功能
- 实时聊天
- 消息同步
- 用户加入/离开通知

### 礼物系统
- 礼物展示
- 发送礼物
- 礼物记录
- 金币系统

### 互动功能
- 点赞
- 关注
- 分享直播间

## 技术栈

### 前端
- Vue 3 (Composition API)
- Vue Router 4
- Pinia (状态管理)
- Element Plus (UI组件库)
- Axios (HTTP请求)
- Socket.io-client (WebSocket客户端)
- Vite (构建工具)

### 后端
- Node.js
- Express.js
- Socket.io (WebSocket服务)
- MySQL (数据库)
- Redis (缓存)
- JWT (认证)
- Bcrypt (密码加密)

## 项目结构

```
livechat/
├── client/                 # 前端项目
│   ├── src/
│   │   ├── components/    # 组件
│   │   ├── views/        # 页面
│   │   ├── store/        # 状态管理
│   │   ├── router/       # 路由
│   │   └── assets/       # 静态资源
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                # 后端项目
│   ├── src/
│   │   ├── controllers/  # 控制器
│   │   ├── models/       # 数据模型
│   │   ├── routes/       # 路由
│   │   ├── middleware/   # 中间件
│   │   ├── services/     # 业务逻辑
│   │   ├── utils/        # 工具函数
│   │   └── config/       # 配置文件
│   ├── database/         # 数据库脚本
│   ├── package.json
│   └── .env.example
└── README.md
```

## 快速开始

### 环境要求

- Node.js 18+
- MySQL 8.0+
- Redis 7.0+

### 安装步骤

1. 克隆项目
```bash
git clone <repository-url>
cd livechat
```

2. 安装后端依赖
```bash
cd server
npm install
```

3. 配置环境变量
```bash
cp .env.example .env
```

编辑 `.env` 文件，配置数据库和Redis连接信息：
```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=livechat

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=peter003

JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
```

4. 初始化数据库
```bash
# 创建数据库表
mysql -u root -p < database/schema.sql

# 插入初始数据
node database/init.js
```

5. 启动后端服务
```bash
npm run dev
```

6. 安装前端依赖
```bash
cd ../client
npm install
```

7. 启动前端服务
```bash
npm run dev
```

8. 访问应用
打开浏览器访问 `http://localhost:5173`

## API接口

### 认证接口

#### 注册
```
POST /api/auth/register
Content-Type: application/json

{
  "username": "string",
  "password": "string",
  "nickname": "string"
}
```

#### 登录
```
POST /api/auth/login
Content-Type: application/json

{
  "username": "string",
  "password": "string"
}
```

### 用户接口

#### 获取用户信息
```
GET /api/user/profile
Authorization: Bearer {token}
```

#### 更新用户信息
```
PUT /api/user/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "avatar": "string",
  "nickname": "string",
  "bio": "string"
}
```

### 直播间接口

#### 创建直播间
```
POST /api/room/create
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "string",
  "cover": "string",
  "category": "string"
}
```

#### 获取直播间列表
```
GET /api/room/list?page=1&limit=20&category=string
```

#### 开始直播
```
POST /api/room/:id/start
Authorization: Bearer {token}
Content-Type: application/json

{
  "stream_url": "string"
}
```

#### 结束直播
```
POST /api/room/:id/end
Authorization: Bearer {token}
```

### 礼物接口

#### 获取礼物列表
```
GET /api/gift/list
```

#### 发送礼物
```
POST /api/gift/send
Authorization: Bearer {token}
Content-Type: application/json

{
  "room_id": 1,
  "gift_id": 1,
  "count": 1
}
```

## WebSocket事件

### 客户端发送事件

#### 加入直播间
```javascript
socket.emit('join_room', {
  room_id: 1,
  user_id: 1,
  username: 'string',
  avatar: 'string'
});
```

#### 发送消息
```javascript
socket.emit('send_message', {
  room_id: 1,
  user_id: 1,
  username: 'string',
  avatar: 'string',
  message: 'string',
  message_type: 'text'
});
```

#### 发送礼物
```javascript
socket.emit('send_gift', {
  room_id: 1,
  sender_id: 1,
  sender_name: 'string',
  sender_avatar: 'string',
  receiver_id: 1,
  gift_id: 1,
  gift_name: 'string',
  gift_icon: 'string',
  count: 1,
  total_coins: 100
});
```

#### 点赞
```javascript
socket.emit('like', {
  room_id: 1
});
```

### 客户端接收事件

#### 用户加入
```javascript
socket.on('user_join', (data) => {
  console.log('User joined:', data);
});
```

#### 用户离开
```javascript
socket.on('user_leave', (data) => {
  console.log('User left:', data);
});
```

#### 接收消息
```javascript
socket.on('receive_message', (message) => {
  console.log('New message:', message);
});
```

#### 接收礼物
```javascript
socket.on('receive_gift', (gift) => {
  console.log('New gift:', gift);
});
```

#### 点赞更新
```javascript
socket.on('like_update', (data) => {
  console.log('Like count updated:', data);
});
```

## 数据库设计

### 主要表结构

#### users (用户表)
- id: 用户ID
- username: 用户名
- password: 密码(加密)
- avatar: 头像
- nickname: 昵称
- bio: 个人简介
- followers_count: 粉丝数
- following_count: 关注数
- coins: 金币余额
- level: 用户等级
- exp: 经验值

#### rooms (直播间表)
- id: 直播间ID
- host_id: 主播ID
- title: 直播标题
- cover: 封面图
- category: 分类
- viewer_count: 观看人数
- total_views: 总观看人数
- gift_income: 礼物收益
- status: 直播状态
- stream_url: 流媒体地址

#### gifts (礼物表)
- id: 礼物ID
- name: 礼物名称
- icon: 礼物图标
- price: 礼物价格
- animation: 动画效果

#### gift_records (礼物记录表)
- id: 记录ID
- room_id: 直播间ID
- sender_id: 发送者ID
- receiver_id: 接收者ID
- gift_id: 礼物ID
- count: 数量
- total_coins: 总金币数

## 部署说明

### 生产环境部署

1. 构建前端
```bash
cd client
npm run build
```

2. 配置Nginx
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        root /path/to/client/dist;
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
    }

    location /socket.io/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
    }
}
```

3. 使用PM2管理后端进程
```bash
npm install -g pm2
pm2 start server/src/index.js --name livechat-server
pm2 save
pm2 startup
```

## 开发计划

### 已完成功能
- [x] 用户注册/登录
- [x] 用户信息管理
- [x] 创建直播间
- [x] 观看直播
- [x] 实时聊天
- [x] 礼物系统
- [x] 点赞功能
- [x] 关注功能

### 待开发功能
- [ ] 视频流媒体服务集成
- [ ] 直播回放功能
- [ ] 多人连麦功能
- [ ] 虚拟礼物特效
- [ ] 游戏互动功能
- [ ] 直播带货功能
- [ ] VIP会员系统
- [ ] 管理后台
- [ ] 数据统计分析
- [ ] 内容审核系统
- [ ] 敏感词过滤
- [ ] 消息审核

## 贡献指南

欢迎提交Issue和Pull Request！

## 许可证

MIT License

## 联系方式

- 项目地址: https://github.com/your-repo/livechat
- 问题反馈: 提交 Issue
- 邮箱: your-email@example.com
