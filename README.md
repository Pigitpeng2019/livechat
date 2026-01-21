# LiveChat 直播平台

一个功能完整的直播平台，支持前后端分离架构。

## ✨ 功能特性

### 核心功能
- ✅ 用户注册和登录
- ✅ 实时直播功能
- ✅ 视频上传和在线播放
- ✅ 直播回放功能
- ✅ 多人连麦功能
- ✅ 虚拟礼物特效
- ✅ 游戏互动功能
- ✅ 直播带货功能
- ✅ VIP会员系统
- ✅ 打赏排行榜
- ✅ 直播预告功能
- ✅ 直播推荐算法
- ✅ 数据分析平台
- ✅ AI智能推荐
- ✅ 实时翻译
- ✅ 内容审核AI

### 技术栈

#### 后端
- Node.js + Express
- MySQL (数据库)
- Redis (缓存和实时通信)
- Socket.io (WebSocket实时通信)
- JWT (身份验证)
- Multer (文件上传)
- Winston (日志记录)

#### 前端
- Vue 3 + Vite
- Element Plus (UI组件库)
- Axios (HTTP客户端)
- Socket.io-client (实时通信)
- Pinia (状态管理)
- Vue Router (路由管理)

## 🚀 快速开始

### 环境要求
- Node.js >= 16.x
- MySQL >= 8.0
- Redis >= 6.0
- npm >= 8.x

### 安装依赖

#### 后端
```bash
cd server
npm install
```

#### 前端
```bash
cd client
npm install
```

### 配置环境变量

#### 后端 (.env)
```env
# 数据库配置
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=livechat

# Redis配置
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT密钥
JWT_SECRET=your_jwt_secret_key

# 服务器配置
PORT=3000
NODE_ENV=development
```

#### 前端 (.env)
```env
VITE_API_URL=http://localhost:3000
```

### 启动服务

#### 启动后端
```bash
cd server
npm run dev
```

#### 启动前端
```bash
cd client
npm run dev
```

### 数据库初始化

```bash
# 创建数据库
mysql -u root -p < database/schema.sql

# 创建高级功能表
mysql -u root -p < database/schema_advanced.sql
```

## 📁 项目结构

```
livechat/
├── server/                 # 后端服务
│   ├── src/
│   │   ├── config/      # 配置文件
│   │   ├── controllers/ # 控制器
│   │   ├── models/       # 数据模型
│   │   ├── routes/       # 路由
│   │   ├── middleware/   # 中间件
│   │   ├── services/     # 服务层
│   │   ├── utils/        # 工具函数
│   │   └── index.js     # 入口文件
│   ├── database/          # 数据库脚本
│   ├── uploads/          # 上传文件
│   └── package.json
├── client/                # 前端应用
│   ├── src/
│   │   ├── components/  # 组件
│   │   ├── views/       # 页面
│   │   ├── store/       # 状态管理
│   │   ├── router/      # 路由
│   │   └── main.js     # 入口文件
│   ├── public/           # 静态资源
│   └── package.json
├── README.md             # 项目说明
└── .gitignore          # Git忽略文件
```

## 🔧 开发指南

### 添加新功能

1. **后端开发流程：**
   - 创建数据模型 (`src/models/`)
   - 创建控制器 (`src/controllers/`)
   - 创建路由 (`src/routes/`)
   - 更新路由索引 (`src/routes/index.js`)
   - 创建数据库表（如需要）

2. **前端开发流程：**
   - 创建组件 (`src/components/`)
   - 创建页面 (`src/views/`)
   - 添加路由 (`src/router/index.js`)
   - 集成到主页面

### 权限控制

系统实现了完整的权限控制机制：

**主播权限 (isHost = true):**
- ✅ 开始直播
- ✅ 上传视频
- ✅ 开始游戏（幸运抽奖/答题挑战）
- ✅ 管理多人连麦
- ✅ 管理直播带货
- ✅ 查看数据分析

**观众权限 (isHost = false):**
- ✅ 参与游戏
- ✅ 发送礼物
- ✅ 发送弹幕
- ✅ 关注主播
- ✅ 查看直播带货
- ✅ 查看排行榜
- ❌ 不能开始直播
- ❌ 不能上传视频
- ❌ 不能开始游戏

## 📊 API 文档

### 认证相关
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 直播间相关
- `GET /api/room` - 获取直播间列表
- `POST /api/room` - 创建直播间
- `GET /api/room/:id` - 获取直播间详情
- `POST /api/room/:id/start` - 开始直播
- `POST /api/room/:id/end` - 结束直播

### 视频相关
- `POST /api/video/upload` - 上传视频
- `GET /api/video/room/:roomId` - 获取直播间视频列表
- `GET /api/video/:id` - 获取视频详情

### 礼物相关
- `GET /api/gift` - 获取礼物列表
- `POST /api/gift/send` - 发送礼物

### 多人连麦相关
- `POST /api/multiuser/rooms/:roomId/join` - 加入连麦
- `DELETE /api/multiuser/rooms/:roomId/leave` - 离开连麦
- `GET /api/multiuser/rooms/:roomId/participants` - 获取参与者列表

### 直播带货相关
- `POST /api/shop/rooms/:roomId/products` - 创建商品
- `GET /api/shop/rooms/:roomId/products` - 获取商品列表
- `POST /api/shop/rooms/:roomId/products/:productId/orders` - 创建订单

### VIP会员相关
- `GET /api/vip/levels` - 获取等级列表
- `POST /api/vip/subscribe` - 订阅VIP
- `GET /api/vip/my/subscription` - 获取我的订阅

### 排行榜相关
- `GET /api/leaderboard/` - 获取排行榜
- `GET /api/leaderboard/top/gifters` - 获取送礼榜
- `GET /api/leaderboard/top/viewers` - 获取观看榜
- `GET /api/leaderboard/top/earners` - 获取收益榜

### 直播预告相关
- `POST /api/schedule/` - 创建预告
- `GET /api/schedule/` - 获取预告列表
- `POST /api/schedule/:id/reminder` - 设置提醒

### 推荐相关
- `GET /api/recommendation/` - 获取推荐列表
- `GET /api/recommendation/rooms/:roomId/similar` - 获取相似直播间

### 数据分析相关
- `GET /api/analytics/rooms/:roomId` - 获取直播间分析
- `GET /api/analytics/rooms/:roomId/trends` - 获取趋势数据
- `GET /api/analytics/top/rooms` - 获取热门直播间

### AI推荐相关
- `GET /api/ai-recommendation/` - 获取AI推荐
- `POST /api/ai-recommendation/feedback` - 提交推荐反馈
- `POST /api/ai-recommendation/train` - 训练模型

### 翻译相关
- `POST /api/translation/translate` - 翻译文本
- `GET /api/translation/languages` - 获取支持的语言列表

### 内容审核相关
- `POST /api/content-moderation/` - 创建审核记录
- `GET /api/content-moderation/pending` - 获取待审核记录
- `GET /api/content-moderation/stats` - 获取审核统计

## 📝 部署指南

### 生产环境部署

1. **环境配置：**
   ```bash
   NODE_ENV=production
   PORT=3000
   DB_HOST=your_database_host
   DB_USER=your_database_user
   DB_PASSWORD=your_database_password
   DB_NAME=livechat
   REDIS_HOST=your_redis_host
   REDIS_PORT=6379
   ```

2. **构建前端：**
   ```bash
   cd client
   npm run build
   ```

3. **启动服务：**
   ```bash
   # 后端
   cd server
   npm start
   
   # 前端（使用Nginx等Web服务器）
   # 将 client/dist 目录部署到Web服务器
   ```

## 🔒 安全注意事项

1. **环境变量：**
   - 不要将 `.env` 文件提交到版本控制
   - 在生产环境中使用环境变量或密钥管理服务

2. **数据库安全：**
   - 使用强密码
   - 限制数据库用户权限
   - 定期备份数据库

3. **API安全：**
   - 所有API端点都使用JWT认证
   - 实施速率限制
   - 输入验证和清理
   - HTTPS传输

4. **文件上传安全：**
   - 限制文件类型和大小
   - 验证文件内容
   - 使用安全的存储路径

## 🐛 故障排除

### 常见问题

1. **数据库连接失败：**
   - 检查MySQL服务是否运行
   - 验证数据库配置
   - 检查防火墙设置

2. **Redis连接失败：**
   - 检查Redis服务是否运行
   - 验证Redis配置
   - 检查端口是否被占用

3. **前端编译错误：**
   - 清除 `node_modules` 并重新安装
   - 检查Node.js版本是否兼容
   - 查看浏览器控制台错误信息

4. **WebSocket连接失败：**
   - 检查Socket.io服务是否运行
   - 验证WebSocket URL配置
   - 检查防火墙设置

## 📄 许可证

MIT License

## 👥 贡献指南

欢迎贡献！请遵循以下步骤：

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📞 联系方式

如有问题或建议，请通过以下方式联系：

- 提交 Issue
- 发送邮件
- 参与讨论

## 🙏 致谢

感谢所有贡献者的支持！

---

**项目已完成所有计划功能，可以开始使用和测试！**
