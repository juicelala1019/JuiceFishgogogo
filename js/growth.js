// 成长系统模块

class GrowthSystem {
    constructor() {
        this.pointsConfig = {
            daily: {
                base: 30,        // 每日基础积分
                chat: 5,         // 每次对话积分
                interaction: 2,  // 每次互动积分
                feed: 3,         // 每次喂食积分
                create: 10,      // 创建鱼积分
                max: 50          // 每日最大积分
            },
            bonus: {
                streak3: 20,     // 连续3天奖励
                streak7: 50,     // 连续7天奖励
                level5: 30,      // 鱼达到5级奖励
                level10: 100,    // 鱼达到10级奖励
                achievement: 15  // 解锁成就奖励
            }
        };
        
        this.rewardTiers = {
            tier1: { min: 40, max: 45, rewards: ['decoration', 'speedBoost'] },
            tier2: { min: 45, max: 50, rewards: ['rareMutation', 'socialSkill'] },
            hidden: { conditions: ['perfectWeek', 'masterChatter'], rewards: ['legendaryTrait', 'secretAbility'] }
        };
        
        this.init();
    }
    
    /**
     * 初始化
     */
    init() {
        this.updateGrowthDisplay();
        this.checkDailyRewards();
        this.startDailyTimer();
    }
    
    /**
     * 更新成长显示
     */
    updateGrowthDisplay() {
        const userData = gameStorage.getUserData();
        const fish = fishManager.getCurrentFish();
        
        // 更新统计数据
        this.updateStatistics(userData);
        
        // 更新成长时间线
        this.updateTimeline();
        
        // 更新进度条
        this.updateProgressBars(userData, fish);
    }
    
    /**
     * 更新统计数据
     */
    updateStatistics(userData) {
        const elements = {
            'total-points': formatPoints(userData.totalPoints),
            'chat-count': userData.chatCount,
            'streak-days': userData.streakDays
        };
        
        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    }
    
    /**
     * 更新时间线
     */
    updateTimeline() {
        const timelineContainer = document.getElementById('timeline-container');
        if (!timelineContainer) return;
        
        const timeline = gameStorage.getGrowthTimeline(10);
        
        if (timeline.length === 0) {
            timelineContainer.innerHTML = '<p class="no-data">暂无成长记录</p>';
            return;
        }
        
        const timelineHTML = timeline.map(event => {
            const date = new Date(event.timestamp);
            const timeStr = formatDate(date, 'MM-DD HH:mm');
            
            return `
                <div class="timeline-item">
                    <div class="timeline-time">${timeStr}</div>
                    <div class="timeline-content">
                        ${this.formatTimelineEvent(event)}
                    </div>
                </div>
            `;
        }).join('');
        
        timelineContainer.innerHTML = timelineHTML;
    }
    
    /**
     * 格式化时间线事件
     */
    formatTimelineEvent(event) {
        switch (event.type) {
            case 'points':
                return `<span class="event-points">+${event.points} 积分</span> ${event.reason || ''}`;
            case 'levelUp':
                return `<span class="event-level">🎉 升级到 ${event.newLevel} 级</span>`;
            case 'achievement':
                return `<span class="event-achievement">🏆 解锁成就：${this.getAchievementName(event.achievement)}</span>`;
            case 'fishCreated':
                return `<span class="event-fish">🐠 创建了鱼：${event.fishName}</span>`;
            case 'reward':
                return `<span class="event-reward">🎁 获得奖励：${event.rewardName}</span>`;
            default:
                return `<span class="event-default">${event.type}</span>`;
        }
    }
    
    /**
     * 获取成就名称
     */
    getAchievementName(achievementKey) {
        const names = {
            firstFish: '初次相遇',
            chatty: '健谈者',
            persistent: '坚持者',
            explorer: '探索者',
            master: '大师'
        };
        return names[achievementKey] || achievementKey;
    }
    
    /**
     * 更新进度条
     */
    updateProgressBars(userData, fish) {
        // 每日积分进度
        this.updateProgressBar('daily-progress-bar', userData.dailyPoints, this.pointsConfig.daily.max);
        
        // 鱼的经验进度
        if (fish) {
            const expForNextLevel = (fish.level) * 100;
            const currentLevelExp = fish.experience - (fish.level - 1) * 100;
            this.updateProgressBar('fish-exp-bar', currentLevelExp, 100);
        }
        
        // 连续天数进度
        this.updateProgressBar('streak-progress-bar', userData.streakDays, 7);
    }
    
    /**
     * 更新单个进度条
     */
    updateProgressBar(barId, current, max) {
        const progressBar = document.getElementById(barId);
        if (!progressBar) return;
        
        const percentage = Math.min((current / max) * 100, 100);
        progressBar.style.width = percentage + '%';
        progressBar.setAttribute('data-progress', `${current}/${max}`);
    }
    
    /**
     * 检查每日奖励
     */
    checkDailyRewards() {
        const userData = gameStorage.getUserData();
        
        // 检查连续天数奖励
        this.checkStreakRewards(userData.streakDays);
        
        // 检查每日积分奖励
        this.checkDailyPointsRewards(userData.dailyPoints);
        
        // 检查隐藏奖励
        this.checkHiddenRewards(userData);
    }
    
    /**
     * 检查连续天数奖励
     */
    checkStreakRewards(streakDays) {
        if (streakDays === 3) {
            this.grantReward('streak3', '连续3天登录奖励', this.pointsConfig.bonus.streak3);
            gameStorage.unlockAchievement('persistent');
        } else if (streakDays === 7) {
            this.grantReward('streak7', '连续7天登录奖励', this.pointsConfig.bonus.streak7);
        }
    }
    
    /**
     * 检查每日积分奖励
     */
    checkDailyPointsRewards(dailyPoints) {
        const tier1 = this.rewardTiers.tier1;
        const tier2 = this.rewardTiers.tier2;
        
        if (dailyPoints >= tier1.min && dailyPoints < tier1.max) {
            this.grantTierReward('tier1', tier1.rewards);
        } else if (dailyPoints >= tier2.min) {
            this.grantTierReward('tier2', tier2.rewards);
        }
    }
    
    /**
     * 检查隐藏奖励
     */
    checkHiddenRewards(userData) {
        // 完美一周（连续7天达到45分以上）
        if (this.checkPerfectWeek(userData)) {
            this.grantHiddenReward('perfectWeek', '完美一周');
        }
        
        // 聊天大师（100次对话）
        if (userData.chatCount >= 100) {
            this.grantHiddenReward('masterChatter', '聊天大师');
        }
    }
    
    /**
     * 检查完美一周
     */
    checkPerfectWeek(userData) {
        // 简化实现：检查连续天数和总积分
        return userData.streakDays >= 7 && userData.totalPoints >= 315; // 7天 * 45分
    }
    
    /**
     * 授予奖励
     */
    grantReward(rewardId, rewardName, points = 0) {
        if (points > 0) {
            gameStorage.addPoints(points, rewardName);
        }
        
        gameStorage.addGrowthEvent({
            type: 'reward',
            rewardId: rewardId,
            rewardName: rewardName,
            points: points,
            timestamp: new Date().toISOString()
        });
        
        showNotification(`🎁 获得奖励：${rewardName}${points > 0 ? ` (+${points}积分)` : ''}`, 'success', 4000);
    }
    
    /**
     * 授予等级奖励
     */
    grantTierReward(tier, possibleRewards) {
        const rewardKey = `dailyTier_${tier}_${getTodayString()}`;
        
        // 检查今天是否已经获得过这个等级的奖励
        const existingReward = gameStorage.getData().rewards?.[rewardKey];
        if (existingReward) return;
        
        const reward = randomChoice(possibleRewards);
        const rewardName = this.getRewardName(reward);
        
        // 记录奖励
        const data = gameStorage.getData();
        if (!data.rewards) data.rewards = {};
        data.rewards[rewardKey] = {
            reward: reward,
            timestamp: new Date().toISOString()
        };
        gameStorage.saveData(data);
        
        // 应用奖励效果
        this.applyRewardEffect(reward);
        
        this.grantReward(`tier_${tier}`, rewardName);
    }
    
    /**
     * 授予隐藏奖励
     */
    grantHiddenReward(conditionId, rewardName) {
        const rewardKey = `hidden_${conditionId}`;
        
        // 检查是否已经获得过
        const data = gameStorage.getData();
        if (data.hiddenRewards?.[rewardKey]) return;
        
        // 记录隐藏奖励
        if (!data.hiddenRewards) data.hiddenRewards = {};
        data.hiddenRewards[rewardKey] = {
            timestamp: new Date().toISOString()
        };
        gameStorage.saveData(data);
        
        // 应用特殊效果
        this.applyHiddenRewardEffect(conditionId);
        
        this.grantReward(`hidden_${conditionId}`, `隐藏奖励：${rewardName}`);
    }
    
    /**
     * 获取奖励名称
     */
    getRewardName(rewardType) {
        const names = {
            decoration: '特殊装饰',
            speedBoost: '成长加速',
            rareMutation: '稀有基因突变',
            socialSkill: '社交技能提升'
        };
        return names[rewardType] || rewardType;
    }
    
    /**
     * 应用奖励效果
     */
    applyRewardEffect(rewardType) {
        const fish = fishManager.getCurrentFish();
        if (!fish) return;
        
        switch (rewardType) {
            case 'decoration':
                // 添加装饰特质
                if (!fish.traits.includes('decorated')) {
                    fish.traits.push('decorated');
                }
                break;
            case 'speedBoost':
                // 增加经验
                fish.addExperience(20);
                break;
            case 'rareMutation':
                // 添加稀有特质
                fish.addRandomTrait();
                break;
            case 'socialSkill':
                // 提升社交能力
                if (!fish.specialAbilities.includes('socialMaster')) {
                    fish.specialAbilities.push('socialMaster');
                }
                break;
        }
        
        gameStorage.saveFishData(fish.toJSON());
    }
    
    /**
     * 应用隐藏奖励效果
     */
    applyHiddenRewardEffect(conditionId) {
        const fish = fishManager.getCurrentFish();
        if (!fish) return;
        
        switch (conditionId) {
            case 'perfectWeek':
                // 传说特质
                if (!fish.traits.includes('legendary')) {
                    fish.traits.push('legendary');
                }
                break;
            case 'masterChatter':
                // 秘密能力
                if (!fish.specialAbilities.includes('telepathy')) {
                    fish.specialAbilities.push('telepathy');
                }
                break;
        }
        
        gameStorage.saveFishData(fish.toJSON());
    }
    
    /**
     * 开始每日计时器
     */
    startDailyTimer() {
        // 每小时检查一次
        setInterval(() => {
            this.checkDailyRewards();
            this.updateGrowthDisplay();
        }, 60 * 60 * 1000);
        
        // 每分钟更新显示
        setInterval(() => {
            this.updateGrowthDisplay();
        }, 60 * 1000);
    }
    
    /**
     * 获取成长建议
     */
    getGrowthSuggestions() {
        const userData = gameStorage.getUserData();
        const fish = fishManager.getCurrentFish();
        const suggestions = [];
        
        // 基于每日积分给出建议
        if (userData.dailyPoints < 20) {
            suggestions.push('多和你的鱼聊天可以获得更多积分！');
        }
        
        if (userData.dailyPoints < 40) {
            suggestions.push('尝试不同的互动方式来达到40积分获得特殊奖励！');
        }
        
        // 基于鱼的状态给出建议
        if (fish) {
            if (fish.hunger > 70) {
                suggestions.push('你的鱼看起来饿了，试试喂食吧！');
            }
            
            if (fish.energy < 30) {
                suggestions.push('你的鱼需要休息，让它安静一会儿。');
            }
            
            if (fish.level < 5) {
                suggestions.push('继续对话和互动来帮助你的鱼升级！');
            }
        }
        
        // 基于连续天数给出建议
        if (userData.streakDays < 3) {
            suggestions.push('坚持每天登录3天可以解锁特殊成就！');
        }
        
        return suggestions;
    }
    
    /**
     * 显示成长建议
     */
    showGrowthSuggestions() {
        const suggestions = this.getGrowthSuggestions();
        if (suggestions.length > 0) {
            const suggestion = randomChoice(suggestions);
            showNotification(suggestion, 'info', 5000);
        }
    }
    
    /**
     * 导出成长数据
     */
    exportGrowthData() {
        const userData = gameStorage.getUserData();
        const timeline = gameStorage.getGrowthTimeline();
        const fish = fishManager.getCurrentFish();
        
        return {
            user: userData,
            timeline: timeline,
            fish: fish ? fish.toJSON() : null,
            exportDate: new Date().toISOString()
        };
    }
    
    /**
     * 重置每日进度
     */
    resetDailyProgress() {
        const data = gameStorage.getData();
        data.user.dailyPoints = 0;
        data.user.lastLoginDate = getTodayString();
        gameStorage.saveData(data);
        
        this.updateGrowthDisplay();
        showNotification('每日进度已重置', 'info');
    }
}

// 创建全局成长系统实例
const growthSystem = new GrowthSystem();

// 挂载到全局对象
window.growthSystem = growthSystem;

// 定期显示成长建议
setInterval(() => {
    if (Math.random() > 0.8) { // 20%的概率
        growthSystem.showGrowthSuggestions();
    }
}, 5 * 60 * 1000); // 每5分钟检查一次