// JuiceFISH 游戏主逻辑
class JuiceFishGame {
    constructor() {
        this.gameData = {
            fishes: [],
            food: 1000,
            achievements: [],
            friends: [],
            tasks: [],
            settings: {
                sound: true,
                autoSave: true,
                notifications: false
            },
            tankTheme: 'ocean',
            lastSaveTime: Date.now()
        };
        
        this.fishTypes = {
            goldfish: { name: '金鱼', rarity: 1, baseHealth: 100 },
            tropical: { name: '热带鱼', rarity: 2, baseHealth: 120 },
            koi: { name: '锦鲤', rarity: 3, baseHealth: 150 },
            angelfish: { name: '神仙鱼', rarity: 4, baseHealth: 180 },
            clownfish: { name: '小丑鱼', rarity: 5, baseHealth: 200 }
        };
        
        this.personalities = {
            active: { name: '活泼', healthDecay: 0.25, interactionBonus: 1.2 },
            calm: { name: '温和', healthDecay: 0.3, interactionBonus: 1.0 },
            shy: { name: '害羞', healthDecay: 0.35, interactionBonus: 0.8 }
        };
        
        this.currentTab = 'fish-tank';
        this.selectedFish = null;
        
        // 错误处理相关
        this.errorCount = 0;
        this.maxErrors = 10;
        
        this.init();
    }
    
    init() {
        try {
            // 设置全局错误处理
            this.setupGlobalErrorHandling();
            
            this.loadGameData();
            this.setupEventListeners();
            this.startGameLoop();
            this.generateDailyTasks();
            
            // 隐藏开屏动画
            setTimeout(() => {
                const splashScreen = document.getElementById('splash-screen');
                const gameContainer = document.getElementById('game-container');
                if (splashScreen) {
                    splashScreen.style.display = 'none';
                }
                if (gameContainer) {
                    gameContainer.classList.remove('hidden');
                }
            }, 4000);
            
            this.updateUI();
        } catch (error) {
            this.handleCriticalError('初始化错误', error);
        }
    }
    
    // 事件监听器设置
    setupEventListeners() {
        try {
            // 底部导航
            const navTabs = document.querySelectorAll('.nav-tab');
            if (navTabs.length > 0) {
                navTabs.forEach(tab => {
                    if (tab) {
                        tab.addEventListener('click', (e) => {
                            try {
                                const targetTab = e.target?.closest('.nav-tab');
                                const tabData = targetTab?.dataset?.tab;
                                if (tabData) {
                                    this.switchTab(tabData);
                                }
                            } catch (error) {
                                console.error('底部导航点击错误:', error);
                                this.showErrorMessage('导航切换失败');
                            }
                        });
                    }
                });
            } else {
                console.warn('未找到底部导航元素');
            }
            
            // 顶部导航按钮
            const navBtns = document.querySelectorAll('.nav-btn');
            if (navBtns.length > 0) {
                navBtns.forEach(btn => {
                    if (btn) {
                        btn.addEventListener('click', (e) => {
                            try {
                                const tabData = e.target?.dataset?.tab;
                                if (tabData) {
                                    this.switchTab(tabData);
                                }
                            } catch (error) {
                                console.error('顶部导航点击错误:', error);
                                this.showErrorMessage('导航切换失败');
                            }
                        });
                    }
                });
            }
            
            // 添加新鱼按钮
            const addFishBtn = document.getElementById('add-fish-btn');
            if (addFishBtn) {
                addFishBtn.addEventListener('click', () => {
                    try {
                        this.showAddFishModal();
                    } catch (error) {
                        console.error('显示添加鱼儿模态框错误:', error);
                        this.showErrorMessage('无法打开添加鱼儿界面');
                    }
                });
            } else {
                console.warn('未找到添加鱼儿按钮');
            }
            
            // 创建鱼儿按钮
            const createFishBtn = document.getElementById('create-fish-btn');
            if (createFishBtn) {
                createFishBtn.addEventListener('click', () => {
                    try {
                        this.createFish();
                    } catch (error) {
                        console.error('创建鱼儿错误:', error);
                        this.showErrorMessage('创建鱼儿失败');
                    }
                });
            } else {
                console.warn('未找到创建鱼儿按钮');
            }
            
            // 模态框关闭
            const closeBtns = document.querySelectorAll('.close-btn, .cancel-btn');
            if (closeBtns.length > 0) {
                closeBtns.forEach(btn => {
                    if (btn) {
                        btn.addEventListener('click', () => {
                            try {
                                this.hideModal();
                            } catch (error) {
                                console.error('关闭模态框错误:', error);
                                this.showErrorMessage('关闭窗口失败');
                            }
                        });
                    }
                });
            }
            
            // 外观选择
            const appearanceBtns = document.querySelectorAll('.appearance-btn');
            if (appearanceBtns.length > 0) {
                appearanceBtns.forEach(btn => {
                    if (btn) {
                        btn.addEventListener('click', (e) => {
                            try {
                                const allBtns = document.querySelectorAll('.appearance-btn');
                                allBtns.forEach(b => {
                                    if (b && b.classList) {
                                        b.classList.remove('selected');
                                    }
                                });
                                
                                if (e.target && e.target.classList) {
                                    e.target.classList.add('selected');
                                }
                            } catch (error) {
                                console.error('外观选择错误:', error);
                                this.showErrorMessage('外观选择失败');
                            }
                        });
                    }
                });
            }
            
        } catch (error) {
            console.error('设置事件监听器时发生错误:', error);
            this.showErrorMessage('界面初始化失败');
        }
        
        // 性格选择
        document.querySelectorAll('.personality-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.personality-btn').forEach(b => b.classList.remove('selected'));
                e.target.classList.add('selected');
            });
        });
        
        // 装饰主题切换
        document.querySelectorAll('.decoration-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.decoration-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.gameData.tankTheme = e.target.dataset.theme;
                this.updateTankTheme();
            });
        });
        
        // 聊天功能
        document.getElementById('send-message-btn').addEventListener('click', () => {
            this.sendMessage();
        });
        
        document.getElementById('chat-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
        
        // 喂食按钮
        document.getElementById('feed-fish-btn').addEventListener('click', () => {
            this.feedFish();
        });
        
        // 繁殖按钮
        document.getElementById('breed-fish-btn').addEventListener('click', () => {
            this.breedFish();
        });
        
        // 设置
        document.getElementById('sound-toggle').addEventListener('change', (e) => {
            this.gameData.settings.sound = e.target.checked;
            this.saveGameData();
        });
        
        document.getElementById('auto-save-toggle').addEventListener('change', (e) => {
            this.gameData.settings.autoSave = e.target.checked;
            this.saveGameData();
        });
        
        document.getElementById('notification-toggle').addEventListener('change', (e) => {
            this.gameData.settings.notifications = e.target.checked;
            this.saveGameData();
        });
    }
    
    // 标签页切换
    switchTab(tabName) {
        // 更新导航状态
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        
        // 显示对应内容
        document.querySelectorAll('.main-content > section').forEach(section => {
            section.classList.add('hidden');
        });
        
        const targetSection = document.getElementById(tabName);
        if (targetSection) {
            targetSection.classList.remove('hidden');
        }
        
        this.currentTab = tabName;
        
        // 根据标签页更新内容
        switch(tabName) {
            case 'friends':
                this.updateFriendsList();
                break;
            case 'achievements':
                this.updateAchievements();
                break;
            case 'tasks':
                this.updateTasksList();
                break;
        }
    }
    
    // 创建新鱼
    createFish() {
        try {
            // 检查鱼池是否已满
            const aliveFishCount = this.gameData.fishes ? 
                this.gameData.fishes.filter(f => f && f.isAlive).length : 0;
            
            if (aliveFishCount >= 12) {
                this.showErrorMessage('鱼池已满，无法添加更多鱼儿');
                return;
            }
            
            const nameInput = document.getElementById('fish-name-input');
            if (!nameInput) {
                console.error('未找到鱼儿名字输入框');
                this.showErrorMessage('界面异常，无法创建鱼儿');
                return;
            }
            
            const fishName = nameInput.value?.trim();
            
            // 验证输入内容
            const nameValidation = this.validateFishName(fishName);
            if (!nameValidation.isValid) {
                this.showErrorMessage(nameValidation.message);
                return;
            }
            
            // 检查名字是否重复
            const nameExists = this.gameData.fishes.some(fish => 
                fish && fish.isAlive && fish.name === fishName
            );
            
            if (nameExists) {
                this.showErrorMessage('已存在同名的鱼儿，请换个名字');
                return;
            }
            
            const selectedAppearance = document.querySelector('.appearance-btn.selected');
            if (!selectedAppearance) {
                this.showErrorMessage('请选择鱼儿外观！');
                return;
            }
            
            const selectedPersonality = document.querySelector('.personality-btn.selected');
            if (!selectedPersonality) {
                this.showErrorMessage('请选择鱼儿性格！');
                return;
            }
            
            const fishType = selectedAppearance.dataset?.type;
            const personality = selectedPersonality.dataset?.type;
            
            if (!fishType || !personality) {
                this.showErrorMessage('选择的外观或性格数据异常');
                return;
            }
            
            // 验证鱼类类型和性格是否有效
            if (!this.fishTypes[fishType]) {
                console.error(`无效的鱼类类型: ${fishType}`);
                this.showErrorMessage('选择的鱼类类型无效');
                return;
            }
            
            if (!this.personalities[personality]) {
                console.error(`无效的性格类型: ${personality}`);
                this.showErrorMessage('选择的性格类型无效');
                return;
            }
            
            // 创建新鱼儿
            const newFish = {
                id: Date.now().toString() + Math.random(), // 确保唯一性
                name: fishName,
                type: fishType,
                personality: personality,
                health: this.fishTypes[fishType].baseHealth,
                maxHealth: this.fishTypes[fishType].baseHealth,
                age: 0,
                birthDate: Date.now(),
                lastInteraction: Date.now(),
                chatHistory: [],
                skills: [],
                isAlive: true,
                experience: 0,
                level: 1
            };
            
            // 确保鱼类数组存在
            if (!this.gameData.fishes) {
                this.gameData.fishes = [];
            }
            
            this.gameData.fishes.push(newFish);
            
            // 关闭模态框并更新界面
            this.hideModal();
            this.updateUI();
            this.saveGameData();
            
            // 检查成就
            this.checkAchievements();
            
            console.log(`成功创建鱼儿: ${fishName}`);
            
        } catch (error) {
            console.error('创建鱼儿时发生错误:', error);
            this.showErrorMessage('创建鱼儿失败');
        }
    }
    
    // 显示添加鱼儿模态框
    showAddFishModal() {
        document.getElementById('modal-overlay').classList.remove('hidden');
        document.getElementById('add-fish-modal').classList.remove('hidden');
        
        // 重置选择
        document.querySelectorAll('.appearance-btn, .personality-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        document.getElementById('fish-name-input').value = '';
    }
    
    // 隐藏模态框
    hideModal() {
        document.getElementById('modal-overlay').classList.add('hidden');
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
    }
    
    // 显示鱼儿详情
    showFishDetail(fishId) {
        const fish = this.gameData.fishes.find(f => f.id === fishId);
        if (!fish) return;
        
        this.selectedFish = fish;
        
        // 更新详情内容
        document.getElementById('fish-detail-name').textContent = fish.name;
        document.getElementById('fish-age').textContent = `${fish.age}天`;
        document.getElementById('fish-health-text').textContent = `${Math.round(fish.health)}%`;
        document.getElementById('fish-health-fill').style.width = `${fish.health}%`;
        document.getElementById('fish-personality').textContent = this.personalities[fish.personality].name;
        document.getElementById('fish-skills').textContent = fish.skills.length > 0 ? fish.skills.join(', ') : '无';
        
        // 更新聊天历史
        this.updateChatHistory();
        
        // 显示模态框
        document.getElementById('modal-overlay').classList.remove('hidden');
        document.getElementById('fish-detail-modal').classList.remove('hidden');
    }
    
    // 更新聊天历史
    updateChatHistory() {
        const chatHistory = document.getElementById('chat-history');
        chatHistory.innerHTML = '';
        
        if (this.selectedFish && this.selectedFish.chatHistory) {
            this.selectedFish.chatHistory.forEach(message => {
                const messageDiv = document.createElement('div');
                messageDiv.className = `chat-message ${message.sender}`;
                messageDiv.textContent = message.content;
                chatHistory.appendChild(messageDiv);
            });
            
            chatHistory.scrollTop = chatHistory.scrollHeight;
        }
    }
    
    // 发送消息
    sendMessage() {
        try {
            const input = document.getElementById('chat-input');
            if (!input) {
                console.error('未找到聊天输入框');
                this.showErrorMessage('聊天功能异常');
                return;
            }
            
            const message = input.value?.trim();
            
            if (!this.selectedFish) {
                this.showErrorMessage('请先选择一条鱼儿');
                return;
            }
            
            // 验证消息内容
            const messageValidation = this.validateChatMessage(message);
            if (!messageValidation.isValid) {
                this.showErrorMessage(messageValidation.message);
                return;
            }
            
            // 确保聊天历史存在
            if (!this.selectedFish.chatHistory) {
                this.selectedFish.chatHistory = [];
            }
            
            // 添加用户消息
            this.selectedFish.chatHistory.push({
                sender: 'user',
                content: message,
                timestamp: Date.now()
            });
            
            // 生成鱼儿回复
            const fishReply = this.generateFishReply(message);
            if (fishReply) {
                this.selectedFish.chatHistory.push({
                    sender: 'fish',
                    content: fishReply,
                    timestamp: Date.now()
                });
            }
            
            // 获得互动奖励
            const reward = Math.floor(Math.random() * 40) + 10; // 10-50积分
            this.gameData.food = (this.gameData.food || 0) + reward;
            
            // 更新鱼儿状态
            this.selectedFish.lastInteraction = Date.now();
            this.selectedFish.experience = (this.selectedFish.experience || 0) + 5;
            
            // 清空输入框
            input.value = '';
            
            // 更新界面
            this.updateChatHistory();
            this.updateUI();
            this.saveGameData();
            
        } catch (error) {
            console.error('发送消息时发生错误:', error);
            this.showErrorMessage('发送消息失败');
        }
    }
    
    // 生成鱼儿回复
    generateFishReply(userMessage) {
        const replies = {
            active: [
                '哇！我好开心！🐟',
                '我想游泳！快带我去探险！',
                '今天的水好清澈呀！',
                '我学会了新的游泳技巧！',
                '和你聊天真有趣！'
            ],
            calm: [
                '谢谢你来看我...',
                '今天的阳光很温暖呢',
                '我在思考鱼生的意义',
                '平静的水面映出美丽的倒影',
                '慢慢游，慢慢长大'
            ],
            shy: [
                '嗯...谢谢你...',
                '我有点害羞...',
                '你真的愿意和我说话吗？',
                '我躲在水草后面偷偷看你',
                '虽然害羞，但我很开心'
            ]
        };
        
        const personalityReplies = replies[this.selectedFish.personality] || replies.calm;
        return personalityReplies[Math.floor(Math.random() * personalityReplies.length)];
    }
    
    // 喂食鱼儿
    feedFish() {
        try {
            if (!this.selectedFish) {
                this.showErrorMessage('请先选择一条鱼儿');
                return;
            }
            
            if (!this.selectedFish.isAlive) {
                this.showErrorMessage('无法喂食已死亡的鱼儿');
                return;
            }
            
            const feedCost = 10;
            if ((this.gameData.food || 0) < feedCost) {
                this.showErrorMessage(`饲料不足！需要${feedCost}个饲料`);
                return;
            }
            
            // 检查鱼儿是否已经饱了
            if (this.selectedFish.health >= this.selectedFish.maxHealth) {
                this.showErrorMessage('这条鱼儿已经很饱了，暂时不需要喂食');
                return;
            }
            
            // 执行喂食
            this.gameData.food = Math.max(0, this.gameData.food - feedCost);
            const healthGain = Math.min(15, this.selectedFish.maxHealth - this.selectedFish.health);
            this.selectedFish.health = Math.min(this.selectedFish.maxHealth, this.selectedFish.health + healthGain);
            this.selectedFish.experience = (this.selectedFish.experience || 0) + 10;
            this.selectedFish.lastInteraction = Date.now();
            
            // 更新UI
            const healthTextElement = document.getElementById('fish-health-text');
            const healthFillElement = document.getElementById('fish-health-fill');
            
            if (healthTextElement) {
                healthTextElement.textContent = `${Math.round(this.selectedFish.health)}%`;
            }
            
            if (healthFillElement) {
                healthFillElement.style.width = `${this.selectedFish.health}%`;
            }
            
            this.updateUI();
            this.saveGameData();
            
            // 显示喂食效果
            this.showFeedingEffect();
            
            console.log(`成功喂食鱼儿${this.selectedFish.name}，恢复${healthGain}点健康值`);
            
        } catch (error) {
            console.error('喂食时发生错误:', error);
            this.showErrorMessage('喂食失败');
        }
    }
    
    // 显示喂食效果
    showFeedingEffect() {
        try {
            // 这里可以添加喂食动画效果
            console.log('喂食成功！');
            
            // 创建喂食成功提示
            const feedingTip = document.createElement('div');
            feedingTip.className = 'feeding-effect';
            feedingTip.textContent = '喂食成功！+15健康值';
            feedingTip.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: #4CAF50;
                color: white;
                padding: 12px 24px;
                border-radius: 8px;
                font-size: 16px;
                font-weight: bold;
                z-index: 10000;
                animation: fadeInOut 2s ease-in-out;
            `;
            
            document.body.appendChild(feedingTip);
            
            // 2秒后移除提示
            setTimeout(() => {
                if (feedingTip.parentNode) {
                    feedingTip.parentNode.removeChild(feedingTip);
                }
            }, 2000);
            
        } catch (error) {
            console.error('显示喂食效果时发生错误:', error);
        }
    }
    
    // 繁殖功能
    breedFish() {
        try {
            if (!this.selectedFish) {
                this.showErrorMessage('请先选择一条鱼儿');
                return;
            }
            
            if (!this.selectedFish.isAlive) {
                this.showErrorMessage('已死亡的鱼儿无法繁殖');
                return;
            }
            
            const minBreedAge = 30;
            if ((this.selectedFish.age || 0) < minBreedAge) {
                this.showErrorMessage(`鱼儿年龄不足${minBreedAge}天，无法繁殖！`);
                return;
            }
            
            const breedCost = 1000;
            if ((this.gameData.food || 0) < breedCost) {
                this.showErrorMessage(`繁殖需要消耗${breedCost}饲料！`);
                return;
            }
            
            const aliveFishCount = this.gameData.fishes ? 
                this.gameData.fishes.filter(f => f && f.isAlive).length : 0;
            
            if (aliveFishCount >= 12) {
                this.showErrorMessage('鱼池已满，无法繁殖！');
                return;
            }
            
            // 检查鱼儿健康状态
            if (this.selectedFish.health < 80) {
                this.showErrorMessage('鱼儿健康状态不佳，无法繁殖。请先恢复健康');
                return;
            }
            
            // 简化版繁殖：创建一条继承特征的新鱼
            const parentFish = this.selectedFish;
            const childName = `${parentFish.name}的孩子`;
            
            // 检查名字是否重复
            const nameExists = this.gameData.fishes.some(fish => 
                fish && fish.isAlive && fish.name === childName
            );
            
            const finalName = nameExists ? `${childName}${Date.now() % 1000}` : childName;
            
            const newFish = {
                id: Date.now().toString() + Math.random(),
                name: finalName,
                type: parentFish.type,
                personality: parentFish.personality,
                health: this.fishTypes[parentFish.type].baseHealth,
                maxHealth: this.fishTypes[parentFish.type].baseHealth,
                age: 0,
                birthDate: Date.now(),
                lastInteraction: Date.now(),
                chatHistory: [],
                skills: [],
                isAlive: true,
                experience: 0,
                level: 1
            };
            
            // 确保鱼类数组存在
            if (!this.gameData.fishes) {
                this.gameData.fishes = [];
            }
            
            this.gameData.fishes.push(newFish);
            this.gameData.food = Math.max(0, this.gameData.food - breedCost);
            
            this.hideModal();
            this.updateUI();
            this.saveGameData();
            
            // 检查成就
            this.checkAchievements();
            
            console.log(`繁殖成功！${parentFish.name}生下了${finalName}`);
            
            // 显示成功提示
            const successTip = document.createElement('div');
            successTip.textContent = '繁殖成功！新的小鱼诞生了！';
            successTip.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: #FF9A00;
                color: white;
                padding: 16px 32px;
                border-radius: 8px;
                font-size: 18px;
                font-weight: bold;
                z-index: 10000;
                box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            `;
            
            document.body.appendChild(successTip);
            
            setTimeout(() => {
                if (successTip.parentNode) {
                    successTip.parentNode.removeChild(successTip);
                }
            }, 3000);
            
        } catch (error) {
            console.error('繁殖时发生错误:', error);
            this.showErrorMessage('繁殖失败');
        }
    }
    
    // 更新UI
    updateUI() {
        this.updateFishGrid();
        this.updateStats();
        this.updateTasksList();
    }
    
    // 更新鱼类网格
    updateFishGrid() {
        try {
            const fishGrid = document.getElementById('fish-grid');
            if (!fishGrid) {
                console.error('未找到鱼池网格元素');
                this.showErrorMessage('鱼池显示异常');
                return;
            }
            
            // 清空现有内容
            fishGrid.innerHTML = '';
            
            // 验证鱼类数据
            if (!this.gameData.fishes || !Array.isArray(this.gameData.fishes)) {
                console.warn('鱼类数据无效，使用空数组');
                this.gameData.fishes = [];
            }
            
            // 添加活着的鱼儿
            this.gameData.fishes.forEach((fish, index) => {
                try {
                    if (fish && fish.isAlive) {
                        const fishCard = this.createFishCard(fish);
                        if (fishCard) {
                            fishGrid.appendChild(fishCard);
                        }
                    }
                } catch (error) {
                    console.error(`创建鱼儿卡片失败 (索引 ${index}):`, error);
                }
            });
            
            // 添加空槽位
            const aliveFishCount = this.gameData.fishes.filter(f => f && f.isAlive).length;
            const emptySlots = Math.max(0, 12 - aliveFishCount);
            
            for (let i = 0; i < emptySlots; i++) {
                try {
                    const emptyCard = document.createElement('div');
                    if (emptyCard) {
                        emptyCard.className = 'fish-card empty-slot';
                        emptyCard.innerHTML = `
                            <div class="empty-slot-content">
                                <div class="empty-icon">+</div>
                                <p>空槽位</p>
                            </div>
                        `;
                        
                        emptyCard.addEventListener('click', () => {
                            try {
                                this.showAddFishModal();
                            } catch (error) {
                                console.error('点击空槽位错误:', error);
                                this.showErrorMessage('无法打开添加鱼儿界面');
                            }
                        });
                        
                        fishGrid.appendChild(emptyCard);
                    }
                } catch (error) {
                    console.error(`创建空槽位失败 (索引 ${i}):`, error);
                }
            }
            
        } catch (error) {
            console.error('更新鱼池网格时发生错误:', error);
            this.showErrorMessage('鱼池更新失败');
        }
    }
    
    // 创建鱼类卡片
    createFishCard(fish) {
        const card = document.createElement('div');
        card.className = 'fish-card';
        card.innerHTML = `
            <div class="fish-avatar ${fish.type}"></div>
            <div class="fish-info">
                <h3>${fish.name}</h3>
                <div class="fish-stats">
                    <div class="stat-row">
                        <span>年龄:</span>
                        <span>${fish.age}天</span>
                    </div>
                    <div class="stat-row">
                        <span>健康度:</span>
                        <div class="health-bar">
                            <div class="health-bar-bg">
                                <div class="health-fill" style="width: ${fish.health}%"></div>
                            </div>
                            <span>${Math.round(fish.health)}%</span>
                        </div>
                    </div>
                    <div class="stat-row">
                        <span>性格:</span>
                        <span>${this.personalities[fish.personality].name}</span>
                    </div>
                    <div class="stat-row">
                        <span>等级:</span>
                        <span>Lv.${fish.level}</span>
                    </div>
                </div>
            </div>
        `;
        
        card.addEventListener('click', () => this.showFishDetail(fish.id));
        return card;
    }
    
    // 更新统计信息
    updateStats() {
        try {
            // 更新鱼儿数量
            const fishCountElement = document.getElementById('fish-count');
            if (fishCountElement) {
                const aliveFishCount = this.gameData.fishes ? 
                    this.gameData.fishes.filter(f => f && f.isAlive).length : 0;
                fishCountElement.textContent = `${aliveFishCount}/12`;
            } else {
                console.warn('未找到鱼儿数量显示元素');
            }
            
            // 更新饲料数量
            const foodCountElement = document.getElementById('food-count');
            if (foodCountElement) {
                const foodCount = typeof this.gameData.food === 'number' ? 
                    this.gameData.food : 0;
                foodCountElement.textContent = foodCount;
            } else {
                console.warn('未找到饲料数量显示元素');
            }
            
        } catch (error) {
            console.error('更新统计信息时发生错误:', error);
            this.showErrorMessage('统计信息更新失败');
        }
    }
    
    // 生成每日任务
    generateDailyTasks() {
        const today = new Date().toDateString();
        const lastTaskDate = localStorage.getItem('lastTaskDate');
        
        if (lastTaskDate !== today) {
            this.gameData.tasks = [
                {
                    id: 'daily_feed',
                    title: '每日喂食',
                    description: '喂食鱼儿3次',
                    progress: 0,
                    target: 3,
                    reward: 100,
                    completed: false
                },
                {
                    id: 'daily_chat',
                    title: '每日互动',
                    description: '与鱼儿对话5次',
                    progress: 0,
                    target: 5,
                    reward: 150,
                    completed: false
                },
                {
                    id: 'daily_care',
                    title: '悉心照料',
                    description: '保持所有鱼儿健康度在80%以上',
                    progress: 0,
                    target: 1,
                    reward: 200,
                    completed: false
                }
            ];
            
            localStorage.setItem('lastTaskDate', today);
            this.saveGameData();
        }
    }
    
    // 更新任务列表
    updateTasksList() {
        const taskList = document.getElementById('task-list');
        taskList.innerHTML = '';
        
        this.gameData.tasks.forEach(task => {
            const taskItem = document.createElement('div');
            taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
            
            const progressPercent = Math.min(100, (task.progress / task.target) * 100);
            
            taskItem.innerHTML = `
                <div class="task-info">
                    <div class="task-title">${task.title}</div>
                    <div class="task-description">${task.description}</div>
                    <div class="task-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progressPercent}%"></div>
                        </div>
                        <span>${task.progress}/${task.target}</span>
                    </div>
                </div>
                <div class="task-reward">
                    <span class="reward-icon">🌾</span>
                    <span>+${task.reward}</span>
                </div>
            `;
            
            taskList.appendChild(taskItem);
        });
    }
    
    // 更新好友列表
    updateFriendsList() {
        const friendsList = document.getElementById('friends-list');
        friendsList.innerHTML = `
            <div class="friends-placeholder">
                <p>暂无好友</p>
                <p>邀请朋友一起养鱼吧！</p>
            </div>
        `;
    }
    
    // 更新成就
    updateAchievements() {
        const achievementGrid = document.getElementById('achievement-grid');
        const achievements = [
            { id: 'first_fish', name: '初次养鱼', description: '获得第一条鱼', unlocked: this.gameData.fishes.length > 0 },
            { id: 'fish_collector', name: '鱼类收集家', description: '同时拥有5条鱼', unlocked: this.gameData.fishes.filter(f => f.isAlive).length >= 5 },
            { id: 'full_tank', name: '满池生辉', description: '鱼池达到满员状态', unlocked: this.gameData.fishes.filter(f => f.isAlive).length >= 12 },
            { id: 'long_lived', name: '长寿之鱼', description: '拥有一条年龄超过100天的鱼', unlocked: this.gameData.fishes.some(f => f.age >= 100) },
            { id: 'breeder', name: '繁殖专家', description: '成功繁殖一条鱼', unlocked: this.gameData.fishes.some(f => f.name.includes('的孩子')) }
        ];
        
        achievementGrid.innerHTML = '';
        let unlockedCount = 0;
        
        achievements.forEach(achievement => {
            if (achievement.unlocked) unlockedCount++;
            
            const achievementCard = document.createElement('div');
            achievementCard.className = `achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'}`;
            achievementCard.innerHTML = `
                <div class="achievement-icon">${achievement.unlocked ? '🏆' : '🔒'}</div>
                <div class="achievement-info">
                    <h4>${achievement.name}</h4>
                    <p>${achievement.description}</p>
                </div>
            `;
            
            achievementGrid.appendChild(achievementCard);
        });
        
        document.getElementById('achievement-count').textContent = unlockedCount;
    }
    
    // 检查成就
    checkAchievements() {
        // 这里可以添加成就检查逻辑
        this.updateAchievements();
    }
    
    // 更新鱼池主题
    updateTankTheme() {
        const body = document.body;
        body.className = body.className.replace(/theme-\w+/g, '');
        body.classList.add(`theme-${this.gameData.tankTheme}`);
    }
    
    // 游戏主循环
    startGameLoop() {
        setInterval(() => {
            this.updateFishAges();
            this.updateFishHealth();
            this.checkTaskProgress();
            
            if (this.gameData.settings.autoSave) {
                this.saveGameData();
            }
        }, 60000); // 每分钟更新一次
    }
    
    // 更新鱼儿年龄
    updateFishAges() {
        const now = Date.now();
        this.gameData.fishes.forEach(fish => {
            if (fish.isAlive) {
                fish.age = Math.floor((now - fish.birthDate) / (1000 * 60 * 60 * 24));
                
                // 检查是否升级
                const newLevel = Math.floor(fish.experience / 100) + 1;
                if (newLevel > fish.level) {
                    fish.level = newLevel;
                    // 可以在这里添加升级奖励
                }
            }
        });
    }
    
    // 更新鱼儿健康度
    updateFishHealth() {
        this.gameData.fishes.forEach(fish => {
            if (fish.isAlive) {
                const personality = this.personalities[fish.personality];
                const dailyDecay = personality.healthDecay;
                
                // 每天减少健康度
                fish.health -= dailyDecay / 24; // 每小时减少
                
                if (fish.health <= 0) {
                    fish.health = 0;
                    fish.isAlive = false;
                    // 可以添加鱼儿死亡的处理逻辑
                }
            }
        });
        
        this.updateUI();
    }
    
    // 检查任务进度
    checkTaskProgress() {
        // 检查悉心照料任务
        const careTask = this.gameData.tasks.find(t => t.id === 'daily_care');
        if (careTask && !careTask.completed) {
            const healthyFish = this.gameData.fishes.filter(f => f.isAlive && f.health >= 80);
            const aliveFish = this.gameData.fishes.filter(f => f.isAlive);
            
            if (aliveFish.length > 0 && healthyFish.length === aliveFish.length) {
                careTask.progress = 1;
                if (careTask.progress >= careTask.target) {
                    this.completeTask(careTask);
                }
            }
        }
    }
    
    // 完成任务
    completeTask(task) {
        if (!task.completed) {
            task.completed = true;
            this.gameData.food += task.reward;
            this.updateUI();
            
            // 显示任务完成提示
            alert(`任务完成！获得${task.reward}饲料！`);
        }
    }
    
    // 保存游戏数据
    saveGameData() {
        try {
            // 验证数据完整性
            if (!this.validateGameData()) {
                throw new Error('游戏数据验证失败');
            }
            
            this.gameData.lastSaveTime = Date.now();
            const dataString = JSON.stringify(this.gameData);
            
            // 检查存储空间
            if (dataString.length > 5000000) { // 5MB限制
                throw new Error('游戏数据过大，无法保存');
            }
            
            // 备份当前数据
            const currentData = localStorage.getItem('juiceFishGameData');
            if (currentData) {
                localStorage.setItem('juiceFishGameData_backup', currentData);
            }
            
            localStorage.setItem('juiceFishGameData', dataString);
            console.log('游戏数据保存成功');
            
        } catch (error) {
            console.error('保存游戏数据失败:', error);
            this.showErrorMessage('保存失败: ' + error.message);
            
            // 尝试恢复备份数据
            this.restoreBackupData();
        }
    }
    
    // 加载游戏数据
    loadGameData() {
        try {
            const savedData = localStorage.getItem('juiceFishGameData');
            
            if (!savedData) {
                console.log('未找到保存的游戏数据，使用默认数据');
                return;
            }
            
            const parsedData = JSON.parse(savedData);
            
            // 验证加载的数据
            if (!this.validateLoadedData(parsedData)) {
                throw new Error('加载的数据格式无效');
            }
            
            // 数据迁移和兼容性处理
            const migratedData = this.migrateGameData(parsedData);
            this.gameData = { ...this.gameData, ...migratedData };
            
            console.log('游戏数据加载成功');
            
        } catch (error) {
            console.error('加载游戏数据失败:', error);
            this.showErrorMessage('加载失败: ' + error.message);
            
            // 尝试加载备份数据
            this.loadBackupData();
        }
    }
    
    // 验证游戏数据完整性
    validateGameData() {
        try {
            if (!this.gameData || typeof this.gameData !== 'object') {
                return false;
            }
            
            // 检查必要字段
            const requiredFields = ['fishes', 'food', 'achievements', 'tasks', 'settings'];
            for (const field of requiredFields) {
                if (!(field in this.gameData)) {
                    console.warn(`缺少必要字段: ${field}`);
                    return false;
                }
            }
            
            // 验证数据类型
            if (!Array.isArray(this.gameData.fishes) || 
                typeof this.gameData.food !== 'number' ||
                !Array.isArray(this.gameData.achievements) ||
                !Array.isArray(this.gameData.tasks) ||
                typeof this.gameData.settings !== 'object') {
                return false;
            }
            
            return true;
        } catch (error) {
            console.error('数据验证过程中出错:', error);
            return false;
        }
    }
    
    // 验证加载的数据
    validateLoadedData(data) {
        try {
            if (!data || typeof data !== 'object') {
                return false;
            }
            
            // 基本结构检查
            if (data.fishes && !Array.isArray(data.fishes)) {
                return false;
            }
            
            if (data.food !== undefined && typeof data.food !== 'number') {
                return false;
            }
            
            return true;
        } catch (error) {
            console.error('验证加载数据时出错:', error);
            return false;
        }
    }
    
    // 数据迁移和兼容性处理
    migrateGameData(data) {
        try {
            // 版本兼容性处理
            if (!data.version) {
                data.version = '1.0.0';
            }
            
            // 确保所有鱼儿都有必要的属性
            if (data.fishes) {
                data.fishes = data.fishes.map(fish => {
                    return {
                        id: fish.id || Date.now() + Math.random(),
                        name: fish.name || '未命名鱼儿',
                        type: fish.type || 'goldfish',
                        personality: fish.personality || 'calm',
                        health: fish.health || 100,
                        experience: fish.experience || 0,
                        age: fish.age || 0,
                        isAlive: fish.isAlive !== undefined ? fish.isAlive : true,
                        birthTime: fish.birthTime || Date.now(),
                        lastInteraction: fish.lastInteraction || Date.now(),
                        chatHistory: fish.chatHistory || [],
                        ...fish
                    };
                });
            }
            
            // 确保设置对象完整
            if (data.settings) {
                data.settings = {
                    sound: true,
                    autoSave: true,
                    notifications: false,
                    ...data.settings
                };
            }
            
            return data;
        } catch (error) {
            console.error('数据迁移失败:', error);
            return data;
        }
    }
    
    // 恢复备份数据
    restoreBackupData() {
        try {
            const backupData = localStorage.getItem('juiceFishGameData_backup');
            if (backupData) {
                localStorage.setItem('juiceFishGameData', backupData);
                console.log('已恢复备份数据');
                this.showErrorMessage('已恢复到上次备份的数据');
            }
        } catch (error) {
            console.error('恢复备份数据失败:', error);
        }
    }
    
    // 加载备份数据
    loadBackupData() {
        try {
            const backupData = localStorage.getItem('juiceFishGameData_backup');
            if (backupData) {
                const parsedBackup = JSON.parse(backupData);
                if (this.validateLoadedData(parsedBackup)) {
                    this.gameData = { ...this.gameData, ...parsedBackup };
                    console.log('已加载备份数据');
                    this.showErrorMessage('已加载备份数据，可能会丢失最近的进度');
                    return;
                }
            }
            
            // 如果备份也无效，重置为默认数据
            console.warn('备份数据也无效，重置为默认数据');
            this.resetToDefaultData();
            
        } catch (error) {
            console.error('加载备份数据失败:', error);
            this.resetToDefaultData();
        }
    }
    
    // 重置为默认数据
    resetToDefaultData() {
        this.gameData = {
            fishes: [],
            food: 1000,
            achievements: [],
            friends: [],
            tasks: [],
            settings: {
                sound: true,
                autoSave: true,
                notifications: false
            },
            tankTheme: 'ocean',
            lastSaveTime: Date.now(),
            version: '1.0.0'
        };
        
        this.showErrorMessage('数据已重置为默认状态');
        console.log('游戏数据已重置为默认状态');
    }
    
    // 显示错误消息
    showErrorMessage(message) {
        // 创建错误提示元素
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ff4444;
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 10000;
            font-size: 14px;
            max-width: 300px;
            word-wrap: break-word;
        `;
        
        document.body.appendChild(errorDiv);
        
        // 3秒后自动移除
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 3000);
    }
    
    // 设置全局错误处理
    setupGlobalErrorHandling() {
        // 捕获未处理的JavaScript错误
        window.addEventListener('error', (event) => {
            this.handleGlobalError('JavaScript错误', event.error, {
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                message: event.message
            });
        });
        
        // 捕获未处理的Promise拒绝
        window.addEventListener('unhandledrejection', (event) => {
            this.handleGlobalError('Promise拒绝', event.reason, {
                type: 'unhandledrejection',
                promise: event.promise
            });
            
            // 阻止默认的控制台错误输出
            event.preventDefault();
        });
        
        // 捕获资源加载错误
        window.addEventListener('error', (event) => {
            if (event.target !== window) {
                this.handleResourceError(event.target, event);
            }
        }, true);
        
        console.log('全局错误处理已设置');
    }
    
    // 处理全局错误
    handleGlobalError(type, error, details = {}) {
        this.errorCount = (this.errorCount || 0) + 1;
        
        const errorInfo = {
            type: type,
            message: error?.message || String(error),
            stack: error?.stack,
            timestamp: new Date().toISOString(),
            url: window.location.href,
            userAgent: navigator.userAgent,
            gameState: {
                fishCount: this.gameData?.fishes?.length || 0,
                selectedFish: this.selectedFish?.name || null,
                currentTab: this.currentTab
            },
            details: details
        };
        
        console.error(`全局错误 [${type}]:`, errorInfo);
        
        // 记录错误到本地存储（用于调试）
        this.logErrorToStorage(errorInfo);
        
        // 根据错误严重程度决定处理方式
        if (this.isCriticalError(error)) {
            this.handleCriticalError(type, error);
        } else {
            this.showErrorMessage(`发生了一个错误，游戏将继续运行`);
        }
        
        // 如果错误过多，提示用户刷新页面
        const maxErrors = 10;
        if (this.errorCount >= maxErrors) {
            this.handleTooManyErrors();
        }
    }
    
    // 处理资源加载错误
    handleResourceError(element, event) {
        const resourceType = element.tagName?.toLowerCase() || 'unknown';
        const resourceSrc = element.src || element.href || 'unknown';
        
        console.warn(`资源加载失败 [${resourceType}]: ${resourceSrc}`);
        
        // 对于关键资源，显示错误提示
        if (resourceType === 'script' || resourceType === 'link') {
            this.showErrorMessage('部分资源加载失败，游戏功能可能受影响');
        }
    }
    
    // 判断是否为关键错误
    isCriticalError(error) {
        const criticalPatterns = [
            /Cannot read prop/i,
            /is not a function/i,
            /localStorage/i,
            /JSON/i,
            /ReferenceError/i
        ];
        
        const errorMessage = error?.message || String(error);
        return criticalPatterns.some(pattern => pattern.test(errorMessage));
    }
    
    // 处理关键错误
    handleCriticalError(type, error) {
        console.error(`关键错误 [${type}]:`, error);
        
        // 尝试保存游戏数据
        try {
            this.saveGameData();
        } catch (saveError) {
            console.error('保存游戏数据失败:', saveError);
        }
        
        // 显示关键错误提示
        const errorMessage = `游戏遇到严重错误：${error?.message || '未知错误'}。建议刷新页面重新开始。`;
        this.showErrorMessage(errorMessage);
        
        // 停止游戏循环以防止进一步错误
        if (this.gameLoopInterval) {
            clearInterval(this.gameLoopInterval);
        }
    }
    
    // 处理错误过多的情况
    handleTooManyErrors() {
        console.error(`错误次数过多 (${this.errorCount}/10)，建议刷新页面`);
        
        // 创建刷新提示
        const refreshDiv = document.createElement('div');
        refreshDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #ff4444;
            color: white;
            padding: 24px;
            border-radius: 12px;
            text-align: center;
            z-index: 10001;
            box-shadow: 0 8px 24px rgba(0,0,0,0.3);
        `;
        
        refreshDiv.innerHTML = `
            <h3 style="margin: 0 0 16px 0;">游戏遇到多个错误</h3>
            <p style="margin: 0 0 20px 0;">为了确保最佳体验，建议刷新页面</p>
            <button onclick="window.location.reload()" style="
                background: white;
                color: #ff4444;
                border: none;
                padding: 12px 24px;
                border-radius: 6px;
                font-weight: bold;
                cursor: pointer;
            ">刷新页面</button>
        `;
        
        document.body.appendChild(refreshDiv);
    }
    
    // 记录错误到本地存储
    logErrorToStorage(errorInfo) {
        try {
            const errorLog = JSON.parse(localStorage.getItem('juicefish_error_log') || '[]');
            errorLog.push(errorInfo);
            
            // 只保留最近50个错误
            if (errorLog.length > 50) {
                errorLog.splice(0, errorLog.length - 50);
            }
            
            localStorage.setItem('juicefish_error_log', JSON.stringify(errorLog));
        } catch (logError) {
            console.error('记录错误日志失败:', logError);
        }
    }
    
    // 验证鱼儿名字
    validateFishName(name) {
        try {
            // 检查是否为空
            if (!name || typeof name !== 'string') {
                return {
                    isValid: false,
                    message: '请输入鱼儿名字！'
                };
            }
            
            // 检查长度
            if (name.length === 0) {
                return {
                    isValid: false,
                    message: '鱼儿名字不能为空！'
                };
            }
            
            if (name.length > 20) {
                return {
                    isValid: false,
                    message: '鱼儿名字过长，请控制在20字以内'
                };
            }
            
            if (name.length < 1) {
                return {
                    isValid: false,
                    message: '鱼儿名字至少需要1个字符'
                };
            }
            
            // 检查特殊字符
            const invalidChars = /[<>"'&\\]/;
            if (invalidChars.test(name)) {
                return {
                    isValid: false,
                    message: '鱼儿名字包含无效字符，请使用字母、数字、中文或常用符号'
                };
            }
            
            // 检查是否只包含空格
            if (name.trim().length === 0) {
                return {
                    isValid: false,
                    message: '鱼儿名字不能只包含空格'
                };
            }
            
            // 检查敏感词（简单示例）
            const sensitiveWords = ['admin', 'system', 'null', 'undefined', 'test'];
            const lowerName = name.toLowerCase();
            if (sensitiveWords.some(word => lowerName.includes(word))) {
                return {
                    isValid: false,
                    message: '鱼儿名字包含保留词，请换个名字'
                };
            }
            
            return {
                isValid: true,
                message: '名字验证通过'
            };
            
        } catch (error) {
            console.error('验证鱼儿名字时发生错误:', error);
            return {
                isValid: false,
                message: '名字验证失败，请重试'
            };
        }
    }
    
    // 验证聊天消息
    validateChatMessage(message) {
        try {
            // 检查是否为空
            if (!message || typeof message !== 'string') {
                return {
                    isValid: false,
                    message: '请输入消息内容'
                };
            }
            
            // 检查长度
            if (message.length === 0) {
                return {
                    isValid: false,
                    message: '消息内容不能为空'
                };
            }
            
            if (message.length > 200) {
                return {
                    isValid: false,
                    message: '消息内容过长，请控制在200字以内'
                };
            }
            
            // 检查是否只包含空格
            if (message.trim().length === 0) {
                return {
                    isValid: false,
                    message: '消息不能只包含空格'
                };
            }
            
            // 检查特殊字符（允许更多字符用于聊天）
            const invalidChars = /[<>"'&\\]/;
            if (invalidChars.test(message)) {
                return {
                    isValid: false,
                    message: '消息包含无效字符，请避免使用特殊符号'
                };
            }
            
            // 检查重复字符（防止刷屏）
            const repeatedChar = /(..)\1{4,}/; // 检查连续重复的字符
            if (repeatedChar.test(message)) {
                return {
                    isValid: false,
                    message: '请避免重复输入相同内容'
                };
            }
            
            // 检查是否全是数字或符号
            const onlyNumbersOrSymbols = /^[0-9\s\p{P}]+$/u;
            if (onlyNumbersOrSymbols.test(message)) {
                return {
                    isValid: false,
                    message: '请输入有意义的文字内容'
                };
            }
            
            return {
                isValid: true,
                message: '消息验证通过'
            };
            
        } catch (error) {
            console.error('验证聊天消息时发生错误:', error);
            return {
                isValid: false,
                message: '消息验证失败，请重试'
            };
        }
    }
    
    // 通用输入清理方法
    sanitizeInput(input) {
        try {
            if (!input || typeof input !== 'string') {
                return '';
            }
            
            // 移除危险字符
            return input
                .replace(/[<>"'&\\]/g, '') // 移除HTML特殊字符
                .replace(/\s+/g, ' ') // 合并多个空格
                .trim(); // 移除首尾空格
                
        } catch (error) {
            console.error('清理输入时发生错误:', error);
            return '';
        }
    }
}

// 初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    new JuiceFishGame();
});

// 添加一些CSS样式用于空槽位和成就
const additionalStyles = `
.empty-slot {
    border: 2px dashed #ccc;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 200px;
    opacity: 0.6;
    transition: all 0.3s ease;
}

.empty-slot:hover {
    border-color: var(--primary-orange);
    opacity: 1;
    background: rgba(255, 154, 0, 0.05);
}

.empty-slot-content {
    text-align: center;
    color: #666;
}

.empty-icon {
    font-size: 48px;
    margin-bottom: 8px;
    color: #ccc;
}

.achievement-card {
    background: var(--white);
    border-radius: var(--border-radius);
    box-shadow: var(--card-shadow);
    padding: 20px;
    display: flex;
    align-items: center;
    gap: 16px;
    transition: var(--transition);
}

.achievement-card.locked {
    opacity: 0.5;
    filter: grayscale(1);
}

.achievement-card.unlocked {
    border: 2px solid var(--primary-orange);
}

.achievement-icon {
    font-size: 32px;
}

.achievement-info h4 {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 4px;
}

.achievement-info p {
    font-size: 14px;
    color: #666;
}

.friends-placeholder {
    text-align: center;
    padding: 60px 20px;
    color: #666;
}

.friends-placeholder p {
    margin-bottom: 8px;
}

#achievement-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
}
`;

// 添加样式到页面
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);