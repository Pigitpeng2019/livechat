const bcrypt = require('bcrypt');
const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const logger = require('../utils/logger');

class AuthController {
  static async register(req, res) {
    try {
      const { username, password, phone, email, nickname } = req.body;

      if (!username || !password) {
        return res.status(400).json({
          code: 400,
          message: '用户名和密码不能为空',
          data: null
        });
      }

      const existingUser = await User.findByUsername(username);
      if (existingUser) {
        return res.status(400).json({
          code: 400,
          message: '用户名已存在',
          data: null
        });
      }

      if (phone) {
        const existingPhone = await User.findByPhone(phone);
        if (existingPhone) {
          return res.status(400).json({
            code: 400,
            message: '手机号已被注册',
            data: null
          });
        }
      }

      if (email) {
        const existingEmail = await User.findByEmail(email);
        if (existingEmail) {
          return res.status(400).json({
            code: 400,
            message: '邮箱已被注册',
            data: null
          });
        }
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const userId = await User.create({
        username,
        password: hashedPassword,
        phone,
        email,
        nickname: nickname || username
      });

      const user = await User.findById(userId);
      const token = generateToken({ userId: user.id, username: user.username });

      logger.info(`User registered: ${username}`);

      res.status(200).json({
        code: 200,
        message: '注册成功',
        data: {
          userId: user.id,
          username: user.username,
          nickname: user.nickname,
          avatar: user.avatar,
          token
        }
      });
    } catch (error) {
      logger.error('Register error:', error);
      res.status(500).json({
        code: 500,
        message: '注册失败',
        data: null
      });
    }
  }

  static async login(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({
          code: 400,
          message: '用户名和密码不能为空',
          data: null
        });
      }

      const user = await User.findByUsername(username);
      if (!user) {
        return res.status(400).json({
          code: 400,
          message: '用户名或密码错误',
          data: null
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({
          code: 400,
          message: '用户名或密码错误',
          data: null
        });
      }

      if (user.is_banned) {
        return res.status(403).json({
          code: 403,
          message: '账号已被封禁',
          data: null
        });
      }

      const token = generateToken({ userId: user.id, username: user.username });

      logger.info(`User logged in: ${username}`);

      res.status(200).json({
        code: 200,
        message: '登录成功',
        data: {
          userId: user.id,
          username: user.username,
          nickname: user.nickname,
          avatar: user.avatar,
          coins: user.coins,
          level: user.level,
          token
        }
      });
    } catch (error) {
      logger.error('Login error:', error);
      res.status(500).json({
        code: 500,
        message: '登录失败',
        data: null
      });
    }
  }
}

module.exports = AuthController;
