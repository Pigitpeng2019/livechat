const { getRedisClient } = require('../config/redis');
const { logger } = require('../utils/logger');

const setSession = async (token, userId, expireSeconds = 604800) => {
  try {
    const client = getRedisClient();
    const key = `session:${token}`;
    const value = JSON.stringify({ userId, createdAt: Date.now() });
    await client.setEx(key, expireSeconds, value);
    return true;
  } catch (error) {
    logger.error('Set session error:', error);
    return false;
  }
};

const getSession = async (token) => {
  try {
    const client = getRedisClient();
    const key = `session:${token}`;
    const value = await client.get(key);
    if (!value) return null;
    return JSON.parse(value);
  } catch (error) {
    logger.error('Get session error:', error);
    return null;
  }
};

const deleteSession = async (token) => {
  try {
    const client = getRedisClient();
    const key = `session:${token}`;
    await client.del(key);
    return true;
  } catch (error) {
    logger.error('Delete session error:', error);
    return false;
  }
};

const setRoomUsers = async (roomId, userIds) => {
  try {
    const client = getRedisClient();
    const key = `room:${roomId}:users`;
    await client.del(key);
    for (const userId of userIds) {
      await client.sAdd(key, String(userId));
    }
    return true;
  } catch (error) {
    logger.error('Set room users error:', error);
    return false;
  }
};

const getRoomUsers = async (roomId) => {
  try {
    const client = getRedisClient();
    const key = `room:${roomId}:users`;
    const members = await client.sMembers(key);
    return members || [];
  } catch (error) {
    logger.error('Get room users error:', error);
    return [];
  }
};

const addRoomUser = async (roomId, userId) => {
  try {
    const client = getRedisClient();
    const key = `room:${roomId}:users`;
    await client.sAdd(key, String(userId));
    return true;
  } catch (error) {
    logger.error('Add room user error:', error);
    return false;
  }
};

const removeRoomUser = async (roomId, userId) => {
  try {
    const client = getRedisClient();
    const key = `room:${roomId}:users`;
    await client.sRem(key, String(userId));
    return true;
  } catch (error) {
    logger.error('Remove room user error:', error);
    return false;
  }
};

const setViewerCount = async (roomId, count, expireSeconds = 3600) => {
  try {
    const client = getRedisClient();
    const key = `room:${roomId}:viewer_count`;
    await client.set(key, count, { EX: expireSeconds });
    return true;
  } catch (error) {
    logger.error('Set viewer count error:', error);
    return false;
  }
};

const getViewerCount = async (roomId) => {
  try {
    const client = getRedisClient();
    const key = `room:${roomId}:viewer_count`;
    const count = await client.get(key);
    return count ? parseInt(count) : 0;
  } catch (error) {
    logger.error('Get viewer count error:', error);
    return 0;
  }
};

const incrementViewerCount = async (roomId) => {
  try {
    const client = getRedisClient();
    const key = `room:${roomId}:viewer_count`;
    const count = await client.incr(key);
    await client.expire(key, 3600);
    return count;
  } catch (error) {
    logger.error('Increment viewer count error:', error);
    return 0;
  }
};

const decrementViewerCount = async (roomId) => {
  try {
    const client = getRedisClient();
    const key = `room:${roomId}:viewer_count`;
    const count = await client.decr(key);
    return count;
  } catch (error) {
    logger.error('Decrement viewer count error:', error);
    return 0;
  }
};

const setLikeCount = async (roomId, count, expireSeconds = 3600) => {
  try {
    const client = getRedisClient();
    const key = `room:${roomId}:like_count`;
    await client.setEx(key, expireSeconds, count);
    return true;
  } catch (error) {
    logger.error('Set like count error:', error);
    return false;
  }
};

const getLikeCount = async (roomId) => {
  try {
    const client = getRedisClient();
    const key = `room:${roomId}:like_count`;
    const count = await client.get(key);
    return count ? parseInt(count) : 0;
  } catch (error) {
    logger.error('Get like count error:', error);
    return 0;
  }
};

const incrementLikeCount = async (roomId) => {
  try {
    const client = getRedisClient();
    const key = `room:${roomId}:like_count`;
    const count = await client.incr(key);
    await client.expire(key, 3600);
    return count;
  } catch (error) {
    logger.error('Increment like count error:', error);
    return 0;
  }
};

const setUserCoins = async (userId, coins, expireSeconds = 3600) => {
  try {
    const client = getRedisClient();
    const key = `user:${userId}:coins`;
    await client.setEx(key, expireSeconds, coins);
    return true;
  } catch (error) {
    logger.error('Set user coins error:', error);
    return false;
  }
};

const getUserCoins = async (userId) => {
  try {
    const client = getRedisClient();
    const key = `user:${userId}:coins`;
    const coins = await client.get(key);
    return coins ? parseInt(coins) : 0;
  } catch (error) {
    logger.error('Get user coins error:', error);
    return 0;
  }
};

const addHotRoom = async (roomId, viewerCount, expireSeconds = 600) => {
  try {
    const client = getRedisClient();
    const key = 'hot_rooms';
    await client.zAdd(key, { score: viewerCount, value: roomId });
    await client.expire(key, expireSeconds);
    return true;
  } catch (error) {
    logger.error('Add hot room error:', error);
    return false;
  }
};

const getHotRooms = async (limit = 10) => {
  try {
    const client = getRedisClient();
    const key = 'hot_rooms';
    const rooms = await client.zRevRange(key, 0, limit - 1, { withScores: true });
    return rooms.map(room => ({
      roomId: room.value,
      viewerCount: room.score
    }));
  } catch (error) {
    logger.error('Get hot rooms error:', error);
    return [];
  }
};

const setRoomStatus = async (roomId, status, expireSeconds = 86400) => {
  try {
    const client = getRedisClient();
    const key = `room:${roomId}:status`;
    const value = JSON.stringify({ status, viewerCount: 0, startedAt: Date.now() });
    await client.setEx(key, expireSeconds, value);
    return true;
  } catch (error) {
    logger.error('Set room status error:', error);
    return false;
  }
};

const getRoomStatus = async (roomId) => {
  try {
    const client = getRedisClient();
    const key = `room:${roomId}:status`;
    const value = await client.get(key);
    if (!value) return null;
    return JSON.parse(value);
  } catch (error) {
    logger.error('Get room status error:', error);
    return null;
  }
};

const deleteRoomStatus = async (roomId) => {
  try {
    const client = getRedisClient();
    const key = `room:${roomId}:status`;
    await client.del(key);
    return true;
  } catch (error) {
    logger.error('Delete room status error:', error);
    return false;
  }
};

module.exports = {
  setSession,
  getSession,
  deleteSession,
  setRoomUsers,
  getRoomUsers,
  addRoomUser,
  removeRoomUser,
  setViewerCount,
  getViewerCount,
  incrementViewerCount,
  decrementViewerCount,
  setLikeCount,
  getLikeCount,
  incrementLikeCount,
  setUserCoins,
  getUserCoins,
  addHotRoom,
  getHotRooms,
  setRoomStatus,
  getRoomStatus,
  deleteRoomStatus
};
