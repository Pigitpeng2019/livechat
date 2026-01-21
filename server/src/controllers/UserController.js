const User = require('../models/User');
const logger = require('../utils/logger');

class UserController {
  static async getProfile(req, res) {
    try {
      const userId = req.user.userId;
      const user = await User.findById(userId);

      if (!user) {
        return res.status(404).json({
          code: 404,
          message: '用户不存在',
          data: null
        });
      }

      res.status(200).json({
        code: 200,
        message: 'success',
        data: user
      });
    } catch (error) {
      logger.error('Get profile error:', error);
      res.status(500).json({
        code: 500,
        message: '获取用户信息失败',
        data: null
      });
    }
  }

  static async updateProfile(req, res) {
    try {
      const userId = req.user.userId;
      const { avatar, nickname, bio, gender, birthday } = req.body;

      await User.updateProfile(userId, {
        avatar,
        nickname,
        bio,
        gender,
        birthday
      });

      const user = await User.findById(userId);

      res.status(200).json({
        code: 200,
        message: '更新成功',
        data: user
      });
    } catch (error) {
      logger.error('Update profile error:', error);
      res.status(500).json({
        code: 500,
        message: '更新失败',
        data: null
      });
    }
  }

  static async getUserById(req, res) {
    try {
      const { id } = req.params;
      const user = await User.findById(id);

      if (!user) {
        return res.status(404).json({
          code: 404,
          message: '用户不存在',
          data: null
        });
      }

      res.status(200).json({
        code: 200,
        message: 'success',
        data: user
      });
    } catch (error) {
      logger.error('Get user by id error:', error);
      res.status(500).json({
        code: 500,
        message: '获取用户信息失败',
        data: null
      });
    }
  }
}

module.exports = UserController;
