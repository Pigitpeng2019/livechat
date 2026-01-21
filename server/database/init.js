const db = require('../src/config/database');
const bcrypt = require('bcrypt');

async function init() {
  try {
    console.log('开始初始化数据...');

    const hashedPassword = await bcrypt.hash('123456', 10);

    await db.execute(`
      INSERT INTO users (username, password, nickname, avatar, coins, level, exp)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, ['admin', hashedPassword, '管理员', 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin', 10000, 10, 5000]);

    await db.execute(`
      INSERT INTO users (username, password, nickname, avatar, coins, level, exp)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, ['testuser', hashedPassword, '测试用户', 'https://api.dicebear.com/7.x/avataaars/svg?seed=testuser', 1000, 5, 2000]);

    await db.execute(`
      INSERT INTO categories (name, icon, sort_order)
      VALUES (?, ?, ?)
    `, ['游戏', '🎮', 1]);

    await db.execute(`
      INSERT INTO categories (name, icon, sort_order)
      VALUES (?, ?, ?)
    `, ['聊天', '💬', 2]);

    await db.execute(`
      INSERT INTO categories (name, icon, sort_order)
      VALUES (?, ?, ?)
    `, ['音乐', '🎵', 3]);

    await db.execute(`
      INSERT INTO categories (name, icon, sort_order)
      VALUES (?, ?, ?)
    `, ['舞蹈', '💃', 4]);

    await db.execute(`
      INSERT INTO gifts (name, icon, price, sort_order)
      VALUES (?, ?, ?, ?)
    `, ['玫瑰', '🌹', 10, 1]);

    await db.execute(`
      INSERT INTO gifts (name, icon, price, sort_order)
      VALUES (?, ?, ?, ?)
    `, ['爱心', '❤️', 20, 2]);

    await db.execute(`
      INSERT INTO gifts (name, icon, price, sort_order)
      VALUES (?, ?, ?, ?)
    `, ['钻石', '💎', 100, 3]);

    await db.execute(`
      INSERT INTO gifts (name, icon, price, sort_order)
      VALUES (?, ?, ?, ?)
    `, ['火箭', '🚀', 500, 4]);

    await db.execute(`
      INSERT INTO gifts (name, icon, price, sort_order)
      VALUES (?, ?, ?, ?)
    `, ['跑车', '🏎️', 1000, 5]);

    await db.execute(`
      INSERT INTO sensitive_words (word, replacement)
      VALUES (?, ?)
    `, ['傻逼', '***']);

    await db.execute(`
      INSERT INTO sensitive_words (word, replacement)
      VALUES (?, ?)
    `, ['死', '***']);

    console.log('数据初始化完成！');
    process.exit(0);
  } catch (error) {
    console.error('初始化失败:', error);
    process.exit(1);
  }
}

init();
