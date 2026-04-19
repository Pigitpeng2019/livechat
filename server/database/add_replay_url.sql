-- 添加 replay_url 字段到 rooms 表
ALTER TABLE rooms ADD COLUMN replay_url VARCHAR(255) COMMENT '回放视频地址' AFTER stream_url;
