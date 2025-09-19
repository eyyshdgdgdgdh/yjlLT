const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 使用内存数组存储留言和用户
let messages = [];
let messageIdCounter = 1;
let users = [];

// 简单的密码加密函数（实际项目中应该使用更安全的加密方式）
function hashPassword(password) {
  // 这里只是一个简单的示例，实际应用中应该使用bcrypt等库
  return password.split('').reverse().join('') + '_hashed';
}

// 验证密码
function verifyPassword(password, hashedPassword) {
  return hashPassword(password) === hashedPassword;
}

// 中间件
app.use(express.json());
app.use(express.static(__dirname));

// API端点：注册账号
app.post('/api/register', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' });
  }
  
  if (username.length < 2 || username.length > 20) {
    return res.status(400).json({ error: '用户名长度必须在2-20个字符之间' });
  }
  
  if (password.length < 4) {
    return res.status(400).json({ error: '密码长度至少为4个字符' });
  }
  
  // 检查用户名是否已存在
  if (users.some(user => user.username === username)) {
    return res.status(400).json({ error: '用户名已存在' });
  }
  
  // 创建新用户
  const newUser = {
    id: users.length + 1,
    username,
    password: hashPassword(password),
    createdAt: new Date().toISOString()
  };
  
  users.push(newUser);
  
  res.status(201).json({ message: '注册成功' });
});

// API端点：登录账号
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' });
  }
  
  // 查找用户
  const user = users.find(u => u.username === username);
  
  if (!user || !verifyPassword(password, user.password)) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }
  
  // 返回用户信息（不包含密码）
  const userInfo = {
    id: user.id,
    username: user.username,
    createdAt: user.createdAt
  };
  
  res.json({ user: userInfo });
});

// API端点：获取所有留言
app.get('/api/messages', (req, res) => {
  // 按时间戳降序排序，最多返回50条
  const sortedMessages = [...messages].sort((a, b) => 
    new Date(b.timestamp) - new Date(a.timestamp)
  ).slice(0, 50);
  
  res.json(sortedMessages);
});

// API端点：提交新留言
app.post('/api/messages', (req, res) => {
  const { username, content } = req.body;
  
  if (!username || !content) {
    res.status(400).json({ error: '用户名和留言内容不能为空' });
    return;
  }
  
  // 创建新留言
  const newMessage = {
    id: messageIdCounter++,
    username,
    content,
    timestamp: new Date().toISOString()
  };
  
  // 添加到数组
  messages.push(newMessage);
  
  res.status(201).json(newMessage);
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});