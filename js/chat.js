// 聊天系统模块

class ChatSystem {
    constructor() {
        this.chatMessages = null;
        this.chatInput = null;
        this.sendButton = null;
        this.isProcessing = false;
        this.responses = this.initializeResponses();
        this.init();
    }
    
    /**
     * 初始化
     */
    init() {
        this.chatMessages = document.getElementById('chat-messages');
        this.chatInput = document.getElementById('chat-input');
        this.sendButton = document.getElementById('send-message');
        
        this.bindEvents();
        this.loadChatHistory();
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        if (this.sendButton) {
            this.sendButton.addEventListener('click', () => {
                this.sendMessage();
            });
        }
        
        if (this.chatInput) {
            this.chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
            
            // 输入时的实时反馈
            this.chatInput.addEventListener('input', () => {
                this.updateSendButtonState();
            });
        }
    }
    
    /**
     * 初始化回复模板
     */
    initializeResponses() {
        return {
            greetings: [
                '你好！我很高兴见到你！',
                '嗨！今天过得怎么样？',
                '你好呀！我正在水里游泳呢~',
                '欢迎来到我的世界！',
                '你好！我一直在等你呢！'
            ],
            questions: {
                name: [
                    '我的名字是{name}，你可以叫我{name}！',
                    '我叫{name}，很高兴认识你！',
                    '我是{name}，一条{personality}的鱼！'
                ],
                mood: [
                    '我现在感觉{mood}！',
                    '我的心情是{mood}的！',
                    '今天我很{mood}呢！'
                ],
                level: [
                    '我现在是{level}级了！',
                    '我已经成长到{level}级啦！',
                    '通过我们的对话，我现在是{level}级了！'
                ]
            },
            compliments: [
                '谢谢你的夸奖！这让我很开心！',
                '你真是太好了！我很喜欢和你聊天！',
                '你的话让我感到很温暖！',
                '和你在一起我感到很快乐！'
            ],
            encouragement: [
                '不要担心，一切都会好起来的！',
                '我相信你可以做到的！',
                '加油！我会一直支持你的！',
                '每一天都是新的开始！'
            ],
            curiosity: [
                '这听起来很有趣！能告诉我更多吗？',
                '哇，我想了解更多！',
                '这真的很棒！我很好奇！',
                '你能详细说说吗？我很感兴趣！'
            ],
            default: [
                '我明白了，这很有趣！',
                '谢谢你和我分享这些！',
                '我很喜欢听你说话！',
                '继续告诉我更多吧！',
                '你说的话让我学到了很多！',
                '我觉得我们的对话很有意思！'
            ],
            personality: {
                friendly: [
                    '我很喜欢交朋友！你愿意做我的朋友吗？',
                    '和你聊天真的很开心！',
                    '我希望我们能成为好朋友！'
                ],
                curious: [
                    '我对一切都很好奇！你能告诉我更多吗？',
                    '这个世界有太多有趣的事情了！',
                    '我想了解更多关于你的事情！'
                ],
                calm: [
                    '让我们慢慢聊，不用着急。',
                    '我喜欢这种平静的对话。',
                    '在水中游泳让我感到很平静。'
                ],
                energetic: [
                    '我充满了活力！让我们聊得更多吧！',
                    '我今天特别有精神！',
                    '我喜欢充满活力的对话！'
                ],
                mysterious: [
                    '有些事情...很难用言语表达。',
                    '水的深处隐藏着许多秘密。',
                    '也许有一天我会告诉你更多的秘密。'
                ]
            }
        };
    }
    
    /**
     * 发送消息
     */
    async sendMessage() {
        if (this.isProcessing || !this.chatInput || !this.chatMessages) return;
        
        const message = this.chatInput.value.trim();
        if (!message) return;
        
        // 获取当前选中的鱼
        let fish = null;
        if (typeof fishTankManager !== 'undefined') {
            fish = fishTankManager.getCurrentFish();
        } else if (typeof fishManager !== 'undefined') {
            fish = fishManager.getCurrentFish();
        }
        
        if (!fish) {
            showNotification('请先选择一条鱼进行对话！', 'warning');
            return;
        }
        
        if (!fish.isAlive) {
            showNotification('无法与已故的鱼对话', 'warning');
            return;
        }
        
        this.isProcessing = true;
        this.updateSendButtonState();
        
        try {
            // 显示用户消息
            this.addMessage(message, 'user');
            
            // 清空输入框
            this.chatInput.value = '';
            
            // 保存用户消息
            gameStorage.addChatMessage({
                type: 'user',
                content: message,
                fishId: fish.id
            });
            
            // 显示输入指示器
            this.showTypingIndicator();
            
            // 生成回复
            const response = await this.generateResponse(message, fish);
            
            // 移除输入指示器
            this.hideTypingIndicator();
            
            // 显示鱼的回复
            this.addMessage(response, 'fish');
            
            // 保存鱼的回复
            gameStorage.addChatMessage({
                type: 'fish',
                content: response,
                fishId: fish.id
            });
            
            // 更新鱼的状态
            fish.interact('chat');
            
            // 计算动态积分奖励 (10-50积分)
            const points = this.calculateChatPoints(message, fish);
            
            // 添加积分
            const addedPoints = gameStorage.addPoints(points, '对话');
            if (addedPoints > 0) {
                showNotification(`+${addedPoints} 积分`, 'success', 1000);
            }
            
            // 保存鱼类数据到鱼缸管理器
            if (typeof fishTankManager !== 'undefined') {
                fishTankManager.saveFishData();
                fishTankManager.renderTankGrid();
            }
            
            // 增加聊天次数
            const chatCount = gameStorage.incrementChatCount();
            
            // 检查成就
            this.checkChatAchievements(chatCount);
            
            // 更新UI
            this.updateUI();
            
        } catch (error) {
            console.error('发送消息失败:', error);
            this.hideTypingIndicator();
            showNotification('发送消息失败，请重试', 'error');
        } finally {
            this.isProcessing = false;
            this.updateSendButtonState();
        }
    }
    
    /**
     * 生成回复
     */
    async generateResponse(message, fish) {
        // 模拟思考时间
        await new Promise(resolve => setTimeout(resolve, randomInt(1000, 3000)));
        
        const lowerMessage = message.toLowerCase();
        
        // 检查消息类型并生成相应回复
        if (this.isGreeting(lowerMessage)) {
            return this.getRandomResponse('greetings');
        }
        
        if (this.isNameQuestion(lowerMessage)) {
            return this.getPersonalizedResponse('questions.name', fish);
        }
        
        if (this.isMoodQuestion(lowerMessage)) {
            return this.getPersonalizedResponse('questions.mood', fish);
        }
        
        if (this.isLevelQuestion(lowerMessage)) {
            return this.getPersonalizedResponse('questions.level', fish);
        }
        
        if (this.isCompliment(lowerMessage)) {
            return this.getRandomResponse('compliments');
        }
        
        if (this.isNeedingEncouragement(lowerMessage)) {
            return this.getRandomResponse('encouragement');
        }
        
        if (this.isExpressingCuriosity(lowerMessage)) {
            return this.getRandomResponse('curiosity');
        }
        
        // 根据性格生成回复
        if (Math.random() > 0.7) {
            const personalityResponses = this.responses.personality[fish.personality];
            if (personalityResponses) {
                return randomChoice(personalityResponses);
            }
        }
        
        // 默认回复
        return this.getRandomResponse('default');
    }
    
    /**
     * 检查是否为问候
     */
    isGreeting(message) {
        const greetingWords = ['你好', 'hello', 'hi', '嗨', '早上好', '下午好', '晚上好', '哈喽'];
        return greetingWords.some(word => message.includes(word));
    }
    
    /**
     * 检查是否询问名字
     */
    isNameQuestion(message) {
        const nameWords = ['名字', '叫什么', '你是谁', '介绍', 'name'];
        return nameWords.some(word => message.includes(word));
    }
    
    /**
     * 检查是否询问心情
     */
    isMoodQuestion(message) {
        const moodWords = ['心情', '感觉', '怎么样', '开心', '快乐', 'mood', 'feeling'];
        return moodWords.some(word => message.includes(word));
    }
    
    /**
     * 检查是否询问等级
     */
    isLevelQuestion(message) {
        const levelWords = ['等级', '级别', '成长', '经验', 'level'];
        return levelWords.some(word => message.includes(word));
    }
    
    /**
     * 检查是否为夸奖
     */
    isCompliment(message) {
        const complimentWords = ['漂亮', '可爱', '聪明', '棒', '好', '喜欢', '爱', '美丽', '帅'];
        return complimentWords.some(word => message.includes(word));
    }
    
    /**
     * 检查是否需要鼓励
     */
    isNeedingEncouragement(message) {
        const sadWords = ['难过', '伤心', '沮丧', '失望', '累', '困难', '不开心', '烦恼'];
        return sadWords.some(word => message.includes(word));
    }
    
    /**
     * 检查是否表达好奇
     */
    isExpressingCuriosity(message) {
        const questionWords = ['为什么', '怎么', '什么', '哪里', '?', '？'];
        return questionWords.some(word => message.includes(word));
    }
    
    /**
     * 获取随机回复
     */
    getRandomResponse(category) {
        const responses = this.getResponsesByCategory(category);
        return randomChoice(responses);
    }
    
    /**
     * 获取个性化回复
     */
    getPersonalizedResponse(category, fish) {
        const responses = this.getResponsesByCategory(category);
        const template = randomChoice(responses);
        
        return template
            .replace('{name}', fish.name || '小鱼')
            .replace('{personality}', fish.getPersonalityDescription())
            .replace('{mood}', fish.getMoodDescription())
            .replace('{level}', fish.level);
    }
    
    /**
     * 根据类别获取回复
     */
    getResponsesByCategory(category) {
        const parts = category.split('.');
        let responses = this.responses;
        
        for (const part of parts) {
            responses = responses[part];
            if (!responses) break;
        }
        
        return Array.isArray(responses) ? responses : this.responses.default;
    }
    
    /**
     * 添加消息到聊天界面
     */
    addMessage(content, type) {
        if (!this.chatMessages) return;
        
        const messageElement = document.createElement('div');
        messageElement.className = `chat-message ${type}`;
        messageElement.textContent = content;
        
        this.chatMessages.appendChild(messageElement);
        this.scrollToBottom();
        
        // 添加动画
        messageElement.classList.add('fade-in');
    }
    
    /**
     * 显示输入指示器
     */
    showTypingIndicator() {
        if (!this.chatMessages) return;
        
        const indicator = document.createElement('div');
        indicator.className = 'chat-message fish typing-indicator';
        indicator.innerHTML = '<span>正在输入</span><span class="dots">...</span>';
        indicator.id = 'typing-indicator';
        
        this.chatMessages.appendChild(indicator);
        this.scrollToBottom();
        
        // 添加动画效果
        const dots = indicator.querySelector('.dots');
        if (dots) {
            let dotCount = 0;
            const animateDots = () => {
                dotCount = (dotCount + 1) % 4;
                dots.textContent = '.'.repeat(dotCount);
            };
            indicator.dotAnimation = setInterval(animateDots, 500);
        }
    }
    
    /**
     * 隐藏输入指示器
     */
    hideTypingIndicator() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) {
            if (indicator.dotAnimation) {
                clearInterval(indicator.dotAnimation);
            }
            indicator.remove();
        }
    }
    
    /**
     * 滚动到底部
     */
    scrollToBottom() {
        if (this.chatMessages) {
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        }
    }
    
    /**
     * 更新发送按钮状态
     */
    updateSendButtonState() {
        if (!this.sendButton || !this.chatInput) return;
        
        const hasText = this.chatInput.value.trim().length > 0;
        const fish = fishManager.getCurrentFish();
        
        this.sendButton.disabled = this.isProcessing || !hasText || !fish;
        this.chatInput.disabled = this.isProcessing || !fish;
    }
    
    /**
     * 加载聊天历史
     */
    loadChatHistory() {
        if (!this.chatMessages) return;
        
        // 获取当前选中的鱼
        let currentFish = null;
        if (typeof fishTankManager !== 'undefined') {
            currentFish = fishTankManager.getCurrentFish();
        }
        
        if (!currentFish) {
            this.chatMessages.innerHTML = '<div class="no-chat-history">请选择一条鱼开始对话</div>';
            return;
        }
        
        // 获取该鱼的聊天历史
        const historyData = gameStorage.getChatHistory({
            fishId: currentFish.id,
            limit: 100
        });
        
        this.chatMessages.innerHTML = '';
        
        if (historyData.messages.length === 0) {
            this.chatMessages.innerHTML = `
                <div class="welcome-message">
                    <div class="fish-avatar" style="background-color: ${currentFish.color}">
                        ${currentFish.getEmoji()}
                    </div>
                    <p>你好！我是 ${currentFish.getDisplayName()}，很高兴见到你！</p>
                    <p>开始我们的第一次对话吧～</p>
                </div>
            `;
        } else {
            // 按时间正序显示历史消息
            historyData.messages.reverse().forEach(message => {
                this.addMessage(message.content, message.type, false);
                if (message.reply && message.type === 'user') {
                    this.addMessage(message.reply, 'fish', false);
                }
            });
        }
        
        this.scrollToBottom();
    }
    
    /**
     * 计算聊天积分奖励 (10-50积分)
     */
    calculateChatPoints(message, fish) {
        let basePoints = 10;
        let bonusPoints = 0;
        
        // 消息长度奖励 (最多+10分)
        const messageLength = message.length;
        if (messageLength > 50) bonusPoints += 5;
        if (messageLength > 100) bonusPoints += 5;
        
        // 鱼类等级奖励 (最多+10分)
        const levelBonus = Math.min(10, fish.level * 1);
        bonusPoints += levelBonus;
        
        // 鱼类心情奖励 (最多+10分)
        const moodBonus = Math.floor(fish.mood / 10);
        bonusPoints += moodBonus;
        
        // 特质奖励 (最多+10分)
        const traitBonus = Math.min(10, fish.traits.length * 2);
        bonusPoints += traitBonus;
        
        // 时间奖励 - 连续对话间隔短有奖励 (最多+5分)
        const now = new Date();
        const lastInteraction = new Date(fish.lastInteraction);
        const timeDiff = (now - lastInteraction) / (1000 * 60); // 分钟
        
        if (timeDiff < 5) {
            bonusPoints += 5; // 5分钟内连续对话
        } else if (timeDiff < 15) {
            bonusPoints += 3; // 15分钟内对话
        }
        
        // 关键词奖励 (最多+5分)
        const keywords = ['爱', '喜欢', '开心', '快乐', '谢谢', '朋友', '陪伴'];
        const hasKeyword = keywords.some(keyword => message.includes(keyword));
        if (hasKeyword) {
            bonusPoints += 5;
        }
        
        // 确保总积分在10-50范围内
        const totalPoints = Math.min(50, Math.max(10, basePoints + bonusPoints));
        
        return totalPoints;
    }
    
    /**
     * 检查聊天成就
     */
    checkChatAchievements(chatCount) {
        if (chatCount >= 10) {
            const unlocked = gameStorage.unlockAchievement('chatty');
            if (unlocked) {
                showNotification('解锁成就：健谈者！', 'success');
            }
        }
        
        if (chatCount >= 50) {
            gameStorage.unlockAchievement('socialButterfly');
        }
        
        if (chatCount >= 100) {
            gameStorage.unlockAchievement('fishWhisperer');
        }
    }
    
    /**
     * 更新UI
     */
    updateUI() {
        // 更新积分显示
        const userData = gameStorage.getUserData();
        const pointsElement = document.getElementById('user-points');
        const progressElement = document.getElementById('daily-progress');
        
        if (pointsElement) {
            pointsElement.textContent = `积分: ${formatPoints(userData.totalPoints)}`;
        }
        
        if (progressElement) {
            progressElement.textContent = `今日: ${userData.dailyPoints}/50`;
        }
        
        // 更新聊天计数
        const chatCountElement = document.getElementById('chat-count');
        if (chatCountElement) {
            chatCountElement.textContent = userData.chatCount;
        }
    }
    
    /**
     * 清空聊天记录
     */
    clearChat() {
        if (this.chatMessages) {
            this.chatMessages.innerHTML = '';
            const welcomeMessage = document.createElement('div');
            welcomeMessage.className = 'chat-message fish';
            welcomeMessage.textContent = '聊天记录已清空，让我们重新开始吧！';
            this.chatMessages.appendChild(welcomeMessage);
        }
    }
}

// 创建全局聊天系统实例
const chatSystem = new ChatSystem();

// 挂载到全局对象
window.chatSystem = chatSystem;