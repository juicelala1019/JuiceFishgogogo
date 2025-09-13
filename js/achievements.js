// 成就系统模块

class AchievementSystem {
    constructor() {
        this.achievements = {
            firstFish: {
                id: 'firstFish',
                name: '初次相遇',
                description: '创建你的第一条鱼',
                icon: '🏆',
                category: 'basic',
                points: 10,
                rarity: 'common',
                condition: (data) => data.fish !== null
            },
            chatty: {
                id: 'chatty',
                name: '健谈者',
                description: '进行10次对话',
                icon: '💬',
                category: 'social',
                points: 15,
                rarity: 'common',
                condition: (data) => data.user.chatCount >= 10
            },
            persistent: {
                id: 'persistent',
                name: '坚持者',
                description: '连续3天达到40积分',
                icon: '⭐',
                category: 'dedication',
                points: 25,
                rarity: 'uncommon',
                condition: (data) => data.user.streakDays >= 3 && this.checkStreakPoints(data, 3, 40)
            },
            explorer: {
                id: 'explorer',
                name: '探索者',
                description: '解锁5个不同的特质',
                icon: '🔍',
                category: 'discovery',
                points: 20,
                rarity: 'uncommon',
                condition: (data) => data.fish && data.fish.traits && data.fish.traits.length >= 5
            },
            master: {
                id: 'master',
                name: '养鱼大师',
                description: '鱼达到10级',
                icon: '👑',
                category: 'mastery',
                points: 50,
                rarity: 'rare',
                condition: (data) => data.fish && data.fish.level >= 10
            },
            socialButterfly: {
                id: 'socialButterfly',
                name: '社交达人',
                description: '进行50次对话',
                icon: '🦋',
                category: 'social',
                points: 30,
                rarity: 'uncommon',
                condition: (data) => data.user.chatCount >= 50
            },
            weekWarrior: {
                id: 'weekWarrior',
                name: '一周勇士',
                description: '连续7天登录',
                icon: '🗡️',
                category: 'dedication',
                points: 40,
                rarity: 'rare',
                condition: (data) => data.user.streakDays >= 7
            },
            pointCollector: {
                id: 'pointCollector',
                name: '积分收集者',
                description: '累计获得500积分',
                icon: '💰',
                category: 'achievement',
                points: 35,
                rarity: 'uncommon',
                condition: (data) => data.user.totalPoints >= 500
            },
            perfectDay: {
                id: 'perfectDay',
                name: '完美一天',
                description: '单日获得50积分',
                icon: '🌟',
                category: 'achievement',
                points: 30,
                rarity: 'uncommon',
                condition: (data) => data.user.dailyPoints >= 50
            },
            fishWhisperer: {
                id: 'fishWhisperer',
                name: '鱼语者',
                description: '进行100次对话',
                icon: '🗣️',
                category: 'social',
                points: 60,
                rarity: 'rare',
                condition: (data) => data.user.chatCount >= 100
            },
            traitCollector: {
                id: 'traitCollector',
                name: '特质收集家',
                description: '收集10个不同特质',
                icon: '📚',
                category: 'discovery',
                points: 45,
                rarity: 'rare',
                condition: (data) => data.fish && data.fish.traits && data.fish.traits.length >= 10
            },
            legendary: {
                id: 'legendary',
                name: '传说',
                description: '获得传说特质',
                icon: '🌈',
                category: 'legendary',
                points: 100,
                rarity: 'legendary',
                condition: (data) => data.fish && data.fish.traits && data.fish.traits.includes('legendary')
            },
            monthlyMaster: {
                id: 'monthlyMaster',
                name: '月度大师',
                description: '连续30天登录',
                icon: '📅',
                category: 'dedication',
                points: 100,
                rarity: 'epic',
                condition: (data) => data.user.streakDays >= 30
            },
            pointMaster: {
                id: 'pointMaster',
                name: '积分大师',
                description: '累计获得2000积分',
                icon: '💎',
                category: 'achievement',
                points: 80,
                rarity: 'epic',
                condition: (data) => data.user.totalPoints >= 2000
            },
            secretKeeper: {
                id: 'secretKeeper',
                name: '秘密守护者',
                description: '解锁隐藏能力',
                icon: '🔮',
                category: 'secret',
                points: 75,
                rarity: 'epic',
                condition: (data) => data.fish && data.fish.specialAbilities && data.fish.specialAbilities.length > 0
            }
        };
        
        this.categories = {
            basic: { name: '基础', color: '#28a745' },
            social: { name: '社交', color: '#17a2b8' },
            dedication: { name: '坚持', color: '#ffc107' },
            discovery: { name: '探索', color: '#6f42c1' },
            mastery: { name: '精通', color: '#fd7e14' },
            achievement: { name: '成就', color: '#20c997' },
            legendary: { name: '传说', color: '#e83e8c' },
            secret: { name: '秘密', color: '#6c757d' }
        };
        
        this.rarities = {
            common: { name: '普通', color: '#6c757d', glow: false },
            uncommon: { name: '不凡', color: '#28a745', glow: false },
            rare: { name: '稀有', color: '#007bff', glow: true },
            epic: { name: '史诗', color: '#6f42c1', glow: true },
            legendary: { name: '传说', color: '#fd7e14', glow: true }
        };
        
        this.init();
    }
    
    /**
     * 初始化
     */
    init() {
        this.renderAchievements();
        this.checkAllAchievements();
        this.startPeriodicCheck();
    }
    
    /**
     * 渲染成就列表
     */
    renderAchievements() {
        const container = document.querySelector('.achievements-grid');
        if (!container) return;
        
        const unlockedAchievements = gameStorage.getAchievements();
        
        // 按类别分组
        const groupedAchievements = this.groupAchievementsByCategory();
        
        let html = '';
        
        Object.entries(groupedAchievements).forEach(([category, achievements]) => {
            const categoryInfo = this.categories[category];
            
            html += `<div class="achievement-category">`;
            html += `<h4 class="category-title" style="color: ${categoryInfo.color}">${categoryInfo.name}</h4>`;
            
            achievements.forEach(achievement => {
                const isUnlocked = unlockedAchievements[achievement.id];
                const rarity = this.rarities[achievement.rarity];
                
                html += `
                    <div class="achievement-item ${isUnlocked ? 'unlocked' : 'locked'}" 
                         data-achievement="${achievement.id}"
                         data-rarity="${achievement.rarity}">
                        <div class="achievement-icon ${rarity.glow && isUnlocked ? 'glow' : ''}">
                            ${achievement.icon}
                        </div>
                        <div class="achievement-info">
                            <h4>${achievement.name}</h4>
                            <p>${achievement.description}</p>
                            <div class="achievement-meta">
                                <span class="achievement-points">+${achievement.points} 积分</span>
                                <span class="achievement-rarity" style="color: ${rarity.color}">
                                    ${rarity.name}
                                </span>
                            </div>
                            ${isUnlocked ? '<div class="achievement-unlocked">✓ 已解锁</div>' : ''}
                        </div>
                        ${this.renderProgressBar(achievement)}
                    </div>
                `;
            });
            
            html += `</div>`;
        });
        
        container.innerHTML = html;
        
        // 添加点击事件
        this.bindAchievementEvents();
    }
    
    /**
     * 按类别分组成就
     */
    groupAchievementsByCategory() {
        const grouped = {};
        
        Object.values(this.achievements).forEach(achievement => {
            if (!grouped[achievement.category]) {
                grouped[achievement.category] = [];
            }
            grouped[achievement.category].push(achievement);
        });
        
        // 按稀有度排序
        Object.keys(grouped).forEach(category => {
            grouped[category].sort((a, b) => {
                const rarityOrder = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
                return rarityOrder.indexOf(a.rarity) - rarityOrder.indexOf(b.rarity);
            });
        });
        
        return grouped;
    }
    
    /**
     * 渲染进度条
     */
    renderProgressBar(achievement) {
        const data = gameStorage.getData();
        const progress = this.getAchievementProgress(achievement, data);
        
        if (progress.current >= progress.target) {
            return '';
        }
        
        const percentage = Math.min((progress.current / progress.target) * 100, 100);
        
        return `
            <div class="achievement-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${percentage}%"></div>
                </div>
                <div class="progress-text">${progress.current}/${progress.target}</div>
            </div>
        `;
    }
    
    /**
     * 获取成就进度
     */
    getAchievementProgress(achievement, data) {
        switch (achievement.id) {
            case 'chatty':
                return { current: data.user.chatCount, target: 10 };
            case 'socialButterfly':
                return { current: data.user.chatCount, target: 50 };
            case 'fishWhisperer':
                return { current: data.user.chatCount, target: 100 };
            case 'persistent':
                return { current: data.user.streakDays, target: 3 };
            case 'weekWarrior':
                return { current: data.user.streakDays, target: 7 };
            case 'monthlyMaster':
                return { current: data.user.streakDays, target: 30 };
            case 'pointCollector':
                return { current: data.user.totalPoints, target: 500 };
            case 'pointMaster':
                return { current: data.user.totalPoints, target: 2000 };
            case 'perfectDay':
                return { current: data.user.dailyPoints, target: 50 };
            case 'explorer':
                return { current: data.fish?.traits?.length || 0, target: 5 };
            case 'traitCollector':
                return { current: data.fish?.traits?.length || 0, target: 10 };
            case 'master':
                return { current: data.fish?.level || 0, target: 10 };
            default:
                return { current: 0, target: 1 };
        }
    }
    
    /**
     * 绑定成就事件
     */
    bindAchievementEvents() {
        const achievementItems = document.querySelectorAll('.achievement-item');
        
        achievementItems.forEach(item => {
            item.addEventListener('click', () => {
                const achievementId = item.dataset.achievement;
                this.showAchievementDetail(achievementId);
            });
        });
    }
    
    /**
     * 显示成就详情
     */
    showAchievementDetail(achievementId) {
        const achievement = this.achievements[achievementId];
        if (!achievement) return;
        
        const isUnlocked = gameStorage.getAchievements()[achievementId];
        const data = gameStorage.getData();
        const progress = this.getAchievementProgress(achievement, data);
        const rarity = this.rarities[achievement.rarity];
        const category = this.categories[achievement.category];
        
        const modal = document.getElementById('modal-overlay');
        const title = document.getElementById('modal-title');
        const message = document.getElementById('modal-message');
        const confirmBtn = document.getElementById('modal-confirm');
        const cancelBtn = document.getElementById('modal-cancel');
        
        if (!modal || !title || !message) return;
        
        title.textContent = achievement.name;
        
        message.innerHTML = `
            <div class="achievement-detail">
                <div class="achievement-header">
                    <span class="achievement-icon-large">${achievement.icon}</span>
                    <div class="achievement-meta-detail">
                        <span class="achievement-category" style="color: ${category.color}">
                            ${category.name}
                        </span>
                        <span class="achievement-rarity-detail" style="color: ${rarity.color}">
                            ${rarity.name}
                        </span>
                    </div>
                </div>
                <p class="achievement-description-detail">${achievement.description}</p>
                <div class="achievement-reward">
                    <strong>奖励：</strong> ${achievement.points} 积分
                </div>
                ${!isUnlocked ? `
                    <div class="achievement-progress-detail">
                        <strong>进度：</strong> ${progress.current}/${progress.target}
                        <div class="progress-bar-detail">
                            <div class="progress-fill-detail" style="width: ${Math.min((progress.current / progress.target) * 100, 100)}%"></div>
                        </div>
                    </div>
                ` : '<div class="achievement-completed">✓ 已完成</div>'}
            </div>
        `;
        
        confirmBtn.textContent = '确定';
        cancelBtn.style.display = 'none';
        
        confirmBtn.onclick = () => {
            modal.classList.add('hidden');
        };
        
        modal.classList.remove('hidden');
    }
    
    /**
     * 检查所有成就
     */
    checkAllAchievements() {
        const data = gameStorage.getData();
        const unlockedAchievements = gameStorage.getAchievements();
        
        Object.values(this.achievements).forEach(achievement => {
            if (!unlockedAchievements[achievement.id] && achievement.condition(data)) {
                this.unlockAchievement(achievement.id);
            }
        });
    }
    
    /**
     * 解锁成就
     */
    unlockAchievement(achievementId) {
        const achievement = this.achievements[achievementId];
        if (!achievement) return false;
        
        const unlocked = gameStorage.unlockAchievement(achievementId);
        if (unlocked) {
            // 添加积分奖励
            gameStorage.addPoints(achievement.points, `成就奖励：${achievement.name}`);
            
            // 显示解锁通知
            this.showUnlockNotification(achievement);
            
            // 更新显示
            this.renderAchievements();
            
            // 触发解锁动画
            this.playUnlockAnimation(achievementId);
            
            return true;
        }
        
        return false;
    }
    
    /**
     * 显示解锁通知
     */
    showUnlockNotification(achievement) {
        const rarity = this.rarities[achievement.rarity];
        
        // 创建特殊的成就通知
        const notification = document.createElement('div');
        notification.className = `achievement-notification ${achievement.rarity}`;
        notification.innerHTML = `
            <div class="achievement-notification-content">
                <div class="achievement-notification-icon">${achievement.icon}</div>
                <div class="achievement-notification-text">
                    <div class="achievement-notification-title">成就解锁！</div>
                    <div class="achievement-notification-name">${achievement.name}</div>
                    <div class="achievement-notification-points">+${achievement.points} 积分</div>
                </div>
            </div>
        `;
        
        // 添加样式
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, ${rarity.color}20, ${rarity.color}40);
            border: 2px solid ${rarity.color};
            border-radius: 15px;
            padding: 20px;
            color: white;
            font-weight: bold;
            z-index: 10001;
            animation: achievementPop 3s ease;
            max-width: 300px;
            text-align: center;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            ${rarity.glow ? `box-shadow: 0 0 20px ${rarity.color}50;` : ''}
        `;
        
        document.body.appendChild(notification);
        
        // 自动移除
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'achievementFadeOut 0.5s ease';
                setTimeout(() => {
                    notification.parentNode.removeChild(notification);
                }, 500);
            }
        }, 3000);
    }
    
    /**
     * 播放解锁动画
     */
    playUnlockAnimation(achievementId) {
        const achievementElement = document.querySelector(`[data-achievement="${achievementId}"]`);
        if (achievementElement) {
            achievementElement.classList.add('achievement-unlock-animation');
            setTimeout(() => {
                achievementElement.classList.remove('achievement-unlock-animation');
            }, 1000);
        }
    }
    
    /**
     * 检查连续积分条件
     */
    checkStreakPoints(data, days, minPoints) {
        // 简化实现：检查总积分是否达到要求
        const requiredTotal = days * minPoints;
        return data.user.totalPoints >= requiredTotal;
    }
    
    /**
     * 开始定期检查
     */
    startPeriodicCheck() {
        // 每30秒检查一次成就
        setInterval(() => {
            this.checkAllAchievements();
        }, 30000);
    }
    
    /**
     * 获取成就统计
     */
    getAchievementStats() {
        const unlockedAchievements = gameStorage.getAchievements();
        const totalAchievements = Object.keys(this.achievements).length;
        const unlockedCount = Object.values(unlockedAchievements).filter(Boolean).length;
        
        const totalPoints = Object.values(this.achievements)
            .filter(achievement => unlockedAchievements[achievement.id])
            .reduce((sum, achievement) => sum + achievement.points, 0);
        
        const rarityStats = {};
        Object.values(this.achievements).forEach(achievement => {
            if (!rarityStats[achievement.rarity]) {
                rarityStats[achievement.rarity] = { total: 0, unlocked: 0 };
            }
            rarityStats[achievement.rarity].total++;
            if (unlockedAchievements[achievement.id]) {
                rarityStats[achievement.rarity].unlocked++;
            }
        });
        
        return {
            total: totalAchievements,
            unlocked: unlockedCount,
            percentage: Math.round((unlockedCount / totalAchievements) * 100),
            points: totalPoints,
            rarityStats: rarityStats
        };
    }
    
    /**
     * 添加成就动画样式
     */
    addAchievementStyles() {
        if (document.getElementById('achievement-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'achievement-styles';
        style.textContent = `
            @keyframes achievementPop {
                0% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
                20% { transform: translate(-50%, -50%) scale(1.1); opacity: 1; }
                100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
            }
            
            @keyframes achievementFadeOut {
                from { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                to { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
            }
            
            @keyframes achievementUnlock {
                0% { transform: scale(1); }
                50% { transform: scale(1.05); }
                100% { transform: scale(1); }
            }
            
            .achievement-unlock-animation {
                animation: achievementUnlock 1s ease;
            }
            
            .achievement-item.unlocked {
                background: linear-gradient(135deg, #ffeaa7, #fab1a0);
            }
            
            .achievement-icon.glow {
                text-shadow: 0 0 10px currentColor;
                animation: glow 2s ease-in-out infinite alternate;
            }
            
            @keyframes glow {
                from { text-shadow: 0 0 5px currentColor; }
                to { text-shadow: 0 0 15px currentColor; }
            }
        `;
        document.head.appendChild(style);
    }
}

// 创建全局成就系统实例
const achievementSystem = new AchievementSystem();

// 挂载到全局对象
window.achievementSystem = achievementSystem;

// 添加样式
achievementSystem.addAchievementStyles();