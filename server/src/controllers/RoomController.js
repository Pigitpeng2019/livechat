const Room = require('../models/Room');
const User = require('../models/User');
const logger = require('../utils/logger');

class RoomController {
  static async create(req, res) {
    try {
      const userId = req.user.userId;
      const { title, cover, category, is_private, password } = req.body;

      if (!title) {
        return res.status(400).json({
          code: 400,
          message: '直播标题不能为空',
          data: null
        });
      }

      const existingRoom = await Room.findByHostId(userId);
      if (existingRoom) {
        return res.status(400).json({
          code: 400,
          message: '您已有正在进行的直播',
          data: null
        });
      }

      const roomId = await Room.create({
        host_id: userId,
        title,
        cover,
        category,
        is_private: is_private || false,
        password
      });

      const room = await Room.findById(roomId);

      logger.info(`Room created: ${roomId} by user ${userId}`);

      res.status(200).json({
        code: 200,
        message: '创建成功',
        data: room
      });
    } catch (error) {
      logger.error('Create room error:', error);
      res.status(500).json({
        code: 500,
        message: '创建失败',
        data: null
      });
    }
  }

  static async getRoomList(req, res) {
    try {
      const { page = 1, limit = 20, category } = req.query;

      const rooms = await Room.findAll({ page, limit, category });

      res.status(200).json({
        code: 200,
        message: 'success',
        data: {
          list: rooms,
          page: parseInt(page),
          limit: parseInt(limit)
        }
      });
    } catch (error) {
      logger.error('Get room list error:', error);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  static async getRoomById(req, res) {
    try {
      const { id } = req.params;
      const room = await Room.findById(id);

      if (!room) {
        return res.status(404).json({
          code: 404,
          message: '直播间不存在',
          data: null
        });
      }

      const host = await User.findById(room.host_id);
      room.host = {
        id: host.id,
        username: host.username,
        nickname: host.nickname,
        avatar: host.avatar
      };

      res.status(200).json({
        code: 200,
        message: 'success',
        data: room
      });
    } catch (error) {
      logger.error('Get room by id error:', error);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  static async startLive(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const { stream_url } = req.body;

      const room = await Room.findById(id);
      if (!room) {
        return res.status(404).json({
          code: 404,
          message: '直播间不存在',
          data: null
        });
      }

      if (room.host_id !== userId) {
        return res.status(403).json({
          code: 403,
          message: '无权限操作',
          data: null
        });
      }

      await Room.startLive(id, stream_url);

      logger.info(`Room started: ${id} by user ${userId}`);

      res.status(200).json({
        code: 200,
        message: '直播开始',
        data: { room_id: id, stream_url }
      });
    } catch (error) {
      logger.error('Start live error:', error);
      res.status(500).json({
        code: 500,
        message: '开始直播失败',
        data: null
      });
    }
  }

  static async endLive(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const room = await Room.findById(id);
      if (!room) {
        return res.status(404).json({
          code: 404,
          message: '直播间不存在',
          data: null
        });
      }

      if (room.host_id !== userId) {
        return res.status(403).json({
          code: 403,
          message: '无权限操作',
          data: null
        });
      }

      await Room.endLive(id);

      logger.info(`Room ended: ${id} by user ${userId}`);

      res.status(200).json({
        code: 200,
        message: '直播结束',
        data: {
          room_id: id,
          total_views: room.total_views,
          gift_income: room.gift_income
        }
      });
    } catch (error) {
      logger.error('End live error:', error);
      res.status(500).json({
        code: 500,
        message: '结束直播失败',
        data: null
      });
    }
  }

  static async getHotRooms(req, res) {
    try {
      const { limit = 10 } = req.query;

      const rooms = await Room.getHotRooms(parseInt(limit));

      for (const room of rooms) {
        const host = await User.findById(room.host_id);
        room.host = {
          id: host.id,
          username: host.username,
          nickname: host.nickname,
          avatar: host.avatar
        };
      }

      res.status(200).json({
        code: 200,
        message: 'success',
        data: rooms
      });
    } catch (error) {
      logger.error('Get hot rooms error:', error);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  static async searchRooms(req, res) {
    try {
      const { keyword, page = 1, limit = 20 } = req.query;

      if (!keyword) {
        return res.status(400).json({
          code: 400,
          message: '搜索关键词不能为空',
          data: null
        });
      }

      const rooms = await Room.search(keyword, { page, limit });

      res.status(200).json({
        code: 200,
        message: 'success',
        data: {
          list: rooms,
          page: parseInt(page),
          limit: parseInt(limit)
        }
      });
    } catch (error) {
      logger.error('Search rooms error:', error);
      res.status(500).json({
        code: 500,
        message: '搜索失败',
        data: null
      });
    }
  }
}

module.exports = RoomController;
