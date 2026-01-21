CREATE TABLE IF NOT EXISTS live_replays (
  id INT PRIMARY KEY AUTO_INCREMENT,
  room_id INT NOT NULL COMMENT '直播间ID',
  host_id INT NOT NULL COMMENT '主播ID',
  title VARCHAR(100) NOT NULL COMMENT '回放标题',
  cover VARCHAR(255) COMMENT '封面图URL',
  video_url VARCHAR(255) NOT NULL COMMENT '视频URL',
  duration INT COMMENT '视频时长(秒)',
  viewer_count INT DEFAULT 0 COMMENT '观看人数',
  like_count INT DEFAULT 0 COMMENT '点赞数',
  comment_count INT DEFAULT 0 COMMENT '评论数',
  status ENUM('processing', 'ready', 'deleted') DEFAULT 'processing' COMMENT '状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  FOREIGN KEY (host_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_room (room_id),
  INDEX idx_host (host_id),
  INDEX idx_status (status),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='直播回放表';

CREATE TABLE IF NOT EXISTS replay_comments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  replay_id INT NOT NULL COMMENT '回放ID',
  user_id INT NOT NULL COMMENT '用户ID',
  comment TEXT NOT NULL COMMENT '评论内容',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  FOREIGN KEY (replay_id) REFERENCES live_replays(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_replay (replay_id),
  INDEX idx_user (user_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='回放评论表';

CREATE TABLE IF NOT EXISTS multi_user_rooms (
  id INT PRIMARY KEY AUTO_INCREMENT,
  room_id INT NOT NULL COMMENT '直播间ID',
  user_id INT NOT NULL COMMENT '连麦用户ID',
  role ENUM('host', 'guest') DEFAULT 'guest' COMMENT '角色',
  is_muted BOOLEAN DEFAULT FALSE COMMENT '是否静音',
  is_video_on BOOLEAN DEFAULT TRUE COMMENT '是否开启视频',
  is_audio_on BOOLEAN DEFAULT TRUE COMMENT '是否开启音频',
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '加入时间',
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_room_user (room_id, user_id),
  INDEX idx_room (room_id),
  INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='多人连麦表';

CREATE TABLE IF NOT EXISTS products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  room_id INT NOT NULL COMMENT '直播间ID',
  name VARCHAR(100) NOT NULL COMMENT '商品名称',
  description TEXT COMMENT '商品描述',
  image VARCHAR(255) COMMENT '商品图片URL',
  price DECIMAL(10,2) NOT NULL COMMENT '商品价格',
  stock INT DEFAULT 0 COMMENT '库存',
  sales INT DEFAULT 0 COMMENT '销量',
  link VARCHAR(255) COMMENT '商品链接',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否上架',
  sort_order INT DEFAULT 0 COMMENT '排序',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  INDEX idx_room (room_id),
  INDEX idx_active (is_active),
  INDEX idx_sort (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='直播带货商品表';

CREATE TABLE IF NOT EXISTS orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  room_id INT NOT NULL COMMENT '直播间ID',
  product_id INT NOT NULL COMMENT '商品ID',
  user_id INT NOT NULL COMMENT '购买用户ID',
  quantity INT DEFAULT 1 COMMENT '购买数量',
  total_price DECIMAL(10,2) NOT NULL COMMENT '总价格',
  status ENUM('pending', 'paid', 'shipped', 'completed', 'cancelled') DEFAULT 'pending' COMMENT '订单状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_room (room_id),
  INDEX idx_product (product_id),
  INDEX idx_user (user_id),
  INDEX idx_status (status),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

CREATE TABLE IF NOT EXISTS user_levels (
  id INT PRIMARY KEY AUTO_INCREMENT,
  level INT NOT NULL COMMENT '等级',
  name VARCHAR(50) NOT NULL COMMENT '等级名称',
  icon VARCHAR(255) COMMENT '等级图标',
  exp_required INT NOT NULL COMMENT '所需经验值',
  benefits TEXT COMMENT '权益描述',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  UNIQUE KEY unique_level (level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户等级表';

CREATE TABLE IF NOT EXISTS vip_subscriptions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT '用户ID',
  level ENUM('month', 'quarter', 'year') NOT NULL COMMENT '订阅等级',
  start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '开始时间',
  end_date TIMESTAMP NOT NULL COMMENT '结束时间',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否激活',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user (user_id),
  INDEX idx_active (is_active),
  INDEX idx_end_date (end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='VIP订阅表';

CREATE TABLE IF NOT EXISTS leaderboards (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT '用户ID',
  type ENUM('gift', 'viewer', 'income') NOT NULL COMMENT '排行榜类型',
  score INT DEFAULT 0 COMMENT '分数',
  period ENUM('daily', 'weekly', 'monthly') DEFAULT 'daily' COMMENT '周期',
  `rank` INT COMMENT '排名',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_type (type),
  INDEX idx_period (period),
  INDEX idx_score (score),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='排行榜表';

CREATE TABLE IF NOT EXISTS schedules (
  id INT PRIMARY KEY AUTO_INCREMENT,
  host_id INT NOT NULL COMMENT '主播ID',
  title VARCHAR(100) NOT NULL COMMENT '预告标题',
  description TEXT COMMENT '预告描述',
  cover VARCHAR(255) COMMENT '封面图URL',
  scheduled_time TIMESTAMP NOT NULL COMMENT '预约时间',
  category VARCHAR(50) COMMENT '分类',
  is_reminded BOOLEAN DEFAULT FALSE COMMENT '是否已提醒',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (host_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_host (host_id),
  INDEX idx_scheduled (scheduled_time),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='直播预告表';

CREATE TABLE IF NOT EXISTS schedule_reminders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  schedule_id INT NOT NULL COMMENT '预告ID',
  user_id INT NOT NULL COMMENT '用户ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '提醒时间',
  FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_schedule_user (schedule_id, user_id),
  INDEX idx_schedule (schedule_id),
  INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预告提醒表';

CREATE TABLE IF NOT EXISTS analytics (
  id INT PRIMARY KEY AUTO_INCREMENT,
  room_id INT NOT NULL COMMENT '直播间ID',
  host_id INT NOT NULL COMMENT '主播ID',
  type ENUM('viewer', 'gift', 'comment', 'share', 'follow') NOT NULL COMMENT '数据类型',
  count INT DEFAULT 0 COMMENT '数量',
  amount DECIMAL(10,2) DEFAULT 0 COMMENT '金额',
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '记录时间',
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  FOREIGN KEY (host_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_room (room_id),
  INDEX idx_host (host_id),
  INDEX idx_type (type),
  INDEX idx_recorded (recorded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据分析表';
