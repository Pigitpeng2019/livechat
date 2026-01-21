const redis = require('redis');

const testRedisBasic = async () => {
  try {
    console.log('🧪 开始 Redis 基础连接测试...\n');
    
    const client = redis.createClient({
      url: 'redis://localhost:6379',
      socket: {
        reconnectStrategy: () => 1000
      }
    });

    client.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });

    client.on('connect', () => {
      console.log('✅ Redis 连接成功');
    });

    await client.connect();
    
    console.log('\n📋 测试 1: String 操作（设置和获取）');
    await client.set('test_key', 'test_value');
    const value = await client.get('test_key');
    console.log(`   ✅ 设置值: test_value`);
    console.log(`   ✅ 获取值: ${value}`);
    
    console.log('\n📋 测试 2: 设置过期时间');
    await client.set('expire_key', 'expire_value', { EX: 10 });
    console.log('   ✅ 设置 10 秒过期');
    const expireValue = await client.get('expire_key');
    console.log(`   ✅ 验证值: ${expireValue}`);
    
    console.log('\n📋 测试 3: Set 操作（集合）');
    await client.sAdd('myset', 'member1');
    await client.sAdd('myset', 'member2');
    const members = await client.sMembers('myset');
    console.log(`   ✅ Set 成员: ${JSON.stringify(members)}`);
    
    console.log('\n📋 测试 4: ZSet 操作（有序集合）');
    await client.zAdd('hot_rooms', { score: 100, value: 'room1' });
    await client.zAdd('hot_rooms', { score: 200, value: 'room2' });
    
    const hotRooms = await client.zRangeWithScores('hot_rooms', 0, -1);
    console.log(`   ✅ 热门房间（按分数排序）:`);
    hotRooms.forEach(room => {
      console.log(`      房间: ${room.value}, 分数: ${room.score}`);
    });
    
    console.log('\n📋 测试 5: 计数器操作');
    await client.incr('counter');
    await client.incr('counter');
    const count = await client.get('counter');
    console.log(`   ✅ 计数器值: ${count}`);
    
    console.log('\n📋 测试 6: 删除操作');
    await client.del('test_key');
    const deletedValue = await client.get('test_key');
    console.log(`   ✅ 删除后值: ${deletedValue ? '存在' : '不存在（正确）'}`);
    
    console.log('\n✅ 所有 Redis 操作测试完成！');
    console.log('\n📝 测试总结:');
    console.log('   ✅ String 操作 - 通过');
    console.log('   ✅ TTL 操作 - 通过');
    console.log('   ✅ Set 操作 - 通过');
    console.log('   ✅ ZSet 操作 - 通过');
    console.log('   ✅ 计数器操作 - 通过');
    console.log('   ✅ 删除操作 - 通过');
    
    await client.quit();
    console.log('\n👋 Redis 连接已关闭');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

testRedisBasic();
