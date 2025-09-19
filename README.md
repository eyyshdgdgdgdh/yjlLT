# 简易聊天留言板应用

这是一个基于HTML、CSS、JavaScript和Node.js的简易聊天留言板应用，支持用户注册、登录和留言功能。

## 功能特性
- 用户注册：创建新账号
- 用户登录：使用已有账号登录
- 留言功能：登录后可以发布留言
- 留言列表：查看所有用户的留言

## 本地开发

### 安装和运行
1. 确保已安装Node.js
2. 在项目根目录运行服务器：
   ```
   node server.js
   ```
3. 打开浏览器访问：http://localhost:3000

## Netlify部署

### 配置要求
- 无需额外构建命令
- 发布目录：项目根目录
- 函数目录：netlify/functions

### 自动配置
项目已包含`netlify.toml`配置文件，自动处理以下设置：
- 将`/api/*`请求重定向到Netlify Functions
- 设置正确的函数目录和发布目录

### 部署步骤
1. 登录Netlify账号
2. 连接到GitHub/GitLab等代码仓库
3. 选择此项目仓库
4. Netlify会自动检测配置并部署

## 技术说明

### 前端技术
- HTML5
- CSS3
- JavaScript (原生)

### 后端技术
- 本地开发：Node.js + Express
- Netlify部署：Netlify Functions

### 数据存储
- 本地开发：内存存储
- Netlify部署：函数内存存储（临时数据）

## 注意事项
- Netlify Functions的内存存储在函数冷启动时会被重置
- 此应用主要用于学习和演示目的，不适合生产环境使用