const redis = require('redis');

const testRedisAPI = async () => {
  try {
    console.log('🧪 开始 Redis API 测试...\n');
    
    const client = redis.createClient({
      url: 'redis://localhost:6379',
      socket: {
        reconnectStrategy: () => 1000
      }
    });

    await client.connect();
    console.log('✅ Redis 连接成功\n');
    
    console.log('📋 测试 1: setEx API');
    await client.setEx('test:expire', 10, 'value1');
    const val1 = await client.get('test:expire');
    console.log(`   ✅ setEx 结果: ${val1}`);
    
    console.log('\n📋 测试 2: set API with options');
    await client.set('test:set', 'value2', { EX: 10 });
    const val2 = await client.get('test:set');
    console.log(`   ✅ set with options 结果: ${val2}`);
    
    console.log('\n📋 测试 3: expire API');
    await client.set('test:expire2', 'value3');
    await client.expire('test:expire2', 10);
    const val3 = await client.get('test:expire2');
    console.log(`   ✅ expire 结果: ${val3}`);
    
    console.log('\n📋 测试 4: sAdd API');
    await client.sAdd('test:set', 'member1');
    await client.sAdd('test:set', 'member2');
    const members = await client.sMembers('test:set');
    console.log(`   ✅ sAdd 结果: ${JSON.stringify(members)}`);
    
    console.log('\n📋 测试 5: zAdd API');
    await client.zAdd('test:zset', { score: 100, value: 'room1' });
    await client.zAdd('test:zset', { score: 200, value: 'room2' });
    
    const hotRooms = await client.zRangeWithScores('test:zset', 0, -1);
    console.log(`   ✅ zAdd 结果:`);
    hotRooms.forEach(room => {
      console.log(`      ${room.value}: ${room.score}`);
    });
    
    console.log('\n📋 测试 6: incr API');
    await client.incr('test:counter');
    await client.incr('test:counter');
    const count = await client.get('test:counter');
    console.log(`   ✅ incr 结果: ${count}`);
    
    console.log('\n✅ 所有 Redis API 测试完成！');
    
    await client.quit();
    console.log('\n👋 Redis 连接已关闭');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

testRedisAPI();
