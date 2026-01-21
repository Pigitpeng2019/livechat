CREATE TABLE IF NOT EXISTS ai_recommendation_feedback (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT '用户ID',
  room_id INT NOT NULL COMMENT '直播间ID',
  rating DECIMAL(2,1) DEFAULT 0 COMMENT '评分1-5',
  clicked BOOLEAN DEFAULT FALSE COMMENT '是否点击',
  watched BOOLEAN DEFAULT FALSE COMMENT '是否观看',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  INDEX idx_user (user_id),
  INDEX idx_room (room_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI推荐反馈表';

CREATE TABLE IF NOT EXISTS content_moderation (
  id INT PRIMARY KEY AUTO_INCREMENT,
  content_type ENUM('comment', 'message', 'gift', 'room') NOT NULL COMMENT '内容类型',
  content_id INT NOT NULL COMMENT '内容ID',
  user_id INT NOT NULL COMMENT '用户ID',
  room_id INT COMMENT '直播间ID',
  content TEXT NOT NULL COMMENT '内容',
  status ENUM('pending', 'approved', 'rejected', 'review') DEFAULT 'pending' COMMENT '审核状态',
  reason TEXT COMMENT '原因',
  confidence DECIMAL(3,2) DEFAULT 0 COMMENT 'AI置信度',
  reviewed_by INT COMMENT '审核人ID',
  reviewed_at TIMESTAMP NULL COMMENT '审核时间',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_content (content_type, content_id),
  INDEX idx_user (user_id),
  INDEX idx_room (room_id),
  INDEX idx_status (status),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='内容审核表';
