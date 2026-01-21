const { verifyToken } = require('../utils/jwt');
const logger = require('../utils/logger');

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        code: 401,
        message: '未提供认证token',
        data: null
      });
    }
    
    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return res.status(401).json({
        code: 401,
        message: 'Token无效或已过期',
        data: null
      });
    }
    
    req.user = decoded;
    next();
  } catch (error) {
    logger.error('Auth middleware error:', error);
    return res.status(401).json({
      code: 401,
      message: '认证失败',
      data: null
    });
  }
};

module.exports = authMiddleware;
