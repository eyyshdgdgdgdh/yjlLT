// 配置API基础URL，根据环境自动切换
const API_BASE_URL = ''; // 在Netlify上使用相对路径

document.addEventListener('DOMContentLoaded', () => {
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const registerButton = document.getElementById('register-button');
    const loginButton = document.getElementById('login-button');
    const logoutButton = document.getElementById('logout-button');
    const userStatusElement = document.getElementById('user-status');
    const loginFormElement = document.querySelector('.login-form');
    const messageContentElement = document.getElementById('message-content');
    const submitMessageButton = document.getElementById('submit-message');
    const messagesContainerElement = document.getElementById('messages-container');
    const loadingElement = document.getElementById('loading');
    const noMessagesElement = document.getElementById('no-messages');
    
    let currentUser = null;
    
    // 注册账号
    async function register() {
        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        
        if (!username || !password) {
            alert('用户名和密码不能为空');
            return;
        }
        
        try {
            // 在Netlify上使用相对路径，避免CORS问题
            const response = await fetch(`${API_BASE_URL}/api/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                alert('注册成功，请登录');
                passwordInput.value = '';
            } else {
                alert(data.error || '注册失败');
            }
        } catch (error) {
            console.error('注册失败:', error);
            alert('注册失败，请重试');
        }
    }
    
    // 登录账号
    async function login() {
        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        
        if (!username || !password) {
            alert('用户名和密码不能为空');
            return;
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                currentUser = data.user;
                updateUserStatus();
                alert('登录成功');
                usernameInput.value = '';
                passwordInput.value = '';
            } else {
                alert(data.error || '登录失败');
            }
        } catch (error) {
            console.error('登录失败:', error);
            alert('登录失败，请重试');
        }
    }
    
    // 退出登录
    function logout() {
        currentUser = null;
        updateUserStatus();
        alert('已退出登录');
    }
    
    // 更新用户状态显示
    function updateUserStatus() {
        if (currentUser) {
            userStatusElement.querySelector('span').textContent = `当前账号：${currentUser.username}`;
            logoutButton.style.display = 'inline-block';
            loginFormElement.style.display = 'none';
            submitMessageButton.disabled = false;
        } else {
            userStatusElement.querySelector('span').textContent = '未登录';
            logoutButton.style.display = 'none';
            loginFormElement.style.display = 'block';
            submitMessageButton.disabled = true;
        }
    }
    
    // 获取留言列表
    async function fetchMessages() {
        loadingElement.style.display = 'block';
        noMessagesElement.style.display = 'none';
        messagesContainerElement.innerHTML = '';
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/messages`);
            const messages = await response.json();
            
            if (messages.length === 0) {
                noMessagesElement.style.display = 'block';
            } else {
                messages.forEach(message => {
                    addMessageToContainer(message);
                });
            }
        } catch (error) {
            console.error('获取留言列表失败:', error);
            alert('获取留言失败，请刷新页面重试');
        } finally {
            loadingElement.style.display = 'none';
        }
    }
    
    // 添加留言到容器
    function addMessageToContainer(message) {
        const messageElement = document.createElement('div');
        messageElement.className = 'message-item';
        
        const formattedDate = new Date(message.timestamp).toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        messageElement.innerHTML = `
            <div class="message-header">
                <span class="message-username">${escapeHtml(message.username)}</span>
                <span class="message-time">${formattedDate}</span>
            </div>
            <div class="message-content">${escapeHtml(message.content)}</div>
        `;
        
        messagesContainerElement.appendChild(messageElement);
    }
    
    // 提交留言
    async function submitMessage() {
        const content = messageContentElement.value.trim();
        
        if (!currentUser) {
            alert('请先登录');
            return;
        }
        
        if (!content) {
            alert('留言内容不能为空');
            return;
        }
        
        submitMessageButton.disabled = true;
        submitMessageButton.textContent = '发布中...';
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/submit-message`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    username: currentUser.username,
                    content: content
                })
            });
            
            if (!response.ok) {
                throw new Error('发布失败');
            }
            
            const newMessage = await response.json();
            messageContentElement.value = '';
            
            // 重新获取留言列表，确保显示最新的留言
            await fetchMessages();
        } catch (error) {
            console.error('发布留言失败:', error);
            alert('发布留言失败，请重试');
        } finally {
            submitMessageButton.disabled = false;
            submitMessageButton.textContent = '发布留言';
        }
    }
    
    // HTML转义，防止XSS攻击
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // 事件监听器
    registerButton.addEventListener('click', register);
    loginButton.addEventListener('click', login);
    logoutButton.addEventListener('click', logout);
    submitMessageButton.addEventListener('click', submitMessage);
    
    // 按Enter+Shift提交留言
    messageContentElement.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.shiftKey) {
            e.preventDefault();
            submitMessage();
        }
    });
    
    // 初始化
    updateUserStatus();
    fetchMessages();
});