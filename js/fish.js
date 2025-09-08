// 鱼类管理模块

class Fish {
    constructor(data = {}) {
        this.id = data.id || generateId();
        this.name = data.name || '';
        this.description = data.description || '';
        this.personality = data.personality || 'friendly';
        this.level = data.level || 1;
        this.experience = data.experience || 0;
        this.mood = data.mood || 'happy';
        this.energy = data.energy || 100;
        this.hunger = data.hunger || 0;
        this.relationships = data.relationships || {};
        this.traits = data.traits || [];
        this.createdAt = data.createdAt || new Date().toISOString();
        this.lastInteraction = data.lastInteraction || new Date().toISOString();
        this.position = data.position || { x: 50, y: 50 };
        this.color = data.color || this.generateRandomColor();
        this.size = data.size || 'medium';
        this.specialAbilities = data.specialAbilities || [];
        
        // 生成视觉特征
        this.visualFeatures = data.visualFeatures || this.generateVisualFeatures();
    }
    
    /**
     * 生成随机颜色
     */
    generateRandomColor() {
        const colors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
            '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
            '#BB8FCE', '#85C1E9', '#F8C471', '#82E0AA'
        ];
        return randomChoice(colors);
    }
    
    /**
     * 生成视觉特征
     */
    generateVisualFeatures() {
        const patterns = ['solid', 'striped', 'spotted', 'gradient'];
        const finTypes = ['normal', 'large', 'flowing', 'spiky'];
        const eyeTypes = ['normal', 'large', 'sleepy', 'bright'];
        
        return {
            pattern: randomChoice(patterns),
            finType: randomChoice(finTypes),
            eyeType: randomChoice(eyeTypes),
            hasStripes: Math.random() > 0.7,
            hasSpots: Math.random() > 0.8,
            glowEffect: Math.random() > 0.9
        };
    }
    
    /**
     * 获取鱼的表情符号
     */
    getEmoji() {
        return getFishEmoji(this.personality);
    }
    
    /**
     * 获取鱼的显示名称
     */
    getDisplayName() {
        return this.name || `${this.getEmoji()} 无名鱼`;
    }
    
    /**
     * 获取鱼的心情描述
     */
    getMoodDescription() {
        const moodMap = {
            happy: '开心',
            excited: '兴奋',
            calm: '平静',
            sleepy: '困倦',
            hungry: '饥饿',
            playful: '顽皮',
            curious: '好奇',
            lonely: '孤独'
        };
        return moodMap[this.mood] || '未知';
    }
    
    /**
     * 获取性格描述
     */
    getPersonalityDescription() {
        const personalityMap = {
            friendly: '友善的',
            curious: '好奇的',
            calm: '平静的',
            energetic: '活跃的',
            mysterious: '神秘的'
        };
        return personalityMap[this.personality] || '独特的';
    }
    
    /**
     * 更新经验值
     */
    addExperience(exp) {
        this.experience += exp;
        const newLevel = Math.floor(this.experience / 100) + 1;
        
        if (newLevel > this.level) {
            const oldLevel = this.level;
            this.level = newLevel;
            this.onLevelUp(oldLevel, newLevel);
            return true;
        }
        return false;
    }
    
    /**
     * 升级事件
     */
    onLevelUp(oldLevel, newLevel) {
        // 恢复状态
        this.energy = 100;
        this.hunger = 0;
        
        // 可能获得新特质
        if (Math.random() > 0.7) {
            this.addRandomTrait();
        }
        
        // 记录成长事件
        gameStorage.addGrowthEvent({
            type: 'levelUp',
            fishId: this.id,
            oldLevel: oldLevel,
            newLevel: newLevel,
            timestamp: new Date().toISOString()
        });
        
        showNotification(`${this.getDisplayName()} 升级到 ${newLevel} 级！`, 'success');
    }
    
    /**
     * 添加随机特质
     */
    addRandomTrait() {
        const availableTraits = [
            'intelligent', 'brave', 'gentle', 'swift', 'wise',
            'colorful', 'graceful', 'strong', 'lucky', 'magical'
        ];
        
        const newTraits = availableTraits.filter(trait => !this.traits.includes(trait));
        if (newTraits.length > 0) {
            const newTrait = randomChoice(newTraits);
            this.traits.push(newTrait);
            
            showNotification(`${this.getDisplayName()} 获得了新特质：${this.getTraitDescription(newTrait)}`, 'success');
        }
    }
    
    /**
     * 获取特质描述
     */
    getTraitDescription(trait) {
        const descriptions = {
            'swimmer': '游泳健将 - 在水中游得特别快',
            'social': '社交达人 - 善于与其他鱼交流',
            'intelligent': '聪明伶俐 - 学习能力超强',
            'artistic': '艺术天赋 - 有独特的审美能力',
            'leader': '领导能力 - 天生的领袖气质',
            'empathetic': '善解人意 - 能理解他人情感',
            'brave': '勇敢无畏 - 面对困难不退缩',
            'curious': '好奇心强 - 对一切都充满兴趣',
            'patient': '耐心十足 - 做事从不急躁',
            'gentle': '温和 - 性格温柔',
            'swift': '敏捷 - 行动迅速',
            'wise': '智慧 - 充满智慧',
            'colorful': '多彩 - 色彩丰富',
            'graceful': '优雅 - 动作优美',
            'strong': '强壮 - 体格健壮',
            'lucky': '幸运 - 运气很好',
            'magical': '神奇 - 拥有神奇能力'
        };
        return descriptions[trait] || trait;
    }
    
    /**
     * 获取关系描述
     */
    getRelationshipDescription() {
        const ownerRelations = {
            'pet': '宠物关系 - 依赖主人的照顾',
            'friend': '朋友关系 - 平等互助的伙伴',
            'companion': '伙伴关系 - 形影不离的搭档',
            'family': '家人关系 - 亲密无间的家庭成员'
        };
        
        const fishAttitudes = {
            'friendly': '友好态度 - 喜欢与其他鱼交朋友',
            'neutral': '中性态度 - 保持适当的距离',
            'competitive': '竞争态度 - 喜欢与其他鱼比较',
            'protective': '保护态度 - 会保护弱小的鱼'
        };
        
        return {
            owner: ownerRelations[this.relationships.owner] || this.relationships.owner,
            otherFish: fishAttitudes[this.relationships.otherFish] || this.relationships.otherFish
        };
    }
    
    /**
     * 互动
     */
    interact(type = 'chat') {
        this.lastInteraction = new Date().toISOString();
        
        switch (type) {
            case 'chat':
                this.addExperience(5);
                this.adjustMood('happy', 10);
                break;
            case 'feed':
                this.hunger = Math.max(0, this.hunger - 30);
                this.energy = Math.min(100, this.energy + 20);
                this.adjustMood('happy', 15);
                break;
            case 'play':
                this.addExperience(3);
                this.energy = Math.max(0, this.energy - 10);
                this.adjustMood('playful', 20);
                break;
        }
        
        this.updateNeeds();
    }
    
    /**
     * 调整心情
     */
    adjustMood(targetMood, intensity = 10) {
        // 简化的心情系统
        if (Math.random() * 100 < intensity) {
            this.mood = targetMood;
        }
    }
    
    /**
     * 更新需求状态
     */
    updateNeeds() {
        const now = new Date();
        const lastInteraction = new Date(this.lastInteraction);
        const hoursSinceInteraction = (now - lastInteraction) / (1000 * 60 * 60);
        
        // 随时间增加饥饿度
        this.hunger = Math.min(100, this.hunger + hoursSinceInteraction * 2);
        
        // 随时间减少能量
        this.energy = Math.max(0, this.energy - hoursSinceInteraction * 1);
        
        // 根据状态调整心情
        if (this.hunger > 80) {
            this.mood = 'hungry';
        } else if (this.energy < 20) {
            this.mood = 'sleepy';
        } else if (hoursSinceInteraction > 24) {
            this.mood = 'lonely';
        }
    }
    
    /**
     * 获取状态描述
     */
    getStatusDescription() {
        const status = [];
        
        if (this.hunger > 70) status.push('饥饿');
        if (this.energy < 30) status.push('疲倦');
        if (this.level > 5) status.push('经验丰富');
        if (this.traits.length > 3) status.push('特质丰富');
        
        return status.length > 0 ? status.join('、') : '状态良好';
    }
    
    /**
     * 生成AI描述提示
     */
    generateAIPrompt() {
        return `一条${this.getPersonalityDescription()}的鱼，名叫${this.name}，${this.description}。当前心情：${this.getMoodDescription()}，等级：${this.level}，特质：${this.traits.map(t => this.getTraitDescription(t)).join('、')}。`;
    }
    
    /**
     * 序列化数据
     */
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            personality: this.personality,
            level: this.level,
            experience: this.experience,
            mood: this.mood,
            energy: this.energy,
            hunger: this.hunger,
            relationships: this.relationships,
            traits: this.traits,
            createdAt: this.createdAt,
            lastInteraction: this.lastInteraction,
            position: this.position,
            color: this.color,
            size: this.size,
            specialAbilities: this.specialAbilities,
            visualFeatures: this.visualFeatures
        };
    }
}

// 鱼类管理器
class FishManager {
    constructor() {
        this.currentFish = null;
        this.fishDisplay = null;
        this.swimTimer = null;
        this.init();
    }
    
    /**
     * 初始化
     */
    init() {
        this.fishDisplay = document.getElementById('fish-display');
        this.loadFish();
    }
    
    /**
     * 加载鱼数据
     */
    loadFish() {
        const fishData = gameStorage.getFishData();
        if (fishData) {
            this.currentFish = new Fish(fishData);
            this.currentFish.updateNeeds();
            this.displayFish();
        } else {
            this.showCreateFishPrompt();
        }
    }
    
    /**
     * 创建新鱼
     */
    createFish(fishData) {
        this.currentFish = new Fish(fishData);
        
        // 保存到存储
        gameStorage.saveFishData(this.currentFish.toJSON());
        
        // 解锁成就
        gameStorage.unlockAchievement('firstFish');
        
        // 添加积分
        gameStorage.addPoints(10, '创建第一条鱼');
        
        // 记录成长事件
        gameStorage.addGrowthEvent({
            type: 'fishCreated',
            fishId: this.currentFish.id,
            fishName: this.currentFish.name,
            timestamp: new Date().toISOString()
        });
        
        this.displayFish();
        showNotification(`${this.currentFish.getDisplayName()} 诞生了！`, 'success');
        
        return this.currentFish;
    }
    
    /**
     * 显示鱼
     */
    displayFish() {
        if (!this.currentFish || !this.fishDisplay) return;
        
        // 清除现有内容
        this.fishDisplay.innerHTML = '';
        
        // 创建鱼元素
        const fishElement = document.createElement('div');
        fishElement.className = 'fish';
        fishElement.innerHTML = this.currentFish.getEmoji();
        fishElement.style.color = this.currentFish.color;
        fishElement.style.left = this.currentFish.position.x + '%';
        fishElement.style.top = this.currentFish.position.y + '%';
        
        // 添加点击事件
        fishElement.addEventListener('click', () => {
            this.onFishClick();
        });
        
        // 添加鱼信息显示
        fishElement.title = `${this.currentFish.getDisplayName()}\n等级: ${this.currentFish.level}\n心情: ${this.currentFish.getMoodDescription()}\n状态: ${this.currentFish.getStatusDescription()}`;
        
        this.fishDisplay.appendChild(fishElement);
        
        // 启动游泳动画
        this.startSwimming(fishElement);
        
        // 更新UI
        this.updateFishInfo();
    }
    
    /**
     * 显示创建鱼提示
     */
    showCreateFishPrompt() {
        if (!this.fishDisplay) return;
        
        this.fishDisplay.innerHTML = `
            <div class="fish-placeholder">
                <p>🐠</p>
                <p>点击创建你的第一条鱼</p>
            </div>
        `;
        
        const placeholder = this.fishDisplay.querySelector('.fish-placeholder');
        placeholder.addEventListener('click', () => {
            // 切换到创建面板
            const createTab = document.querySelector('[data-tab="create"]');
            if (createTab) {
                createTab.click();
            }
        });
    }
    
    /**
     * 鱼点击事件
     */
    onFishClick() {
        if (!this.currentFish) return;
        
        // 互动
        this.currentFish.interact('play');
        
        // 保存数据
        gameStorage.saveFishData(this.currentFish.toJSON());
        
        // 添加积分
        const points = gameStorage.addPoints(2, '与鱼互动');
        if (points > 0) {
            showNotification(`+${points} 积分`, 'success', 1000);
        }
        
        // 更新显示
        this.updateFishInfo();
        
        // 添加动画效果
        const fishElement = this.fishDisplay.querySelector('.fish');
        if (fishElement) {
            fishElement.classList.add('bounce');
            setTimeout(() => {
                fishElement.classList.remove('bounce');
            }, 600);
        }
    }
    
    /**
     * 开始游泳动画
     */
    startSwimming(fishElement) {
        if (!fishElement) return;
        
        // 清除之前的定时器
        if (this.swimTimer) {
            clearInterval(this.swimTimer);
        }
        
        const moveRandomly = () => {
            if (!this.fishDisplay || !this.currentFish) return;
            
            const rect = this.fishDisplay.getBoundingClientRect();
            const newPosition = getRandomFishPosition(this.fishDisplay);
            
            // 更新鱼的位置
            this.currentFish.position = {
                x: (newPosition.x / rect.width) * 100,
                y: (newPosition.y / rect.height) * 100
            };
            
            fishElement.style.left = this.currentFish.position.x + '%';
            fishElement.style.top = this.currentFish.position.y + '%';
            
            // 保存位置
            gameStorage.saveFishData(this.currentFish.toJSON());
        };
        
        // 定期移动
        this.swimTimer = setInterval(moveRandomly, randomInt(5000, 15000));
    }
    
    /**
     * 更新鱼信息显示
     */
    updateFishInfo() {
        if (!this.currentFish) return;
        
        // 更新基本信息
        const fishNameDisplay = document.getElementById('fish-name-display');
        const fishLevel = document.getElementById('fish-level');
        const fishExp = document.getElementById('fish-exp');
        const fishMood = document.getElementById('fish-mood');
        
        if (fishNameDisplay) {
            fishNameDisplay.textContent = this.currentFish.getDisplayName();
        }
        
        if (fishLevel) {
            fishLevel.textContent = this.currentFish.level;
        }
        
        if (fishExp) {
            const expNeeded = this.currentFish.level * 100;
            fishExp.textContent = `${this.currentFish.experience}/${expNeeded}`;
        }
        
        if (fishMood) {
            fishMood.textContent = this.currentFish.getMoodDescription();
        }
        
        // 更新详细信息面板（如果存在）
        this.updateDetailedInfo();
        
        // 更新聊天面板状态
        const chatInput = document.getElementById('chat-input');
        const sendButton = document.getElementById('send-message');
        
        if (chatInput && sendButton) {
            chatInput.disabled = false;
            sendButton.disabled = false;
            chatInput.placeholder = `和 ${this.currentFish.getDisplayName()} 说些什么...`;
        }
    }
    
    /**
     * 更新详细信息
     */
    updateDetailedInfo() {
        if (!this.currentFish) return;
        
        // 创建或更新详细信息面板
        let detailPanel = document.querySelector('.fish-detail-panel');
        if (!detailPanel) {
            detailPanel = document.createElement('div');
            detailPanel.className = 'fish-detail-panel';
            const fishInfoPanel = document.querySelector('.fish-info-panel');
            if (fishInfoPanel) {
                fishInfoPanel.appendChild(detailPanel);
            }
        }
        
        const relationships = this.currentFish.getRelationshipDescription();
        
        detailPanel.innerHTML = `
            <div class="fish-description">
                <h4>描述</h4>
                <p>${this.currentFish.description || '这是一条特别的鱼'}</p>
            </div>
            
            <div class="fish-traits">
                <h4>特质</h4>
                <div class="traits-list">
                    ${this.currentFish.traits.map(trait => 
                        `<span class="trait-tag">${this.currentFish.getTraitDescription(trait)}</span>`
                    ).join('')}
                </div>
            </div>
            
            <div class="fish-relationships">
                <h4>关系网络</h4>
                <div class="relationship-info">
                    <p><strong>与主人:</strong> ${relationships.owner}</p>
                    <p><strong>对其他鱼:</strong> ${relationships.otherFish}</p>
                </div>
            </div>
        `;
    }
    
    /**
     * 获取当前鱼
     */
    getCurrentFish() {
        return this.currentFish;
    }
    
    /**
     * 喂食
     */
    feedFish() {
        if (!this.currentFish) return false;
        
        this.currentFish.interact('feed');
        gameStorage.saveFishData(this.currentFish.toJSON());
        
        const points = gameStorage.addPoints(3, '喂食');
        if (points > 0) {
            showNotification(`喂食成功！+${points} 积分`, 'success');
        }
        
        this.updateFishInfo();
        return true;
    }
    
    /**
     * 恢复动画
     */
    resumeAnimations() {
        if (!this.currentFish) return;
        
        // 重新启动游泳动画
        const fishElement = this.fishDisplay?.querySelector('.fish');
        if (fishElement) {
            this.startSwimming(fishElement);
        }
    }
    
    /**
     * 暂停动画
     */
    pauseAnimations() {
        // 清除所有动画定时器
        if (this.swimTimer) {
            clearInterval(this.swimTimer);
            this.swimTimer = null;
        }
    }
    
    /**
     * 定期更新鱼的状态
     */
    startStatusUpdate() {
        setInterval(() => {
            if (this.currentFish) {
                this.currentFish.updateNeeds();
                gameStorage.saveFishData(this.currentFish.toJSON());
                this.updateFishInfo();
            }
        }, 60000); // 每分钟更新一次
    }
}

// 创建全局鱼管理器实例
const fishManager = new FishManager();

// 挂载到全局对象
window.fishManager = fishManager;

// 启动状态更新
fishManager.startStatusUpdate();