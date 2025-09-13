// 鱼类管理模块

// 鱼缸管理器类 - 支持12条鱼的养殖系统
class FishTankManager {
    constructor() {
        this.maxSlots = 12;
        this.fishSlots = new Array(this.maxSlots).fill(null);
        this.selectedSlot = 0;
        this.init();
    }
    
    /**
     * 初始化鱼缸管理器
     */
    init() {
        this.loadFishData();
        this.renderTankGrid();
        this.bindEvents();
        this.startLifecycleTimer();
    }
    
    /**
     * 加载鱼类数据
     */
    loadFishData() {
        const savedData = gameStorage.getAllFishData();
        if (savedData && Array.isArray(savedData)) {
            savedData.forEach((fishData, index) => {
                if (index < this.maxSlots && fishData) {
                    this.fishSlots[index] = new Fish(fishData);
                }
            });
        }
    }
    
    /**
     * 渲染鱼缸网格
     */
    renderTankGrid() {
        const tankContainer = document.getElementById('fish-tank-grid');
        if (!tankContainer) {
            console.warn('鱼缸容器未找到');
            return;
        }
        
        tankContainer.innerHTML = '';
        tankContainer.className = 'fish-tank-grid';
        
        for (let i = 0; i < this.maxSlots; i++) {
            const slotElement = this.createSlotElement(i);
            tankContainer.appendChild(slotElement);
        }
    }
    
    /**
     * 创建鱼槽元素
     */
    createSlotElement(slotIndex) {
        const slot = document.createElement('div');
        slot.className = `fish-slot ${this.selectedSlot === slotIndex ? 'selected' : ''}`;
        slot.dataset.slotIndex = slotIndex;
        
        const fish = this.fishSlots[slotIndex];
        
        if (fish) {
            slot.innerHTML = `
                <div class="fish-display">
                    <div class="fish-avatar" style="background-color: ${fish.color}">
                        ${fish.getEmoji()}
                    </div>
                    <div class="fish-info">
                        <div class="fish-name">${fish.getDisplayName()}</div>
                        <div class="fish-stats">
                            <div class="health-bar">
                                <div class="health-fill" style="width: ${fish.health}%"></div>
                            </div>
                            <div class="level-badge">Lv.${fish.level}</div>
                        </div>
                        <div class="fish-age">${fish.getAgeInDays()}天</div>
                    </div>
                </div>
                <div class="slot-actions">
                    <button class="action-btn feed-btn" title="喂食">
                        <i class="icon icon-feed"></i>
                    </button>
                    <button class="action-btn play-btn" title="玩耍">
                        <i class="icon icon-play"></i>
                    </button>
                    <button class="action-btn chat-btn" title="聊天">
                        <i class="icon icon-chat"></i>
                    </button>
                </div>
            `;
        } else {
            slot.innerHTML = `
                <div class="empty-slot">
                    <div class="add-fish-btn">
                        <i class="icon icon-fish icon-large"></i>
                        <span>添加新鱼</span>
                    </div>
                </div>
            `;
        }
        
        return slot;
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        const tankContainer = document.getElementById('fish-tank-grid');
        if (!tankContainer) return;
        
        tankContainer.addEventListener('click', (e) => {
            const slot = e.target.closest('.fish-slot');
            if (!slot) return;
            
            const slotIndex = parseInt(slot.dataset.slotIndex);
            
            // 处理不同的点击事件
            if (e.target.closest('.add-fish-btn')) {
                this.showCreateFishDialog(slotIndex);
            } else if (e.target.closest('.feed-btn')) {
                this.feedFish(slotIndex);
            } else if (e.target.closest('.play-btn')) {
                this.playWithFish(slotIndex);
            } else if (e.target.closest('.chat-btn')) {
                this.openChatWithFish(slotIndex);
            } else {
                this.selectSlot(slotIndex);
            }
        });
    }
    
    /**
     * 选择鱼槽
     */
    selectSlot(slotIndex) {
        this.selectedSlot = slotIndex;
        this.renderTankGrid();
        this.updateSelectedFishInfo();
    }
    
    /**
     * 添加鱼到指定槽位
     */
    addFish(slotIndex, fishData) {
        if (slotIndex < 0 || slotIndex >= this.maxSlots) {
            showNotification('无效的槽位索引', 'error');
            return false;
        }
        
        if (this.fishSlots[slotIndex] !== null) {
            showNotification('该槽位已有鱼类', 'warning');
            return false;
        }
        
        const fish = new Fish(fishData);
        fish.slotPosition = slotIndex;
        this.fishSlots[slotIndex] = fish;
        
        this.saveFishData();
        this.renderTankGrid();
        this.selectSlot(slotIndex);
        
        showNotification(`${fish.getDisplayName()} 已添加到槽位 ${slotIndex + 1}`, 'success');
        return true;
    }
    
    /**
     * 移除鱼类
     */
    removeFish(slotIndex) {
        if (slotIndex < 0 || slotIndex >= this.maxSlots) return false;
        
        const fish = this.fishSlots[slotIndex];
        if (!fish) return false;
        
        // 保存到历史记录
        gameStorage.addFishToHistory(fish.toJSON());
        
        this.fishSlots[slotIndex] = null;
        this.saveFishData();
        this.renderTankGrid();
        
        showNotification(`${fish.getDisplayName()} 已离开`, 'info');
        return true;
    }
    
    /**
     * 获取当前选中的鱼
     */
    getCurrentFish() {
        return this.fishSlots[this.selectedSlot];
    }
    
    /**
     * 获取所有活着的鱼
     */
    getAllAliveFish() {
        return this.fishSlots.filter(fish => fish && fish.isAlive);
    }
    
    /**
     * 获取空槽位数量
     */
    getEmptySlotCount() {
        return this.fishSlots.filter(slot => slot === null).length;
    }
    
    /**
     * 喂食鱼类
     */
    feedFish(slotIndex) {
        const fish = this.fishSlots[slotIndex];
        if (!fish) return;
        
        const result = fish.feed();
        if (result.success) {
            gameStorage.addPoints(result.points, '喂食');
            this.renderTankGrid();
            showNotification(`${fish.getDisplayName()} ${result.message}`, 'success');
        } else {
            showNotification(result.message, 'warning');
        }
    }
    
    /**
     * 与鱼类玩耍
     */
    playWithFish(slotIndex) {
        const fish = this.fishSlots[slotIndex];
        if (!fish) return;
        
        const result = fish.play();
        if (result.success) {
            gameStorage.addPoints(result.points, '玩耍');
            this.renderTankGrid();
            showNotification(`${fish.getDisplayName()} ${result.message}`, 'success');
        } else {
            showNotification(result.message, 'warning');
        }
    }
    
    /**
     * 打开与鱼类的聊天
     */
    openChatWithFish(slotIndex) {
        const fish = this.fishSlots[slotIndex];
        if (!fish) return;
        
        this.selectSlot(slotIndex);
        // 切换到聊天视图
        if (typeof game !== 'undefined' && game.navigateTo) {
            game.navigateTo('chat');
        }
    }
    
    /**
     * 显示创建鱼类对话框
     */
    showCreateFishDialog(slotIndex) {
        this.selectedSlot = slotIndex;
        if (typeof game !== 'undefined' && game.navigateTo) {
            game.navigateTo('create');
        }
    }
    
    /**
     * 更新选中鱼类信息
     */
    updateSelectedFishInfo() {
        const fish = this.getCurrentFish();
        const infoPanel = document.getElementById('selected-fish-info');
        
        if (!infoPanel) return;
        
        if (fish) {
            infoPanel.innerHTML = `
                <div class="fish-detail-card">
                    <div class="fish-header">
                        <div class="fish-avatar-large" style="background-color: ${fish.color}">
                            ${fish.getEmoji()}
                        </div>
                        <div class="fish-title">
                            <h3>${fish.getDisplayName()}</h3>
                            <p class="fish-personality">${fish.getPersonalityDescription()}</p>
                        </div>
                    </div>
                    <div class="fish-stats-detail">
                        <div class="stat-row">
                            <span class="stat-label">生命值</span>
                            <div class="stat-bar">
                                <div class="stat-fill health" style="width: ${fish.health}%"></div>
                                <span class="stat-value">${Math.round(fish.health)}%</span>
                            </div>
                        </div>
                        <div class="stat-row">
                            <span class="stat-label">心情</span>
                            <div class="stat-bar">
                                <div class="stat-fill mood" style="width: ${fish.mood}%"></div>
                                <span class="stat-value">${fish.getMoodDescription()}</span>
                            </div>
                        </div>
                        <div class="stat-row">
                            <span class="stat-label">经验</span>
                            <div class="stat-bar">
                                <div class="stat-fill exp" style="width: ${(fish.experience % 100)}%"></div>
                                <span class="stat-value">Lv.${fish.level} (${fish.experience % 100}/100)</span>
                            </div>
                        </div>
                        <div class="stat-row">
                            <span class="stat-label">年龄</span>
                            <span class="stat-value">${fish.getAgeInDays()}天</span>
                        </div>
                    </div>
                    <div class="fish-traits">
                        <h4>特质</h4>
                        <div class="traits-list">
                            ${fish.traits.map(trait => `<span class="trait-tag">${fish.getTraitDescription(trait)}</span>`).join('')}
                        </div>
                    </div>
                </div>
            `;
        } else {
            infoPanel.innerHTML = `
                <div class="empty-selection">
                    <i class="icon icon-fish icon-large"></i>
                    <p>选择一个鱼槽查看详情</p>
                </div>
            `;
        }
    }
    
    /**
     * 保存鱼类数据
     */
    saveFishData() {
        const fishData = this.fishSlots.map(fish => fish ? fish.toJSON() : null);
        gameStorage.saveAllFishData(fishData);
    }
    
    /**
     * 开始生命周期计时器
     */
    startLifecycleTimer() {
        // 每小时检查一次生命周期
        setInterval(() => {
            this.updateLifecycle();
        }, 60 * 60 * 1000); // 1小时
        
        // 立即执行一次
        this.updateLifecycle();
    }
    
    /**
     * 更新生命周期
     */
    updateLifecycle() {
        let hasChanges = false;
        
        this.fishSlots.forEach((fish, index) => {
            if (fish && fish.isAlive) {
                const updated = fish.updateLifecycle();
                if (updated) {
                    hasChanges = true;
                    
                    // 检查是否死亡
                    if (!fish.isAlive) {
                        this.handleFishDeath(index);
                    }
                }
            }
        });
        
        if (hasChanges) {
            this.saveFishData();
            this.renderTankGrid();
        }
    }
    
    /**
     * 处理鱼类死亡
     */
    handleFishDeath(slotIndex) {
        const fish = this.fishSlots[slotIndex];
        if (!fish) return;
        
        showNotification(`${fish.getDisplayName()} 已经离开了这个世界...`, 'info', 5000);
        
        // 延迟移除，给用户时间看到通知
        setTimeout(() => {
            this.removeFish(slotIndex);
        }, 3000);
    }
}

class Fish {
    constructor(data = {}) {
        this.id = data.id || generateId();
        this.name = data.name || '';
        this.description = data.description || '';
        this.personality = data.personality || 'friendly';
        this.level = data.level || 1;
        this.experience = data.experience || 0;
        this.mood = data.mood || 50; // 0-100的数值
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
        
        // 365天生命周期系统
        this.birthDate = data.birthDate || new Date().toISOString();
        this.health = data.health !== undefined ? data.health : 100; // 初始生命值100%
        this.maxLifeDays = data.maxLifeDays || 365; // 最大生命天数
        this.isAlive = data.isAlive !== undefined ? data.isAlive : true;
        this.lastHealthUpdate = data.lastHealthUpdate || new Date().toISOString();
        this.deathDate = data.deathDate || null;
        
        // 成长加速系统
        this.growthBoost = data.growthBoost || 0; // 0-30的百分比加速
        this.slotPosition = data.slotPosition || 0;
        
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
        if (this.mood >= 80) return '非常开心';
        if (this.mood >= 60) return '开心';
        if (this.mood >= 40) return '平静';
        if (this.mood >= 20) return '有点沮丧';
        return '很沮丧';
    }
    
    /**
     * 获取鱼的年龄（天数）
     */
    getAgeInDays() {
        const now = new Date();
        const birth = new Date(this.birthDate);
        const diffTime = Math.abs(now - birth);
        return Math.floor(diffTime / (1000 * 60 * 60 * 24));
    }
    
    /**
     * 获取剩余生命天数
     */
    getRemainingLifeDays() {
        return Math.max(0, this.maxLifeDays - this.getAgeInDays());
    }
    
    /**
     * 获取生命进度百分比
     */
    getLifeProgressPercent() {
        return Math.min(100, (this.getAgeInDays() / this.maxLifeDays) * 100);
    }
    
    /**
     * 更新生命周期 - 每日递减0.3%生命值
     */
    updateLifecycle() {
        if (!this.isAlive) return false;
        
        const now = new Date();
        const lastUpdate = new Date(this.lastHealthUpdate);
        const daysSinceUpdate = Math.floor((now - lastUpdate) / (1000 * 60 * 60 * 24));
        
        if (daysSinceUpdate >= 1) {
            // 每天递减0.3%生命值
            const dailyDecay = 0.3;
            const totalDecay = dailyDecay * daysSinceUpdate;
            
            this.health = Math.max(0, this.health - totalDecay);
            this.lastHealthUpdate = now.toISOString();
            
            // 检查是否死亡
            if (this.health <= 0 || this.getAgeInDays() >= this.maxLifeDays) {
                this.isAlive = false;
                this.deathDate = now.toISOString();
                this.health = 0;
            }
            
            // 根据年龄调整心情
            this.adjustMoodByAge();
            
            return true;
        }
        
        return false;
    }
    
    /**
     * 根据年龄调整心情
     */
    adjustMoodByAge() {
        const age = this.getAgeInDays();
        const lifeProgress = this.getLifeProgressPercent();
        
        // 年龄越大，心情可能越低
        if (lifeProgress > 80) {
            this.mood = Math.max(10, this.mood - 1);
        } else if (lifeProgress > 60) {
            this.mood = Math.max(20, this.mood - 0.5);
        }
        
        // 确保心情在合理范围内
        this.mood = Math.max(0, Math.min(100, this.mood));
    }
    
    /**
     * 喂食方法
     */
    feed() {
        if (!this.isAlive) {
            return { success: false, message: '无法喂食已故的鱼' };
        }
        
        const now = new Date();
        const lastFeed = new Date(this.lastInteraction);
        const hoursSinceLastFeed = (now - lastFeed) / (1000 * 60 * 60);
        
        if (hoursSinceLastFeed < 1) {
            return { success: false, message: '刚刚喂过，请稍后再试' };
        }
        
        // 恢复生命值和心情
        this.health = Math.min(100, this.health + 2);
        this.mood = Math.min(100, this.mood + 10);
        this.hunger = Math.max(0, this.hunger - 20);
        this.lastInteraction = now.toISOString();
        
        // 获得经验
        const expGained = randomInt(2, 5);
        this.addExperience(expGained);
        
        return {
            success: true,
            message: '吃得很开心！',
            points: 3,
            expGained: expGained
        };
    }
    
    /**
     * 玩耍方法
     */
    play() {
        if (!this.isAlive) {
            return { success: false, message: '无法与已故的鱼玩耍' };
        }
        
        const now = new Date();
        const lastPlay = new Date(this.lastInteraction);
        const hoursSinceLastPlay = (now - lastPlay) / (1000 * 60 * 60);
        
        if (hoursSinceLastPlay < 0.5) {
            return { success: false, message: '刚刚玩过，让它休息一下' };
        }
        
        // 提升心情和经验
        this.mood = Math.min(100, this.mood + 15);
        this.energy = Math.max(0, this.energy - 10);
        this.lastInteraction = now.toISOString();
        
        // 获得经验
        const expGained = randomInt(3, 7);
        this.addExperience(expGained);
        
        return {
            success: true,
            message: '玩得很开心！',
            points: 2,
            expGained: expGained
        };
    }
    
    /**
     * 互动方法（通用）
     */
    interact(type = 'general') {
        if (!this.isAlive) return false;
        
        this.lastInteraction = new Date().toISOString();
        
        // 根据互动类型调整属性
        switch (type) {
            case 'chat':
                this.mood = Math.min(100, this.mood + 5);
                break;
            case 'pet':
                this.mood = Math.min(100, this.mood + 8);
                break;
            default:
                this.mood = Math.min(100, this.mood + 3);
        }
        
        return true;
    }
    
    /**
     * 应用成长加速
     */
    applyGrowthBoost(boostPercent) {
        this.growthBoost = Math.min(30, Math.max(0, boostPercent));
    }
    
    /**
     * 获取加速后的经验值
     */
    getBoostMultiplier() {
        return 1 + (this.growthBoost / 100);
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
     * 更新经验值（支持成长加速）
     */
    addExperience(exp) {
        const boostedExp = exp * this.getBoostMultiplier();
        this.experience += boostedExp;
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
            visualFeatures: this.visualFeatures,
            // 生命周期相关属性
            birthDate: this.birthDate,
            health: this.health,
            maxLifeDays: this.maxLifeDays,
            isAlive: this.isAlive,
            lastHealthUpdate: this.lastHealthUpdate,
            deathDate: this.deathDate,
            growthBoost: this.growthBoost,
            slotPosition: this.slotPosition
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