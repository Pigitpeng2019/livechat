const redis = require('redis');

const testSetRoomUsers = async () => {
  try {
    console.log('🧪 开始 setRoomUsers 测试...\n');
    
    const client = redis.createClient({
      url: 'redis://localhost:6379',
      socket: {
        reconnectStrategy: () => 1000
      }
    });

    await client.connect();
    console.log('✅ Redis 连接成功\n');
    
    console.log('📋 测试 1: 使用循环添加用户（数字）');
    const key = 'test:room:users';
    await client.del(key);
    
    const userIds = [1, 2, 3, 4, 5];
    for (const userId of userIds) {
      await client.sAdd(key, String(userId));
      console.log(`   ✅ 添加用户 ${userId}`);
    }
    
    const members = await client.sMembers(key);
    console.log(`   ✅ 所有用户: ${JSON.stringify(members)}`);
    
    console.log('\n📋 测试 2: 使用循环添加用户（字符串）');
    const key2 = 'test:room:users2';
    await client.del(key2);
    
    const userIds2 = ['user1', 'user2', 'user3'];
    for (const userId of userIds2) {
      await client.sAdd(key2, userId);
      console.log(`   ✅ 添加用户 ${userId}`);
    }
    
    const members2 = await client.sMembers(key2);
    console.log(`   ✅ 所有用户: ${JSON.stringify(members2)}`);
    
    console.log('\n✅ 所有 setRoomUsers 测试完成！');
    
    await client.quit();
    console.log('\n👋 Redis 连接已关闭');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

testSetRoomUsers();
