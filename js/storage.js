// 数据存储管理模块

class GameStorage {
    constructor() {
        this.storageKey = 'fishGame';
        this.defaultData = {
            user: {
                totalPoints: 30,
                dailyPoints: 0,
                lastLoginDate: getTodayString(),
                streakDays: 0,
                chatCount: 0,
                createdAt: new Date().toISOString()
            },
            fish: null,
            chatHistory: [],
            achievements: {
                firstFish: false,
                chatty: false,
                persistent: false,
                explorer: false,
                master: false
            },
            growthTimeline: [],
            settings: {
                soundEnabled: true,
                animationsEnabled: true,
                theme: 'auto'
            },
            statistics: {
                totalPlayTime: 0,
                sessionsCount: 0,
                averageSessionTime: 0,
                lastSessionStart: null
            }
        };
        
        this.init();
    }
    
    /**
     * 初始化存储
     */
    init() {
        try {
            // 检查localStorage是否可用
            if (!this.isStorageAvailable()) {
                console.warn('localStorage不可用，使用内存存储');
                this.useMemoryStorage = true;
                this.memoryData = deepClone(this.defaultData);
                return;
            }
            
            // 检查是否有现有数据
            const existingData = this.getRawData();
            if (!existingData) {
                this.saveData(this.defaultData);
            } else {
                // 合并默认数据和现有数据，确保新字段存在
                const mergedData = this.mergeWithDefaults(existingData, this.defaultData);
                this.saveData(mergedData);
            }
            
            // 检查每日重置
            this.checkDailyReset();
            
        } catch (error) {
            console.error('存储初始化失败:', error);
            this.useMemoryStorage = true;
            this.memoryData = deepClone(this.defaultData);
        }
    }
    
    /**
     * 检查localStorage是否可用
     */
    isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }
    
    /**
     * 获取原始数据
     */
    getRawData() {
        if (this.useMemoryStorage) {
            return this.memoryData;
        }
        
        try {
            const data = localStorage.getItem(this.storageKey);
            
            if (data === null || data === undefined || data === 'undefined') {
                return null;
            }
            
            return JSON.parse(data);
        } catch (error) {
            console.error('读取数据失败:', error);
            // 清除损坏的数据
            localStorage.removeItem(this.storageKey);
            return null;
        }
    }
    
    /**
     * 保存数据
     */
    saveData(data) {
        if (this.useMemoryStorage) {
            this.memoryData = deepClone(data);
            return true;
        }
        
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('保存数据失败:', error);
            return false;
        }
    }
    
    /**
     * 合并默认数据和现有数据
     */
    mergeWithDefaults(existing, defaults) {
        const merged = deepClone(defaults);
        
        function merge(target, source) {
            for (const key in source) {
                if (source.hasOwnProperty(key)) {
                    if (target[key] && typeof target[key] === 'object' && !Array.isArray(target[key])) {
                        merge(target[key], source[key]);
                    } else if (source[key] !== undefined) {
                        target[key] = source[key];
                    }
                }
            }
        }
        
        merge(merged, existing);
        return merged;
    }
    
    /**
     * 检查每日重置
     */
    checkDailyReset() {
        const data = this.getData();
        const today = getTodayString();
        
        if (data.user.lastLoginDate !== today) {
            // 检查连续天数
            const lastDate = new Date(data.user.lastLoginDate);
            const todayDate = new Date(today);
            const daysDiff = daysDifference(todayDate, lastDate);
            
            if (daysDiff === 1) {
                // 连续登录
                data.user.streakDays += 1;
            } else if (daysDiff > 1) {
                // 中断连续登录
                data.user.streakDays = 1;
            }
            
            // 重置每日积分
            data.user.dailyPoints = 0;
            data.user.lastLoginDate = today;
            
            // 添加每日基础积分
            this.addPoints(30, '每日基础积分');
            
            this.saveData(data);
        }
    }
    
    /**
     * 获取所有数据
     */
    getData() {
        return this.getRawData() || deepClone(this.defaultData);
    }
    
    /**
     * 获取用户数据
     */
    getUserData() {
        return this.getData().user;
    }
    
    /**
     * 获取所有鱼类数据
     */
    getAllFishData() {
        const data = this.getData();
        return data.fishSlots || [];
    }
    
    /**
     * 保存所有鱼类数据
     */
    saveAllFishData(fishSlotsData) {
        const data = this.getData();
        data.fishSlots = fishSlotsData;
        this.saveData(data);
    }
    
    /**
     * 添加鱼类到历史记录
     */
    addFishToHistory(fishData) {
        const data = this.getData();
        if (!data.fishHistory) {
            data.fishHistory = [];
        }
        
        fishData.archivedAt = new Date().toISOString();
        data.fishHistory.push(fishData);
        
        // 限制历史记录数量
        if (data.fishHistory.length > 50) {
            data.fishHistory = data.fishHistory.slice(-50);
        }
        
        this.saveData(data);
    }
    
    /**
     * 获取鱼类历史记录
     */
    getFishHistory() {
        const data = this.getData();
        return data.fishHistory || [];
    }
    
    /**
     * 获取鱼数据（兼容旧版本）
     */
    getFishData() {
        return this.getData().fish;
    }
    
    /**
     * 保存鱼数据
     */
    saveFishData(fishData) {
        const data = this.getData();
        data.fish = fishData;
        return this.saveData(data);
    }
    
    /**
     * 添加积分
     */
    addPoints(points, reason = '') {
        const data = this.getData();
        const maxDailyPoints = 50;
        
        // 检查每日积分上限
        if (data.user.dailyPoints >= maxDailyPoints) {
            return false;
        }
        
        // 计算实际可添加的积分
        const remainingDaily = maxDailyPoints - data.user.dailyPoints;
        const actualPoints = Math.min(points, remainingDaily);
        
        data.user.totalPoints += actualPoints;
        data.user.dailyPoints += actualPoints;
        
        // 记录成长时间线
        this.addGrowthEvent({
            type: 'points',
            points: actualPoints,
            reason: reason,
            timestamp: new Date().toISOString()
        });
        
        this.saveData(data);
        return actualPoints;
    }
    
    /**
     * 增加聊天次数
     */
    incrementChatCount() {
        const data = this.getData();
        data.user.chatCount += 1;
        this.saveData(data);
        return data.user.chatCount;
    }
    
    /**
     * 添加聊天消息
     */
    addChatMessage(message) {
        const data = this.getData();
        const chatMessage = {
            ...message,
            timestamp: new Date().toISOString(),
            id: generateId()
        };
        
        data.chatHistory.push(chatMessage);
        
        // 限制聊天历史长度（保留最近2000条消息）
        if (data.chatHistory.length > 2000) {
            data.chatHistory = data.chatHistory.slice(-2000);
        }
        
        this.saveData(data);
        return chatMessage;
    }
    
    /**
     * 获取指定鱼类的聊天历史
     */
    getChatHistoryByFish(fishId) {
        const data = this.getData();
        return data.chatHistory.filter(msg => msg.fishId === fishId);
    }
    
    /**
     * 获取聊天历史（支持分页和搜索）
     */
    getChatHistory(options = {}) {
        const {
            fishId = null,
            limit = 50,
            offset = 0,
            search = '',
            startDate = null,
            endDate = null
        } = options;
        
        const data = this.getData();
        let messages = data.chatHistory || [];
        
        // 按鱼类ID过滤
        if (fishId) {
            messages = messages.filter(msg => msg.fishId === fishId);
        }
        
        // 按日期范围过滤
        if (startDate) {
            messages = messages.filter(msg => new Date(msg.timestamp) >= new Date(startDate));
        }
        if (endDate) {
            messages = messages.filter(msg => new Date(msg.timestamp) <= new Date(endDate));
        }
        
        // 搜索过滤
        if (search) {
            const searchLower = search.toLowerCase();
            messages = messages.filter(msg => 
                msg.content.toLowerCase().includes(searchLower) ||
                (msg.reply && msg.reply.toLowerCase().includes(searchLower))
            );
        }
        
        // 按时间倒序排列
        messages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        // 分页
        const total = messages.length;
        const paginatedMessages = messages.slice(offset, offset + limit);
        
        return {
            messages: paginatedMessages,
            total: total,
            hasMore: offset + limit < total
        };
    }
    
    /**
     * 删除聊天消息
     */
    deleteChatMessage(messageId) {
        const data = this.getData();
        data.chatHistory = data.chatHistory.filter(msg => msg.id !== messageId);
        this.saveData(data);
    }
    
    /**
     * 清空指定鱼类的聊天历史
     */
    clearChatHistoryByFish(fishId) {
        const data = this.getData();
        data.chatHistory = data.chatHistory.filter(msg => msg.fishId !== fishId);
        this.saveData(data);
    }
    
    /**
     * 导出聊天历史
     */
    exportChatHistory(fishId = null) {
        const messages = fishId ? this.getChatHistoryByFish(fishId) : this.getData().chatHistory;
        
        const exportData = {
            exportDate: new Date().toISOString(),
            fishId: fishId,
            totalMessages: messages.length,
            messages: messages
        };
        
        return JSON.stringify(exportData, null, 2);
    }
    
    /**
     * 获取聊天统计信息
     */
    getChatStatistics() {
        const data = this.getData();
        const messages = data.chatHistory || [];
        
        const stats = {
            totalMessages: messages.length,
            totalUserMessages: messages.filter(msg => msg.type === 'user').length,
            totalFishMessages: messages.filter(msg => msg.type === 'fish').length,
            fishStats: {},
            dailyStats: {},
            monthlyStats: {}
        };
        
        // 按鱼类统计
        messages.forEach(msg => {
            if (!stats.fishStats[msg.fishId]) {
                stats.fishStats[msg.fishId] = {
                    total: 0,
                    userMessages: 0,
                    fishMessages: 0
                };
            }
            
            stats.fishStats[msg.fishId].total++;
            if (msg.type === 'user') {
                stats.fishStats[msg.fishId].userMessages++;
            } else {
                stats.fishStats[msg.fishId].fishMessages++;
            }
        });
        
        // 按日期统计
        messages.forEach(msg => {
            const date = new Date(msg.timestamp);
            const dayKey = date.toISOString().split('T')[0];
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            
            stats.dailyStats[dayKey] = (stats.dailyStats[dayKey] || 0) + 1;
            stats.monthlyStats[monthKey] = (stats.monthlyStats[monthKey] || 0) + 1;
        });
        
        return stats;
    }
    
    /**
     * 解锁成就
     */
    unlockAchievement(achievementKey) {
        const data = this.getData();
        if (!data.achievements[achievementKey]) {
            data.achievements[achievementKey] = true;
            
            // 记录成长事件
            this.addGrowthEvent({
                type: 'achievement',
                achievement: achievementKey,
                timestamp: new Date().toISOString()
            });
            
            this.saveData(data);
            return true;
        }
        return false;
    }
    
    /**
     * 获取成就状态
     */
    getAchievements() {
        return this.getData().achievements;
    }
    
    /**
     * 添加成长事件
     */
    addGrowthEvent(event) {
        const data = this.getData();
        data.growthTimeline.push({
            id: generateId(),
            ...event
        });
        
        // 限制时间线长度（保留最近200条）
        if (data.growthTimeline.length > 200) {
            data.growthTimeline = data.growthTimeline.slice(-200);
        }
        
        this.saveData(data);
    }
    
    /**
     * 获取成长时间线
     */
    getGrowthTimeline(limit = 50) {
        const data = this.getData();
        return data.growthTimeline.slice(-limit).reverse();
    }
    
    /**
     * 更新设置
     */
    updateSettings(newSettings) {
        const data = this.getData();
        data.settings = { ...data.settings, ...newSettings };
        return this.saveData(data);
    }
    
    /**
     * 获取设置
     */
    getSettings() {
        return this.getData().settings;
    }
    
    /**
     * 更新统计数据
     */
    updateStatistics(stats) {
        const data = this.getData();
        data.statistics = { ...data.statistics, ...stats };
        return this.saveData(data);
    }
    
    /**
     * 获取统计数据
     */
    getStatistics() {
        return this.getData().statistics;
    }
    
    /**
     * 开始会话
     */
    startSession() {
        const stats = this.getStatistics();
        stats.lastSessionStart = new Date().toISOString();
        stats.sessionsCount += 1;
        this.updateStatistics(stats);
    }
    
    /**
     * 结束会话
     */
    endSession() {
        const stats = this.getStatistics();
        if (stats.lastSessionStart) {
            const sessionTime = Date.now() - new Date(stats.lastSessionStart).getTime();
            stats.totalPlayTime += sessionTime;
            stats.averageSessionTime = stats.totalPlayTime / stats.sessionsCount;
            stats.lastSessionStart = null;
            this.updateStatistics(stats);
        }
    }
    
    /**
     * 导出数据
     */
    exportData() {
        const data = this.getData();
        return {
            ...data,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
    }
    
    /**
     * 导入数据
     */
    importData(importedData) {
        try {
            // 验证数据格式
            if (!importedData || typeof importedData !== 'object') {
                throw new Error('无效的数据格式');
            }
            
            // 合并导入的数据
            const mergedData = this.mergeWithDefaults(importedData, this.defaultData);
            
            // 保存数据
            if (this.saveData(mergedData)) {
                return true;
            } else {
                throw new Error('保存数据失败');
            }
        } catch (error) {
            console.error('导入数据失败:', error);
            return false;
        }
    }
    
    /**
     * 重置所有数据
     */
    resetData() {
        return this.saveData(deepClone(this.defaultData));
    }
    
    /**
     * 清除所有数据
     */
    clearData() {
        if (this.useMemoryStorage) {
            this.memoryData = deepClone(this.defaultData);
            return true;
        }
        
        try {
            localStorage.removeItem(this.storageKey);
            return true;
        } catch (error) {
            console.error('清除数据失败:', error);
            return false;
        }
    }
}

// 创建全局存储实例
const gameStorage = new GameStorage();

// 挂载到全局对象
window.gameStorage = gameStorage;

// 页面卸载时结束会话
window.addEventListener('beforeunload', () => {
    gameStorage.endSession();
});

// 页面隐藏时结束会话
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        gameStorage.endSession();
    } else {
        gameStorage.startSession();
    }
});

// 开始会话
gameStorage.startSession();