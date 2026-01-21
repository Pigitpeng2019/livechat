const bcrypt = require('bcrypt');

async function generatePassword() {
  const password = '123456';
  const hashedPassword = await bcrypt.hash(password, 10);
  console.log('加密后的密码:', hashedPassword);
  
  // 生成插入 SQL
  const sql = `INSERT INTO users (username, password, nickname, avatar, coins, level, exp, bio, gender)
VALUES ('testuser', '${hashedPassword}', '测试用户', 'https://api.dicebear.com/7.x/avataaars/svg?seed=testuser', 1000, 5, 2000, '这是一个测试用户', 'male');`;
  
  console.log('\nSQL 语句:');
  console.log(sql);
}

generatePassword();