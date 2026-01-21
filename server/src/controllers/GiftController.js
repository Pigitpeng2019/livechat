const Gift = require('../models/Gift');
const User = require('../models/User');
const Room = require('../models/Room');
const logger = require('../utils/logger');

class GiftController {
  static async getGiftList(req, res) {
    try {
      const gifts = await Gift.findAll(true);

      res.status(200).json({
        code: 200,
        message: 'success',
        data: gifts
      });
    } catch (error) {
      logger.error('Get gift list error:', error);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  static async sendGift(req, res) {
    try {
      const userId = req.user.userId;
      const { room_id, gift_id, count = 1 } = req.body;

      if (!room_id || !gift_id) {
        return res.status(400).json({
          code: 400,
          message: '参数不完整',
          data: null
        });
      }

      const user = await User.findById(userId);
      const gift = await Gift.findById(gift_id);
      const room = await Room.findById(room_id);

      if (!gift) {
        return res.status(404).json({
          code: 404,
          message: '礼物不存在',
          data: null
        });
      }

      if (!room) {
        return res.status(404).json({
          code: 404,
          message: '直播间不存在',
          data: null
        });
      }

      const totalCoins = gift.price * count;

      if (user.coins < totalCoins) {
        return res.status(400).json({
          code: 400,
          message: '金币不足',
          data: null
        });
      }

      await User.updateCoins(userId, user.coins - totalCoins);
      await Room.addGiftIncome(room_id, totalCoins);

      const recordId = await Gift.createRecord({
        room_id,
        sender_id: userId,
        receiver_id: room.host_id,
        gift_id,
        count,
        total_coins: totalCoins
      });

      const record = await Gift.getRecordsByRoom(room_id, 1);
      const newRecord = record[0];

      logger.info(`Gift sent: user ${userId} sent ${count} ${gift.name} to room ${room_id}`);

      res.status(200).json({
        code: 200,
        message: '发送成功',
        data: {
          record: newRecord,
          sender_coins: user.coins - totalCoins
        }
      });
    } catch (error) {
      logger.error('Send gift error:', error);
      res.status(500).json({
        code: 500,
        message: '发送失败',
        data: null
      });
    }
  }

  static async getGiftRecords(req, res) {
    try {
      const { room_id } = req.params;
      const { limit = 20 } = req.query;

      const records = await Gift.getRecordsByRoom(room_id, parseInt(limit));

      res.status(200).json({
        code: 200,
        message: 'success',
        data: records
      });
    } catch (error) {
      logger.error('Get gift records error:', error);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }
}

module.exports = GiftController;
