const redis = require('redis');

const testSAdd = async () => {
  try {
    console.log('🧪 开始 Redis sAdd 扩展操作测试...\n');
    
    const client = redis.createClient({
      url: 'redis://localhost:6379',
      socket: {
        reconnectStrategy: () => 1000
      }
    });

    await client.connect();
    console.log('✅ Redis 连接成功\n');
    
    console.log('📋 测试 1: sAdd 传递数组');
    const key1 = 'test:set1';
    await client.del(key1);
    await client.sAdd(key1, ['a', 'b', 'c']);
    const members1 = await client.sMembers(key1);
    console.log(`   ✅ 传递数组: ${JSON.stringify(members1)}`);
    
    console.log('\n📋 测试 2: sAdd 传递多个参数');
    const key2 = 'test:set2';
    await client.del(key2);
    await client.sAdd(key2, 'x', 'y', 'z');
    const members2 = await client.sMembers(key2);
    console.log(`   ✅ 传递多个参数: ${JSON.stringify(members2)}`);
    
    console.log('\n📋 测试 3: sAdd 传递展开的数组');
    const key3 = 'test:set3';
    await client.del(key3);
    const arr3 = ['d', 'e', 'f'];
    await client.sAdd(key3, ...arr3);
    const members3 = await client.sMembers(key3);
    console.log(`   ✅ 展开数组: ${JSON.stringify(members3)}`);
    
    console.log('\n✅ 所有 sAdd 操作测试完成！');
    
    await client.quit();
    console.log('\n👋 Redis 连接已关闭');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

testSAdd();
