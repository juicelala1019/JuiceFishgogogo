// 主游戏逻辑模块

class Game {
    constructor() {
        this.isInitialized = false;
        this.currentView = 'home';
        this.gameLoop = null;
        this.lastUpdate = Date.now();
        this.settings = {
            autoSave: true,
            soundEnabled: true,
            animationsEnabled: true,
            theme: 'light'
        };
        
        this.init();
    }
    
    /**
     * 初始化游戏
     */
    async init() {
        try {
            // 等待DOM加载完成
            if (document.readyState === 'loading') {
                await new Promise(resolve => {
                    document.addEventListener('DOMContentLoaded', resolve);
                });
            }
            
            // 初始化各个系统
            await this.initializeSystems();
            
            // 绑定事件
            this.bindEvents();
            
            // 开始游戏循环
            this.startGameLoop();
            
            // 显示欢迎界面
            this.showWelcome();
            
            this.isInitialized = true;
            console.log('游戏初始化完成');
            
        } catch (error) {
            console.error('游戏初始化失败:', error);
            this.showError('游戏初始化失败，请刷新页面重试');
        }
    }
    
    /**
     * 初始化各个系统
     */
    async initializeSystems() {
        // 检查必要的系统是否存在
        const requiredSystems = [
            'gameStorage', 'chatSystem', 
            'growthSystem', 'achievementSystem'
        ];
        
        // 初始化鱼缸管理器
        window.fishTankManager = new FishTankManager();
        
        // 等待系统加载完成
        let attempts = 0;
        const maxAttempts = 50; // 最多等待5秒
        
        while (attempts < maxAttempts) {
            let allSystemsLoaded = true;
            
            for (const system of requiredSystems) {
                if (typeof window[system] === 'undefined') {
                    allSystemsLoaded = false;
                    break;
                }
            }
            
            if (allSystemsLoaded) {
                break;
            }
            
            attempts++;
            await new Promise(resolve => setTimeout(resolve, 100)); // 等待100ms
        }
        
        // 最终检查
        for (const system of requiredSystems) {
            if (typeof window[system] === 'undefined') {
                throw new Error(`系统 ${system} 未找到`);
            }
        }
        
        // 加载用户设置
        this.loadSettings();
        
        // 检查是否有现有的鱼
        const fishData = gameStorage.getAllFishData();
        if (fishData && fishData.some(fish => fish !== null)) {
            this.currentView = 'game';
        }
        
        // 更新UI
        this.updateUI();
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        // 导航事件
        this.bindNavigationEvents();
        
        // 鱼创建事件
        this.bindFishCreationEvents();
        
        // 设置事件
        this.bindSettingsEvents();
        
        // 窗口事件
        this.bindWindowEvents();
        
        // 键盘事件
        this.bindKeyboardEvents();
    }
    
    /**
     * 绑定导航事件
     */
    bindNavigationEvents() {
        // 导航按钮
        const navButtons = document.querySelectorAll('[data-nav]');
        navButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const target = button.dataset.nav;
                this.navigateTo(target);
            });
        });
        
        // 返回按钮
        const backButtons = document.querySelectorAll('.back-btn');
        backButtons.forEach(button => {
            button.addEventListener('click', () => {
                this.goBack();
            });
        });
    }
    
    /**
     * 绑定鱼创建事件
     */
    bindFishCreationEvents() {
        const createFishBtn = document.getElementById('create-fish-btn');
        const fishForm = document.getElementById('fish-form');
        
        if (createFishBtn) {
            createFishBtn.addEventListener('click', () => {
                this.navigateTo('create');
            });
        }
        
        if (fishForm) {
            fishForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFishCreation(fishForm);
            });
        }
        
        // 特质选择限制
        const traitCheckboxes = document.querySelectorAll('input[name="traits"]');
        traitCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                const checkedTraits = document.querySelectorAll('input[name="traits"]:checked');
                if (checkedTraits.length >= 3) {
                    // 禁用未选中的复选框
                    traitCheckboxes.forEach(cb => {
                        if (!cb.checked) {
                            cb.disabled = true;
                            cb.parentElement.style.opacity = '0.5';
                        }
                    });
                } else {
                    // 启用所有复选框
                    traitCheckboxes.forEach(cb => {
                        cb.disabled = false;
                        cb.parentElement.style.opacity = '1';
                    });
                }
            });
        });
    }
    
    /**
     * 绑定设置事件
     */
    bindSettingsEvents() {
        const settingsForm = document.getElementById('settings-form');
        if (settingsForm) {
            settingsForm.addEventListener('change', (e) => {
                this.handleSettingsChange(e);
            });
        }
        
        // 导出数据
        const exportBtn = document.getElementById('export-data-btn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportGameData();
            });
        }
        
        // 导入数据
        const importBtn = document.getElementById('import-data-btn');
        const importFile = document.getElementById('import-file');
        
        if (importBtn && importFile) {
            importBtn.addEventListener('click', () => {
                importFile.click();
            });
            
            importFile.addEventListener('change', (e) => {
                this.importGameData(e.target.files[0]);
            });
        }
    }
    
    /**
     * 绑定窗口事件
     */
    bindWindowEvents() {
        // 窗口大小变化
        window.addEventListener('resize', debounce(() => {
            this.handleResize();
        }, 250));
        
        // 页面可见性变化
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.handlePageHidden();
            } else {
                this.handlePageVisible();
            }
        });
        
        // 页面卸载前保存
        window.addEventListener('beforeunload', () => {
            if (this.settings.autoSave) {
                gameStorage.saveData();
            }
        });
    }
    
    /**
     * 绑定键盘事件
     */
    bindKeyboardEvents() {
        document.addEventListener('keydown', (e) => {
            // ESC键关闭模态框
            if (e.key === 'Escape') {
                this.closeModal();
            }
            
            // 快捷键
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 's':
                        e.preventDefault();
                        this.saveGame();
                        break;
                    case 'h':
                        e.preventDefault();
                        this.navigateTo('home');
                        break;
                }
            }
        });
    }
    
    /**
     * 导航到指定页面
     */
    navigateTo(view) {
        if (this.currentView === view) return;
        
        // 隐藏当前视图
        this.hideCurrentView();
        
        // 显示目标视图
        this.showView(view);
        
        // 更新当前视图
        this.currentView = view;
        
        // 更新导航状态
        this.updateNavigation();
        
        // 触发视图变化事件
        this.onViewChange(view);
    }
    
    /**
     * 隐藏当前视图
     */
    hideCurrentView() {
        const currentElement = document.querySelector(`[data-view="${this.currentView}"]`);
        if (currentElement) {
            currentElement.classList.add('hidden');
        }
    }
    
    /**
     * 显示视图
     */
    showView(view) {
        const targetElement = document.querySelector(`[data-view="${view}"]`);
        if (targetElement) {
            targetElement.classList.remove('hidden');
        }
    }
    
    /**
     * 更新导航状态
     */
    updateNavigation() {
        const navButtons = document.querySelectorAll('[data-nav]');
        navButtons.forEach(button => {
            const target = button.dataset.nav;
            if (target === this.currentView) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        });
    }
    
    /**
     * 视图变化处理
     */
    onViewChange(view) {
        switch (view) {
            case 'game':
                this.onGameViewShow();
                break;
            case 'growth':
                growthSystem.updateGrowthDisplay();
                break;
            case 'achievements':
                achievementSystem.renderAchievements();
                break;
            case 'settings':
                this.updateSettingsForm();
                break;
        }
    }
    
    /**
     * 游戏视图显示时的处理
     */
    onGameViewShow() {
        const data = gameStorage.getData();
        if (data.fish) {
            fishManager.displayFish();
            fishManager.startSwimming();
        }
    }
    
    /**
     * 返回上一页
     */
    goBack() {
        const data = gameStorage.getData();
        if (data.fish) {
            this.navigateTo('game');
        } else {
            this.navigateTo('home');
        }
    }
    
    /**
     * 处理鱼创建
     */
    async handleFishCreation(form) {
        const formData = new FormData(form);
        
        // 获取基本信息
        const fishData = {
            name: formData.get('fish-name').trim(),
            description: formData.get('description').trim(),
            personality: formData.get('personality'),
            color: formData.get('color'),
            traits: [],
            relationships: {}
        };
        
        // 获取选中的特质
        const selectedTraits = formData.getAll('traits');
        if (selectedTraits.length > 3) {
            showNotification('最多只能选择3个特质', 'error');
            return;
        }
        fishData.traits = selectedTraits;
        
        // 获取关系网络设置
        fishData.relationships = {
            owner: formData.get('owner-relation') || 'pet',
            otherFish: formData.get('other-fish-attitude') || 'friendly'
        };
        
        // 验证输入
        if (!fishData.name) {
            showNotification('请输入鱼的名字', 'error');
            return;
        }
        
        if (fishData.name.length > 20) {
            showNotification('名字太长了，请控制在20个字符以内', 'error');
            return;
        }
        
        if (!fishData.personality) {
            showNotification('请选择鱼的性格', 'error');
            return;
        }
        
        if (!fishData.color) {
            showNotification('请选择鱼的颜色', 'error');
            return;
        }
        
        try {
            // 创建鱼到指定槽位
            if (typeof fishTankManager !== 'undefined') {
                const slotIndex = fishTankManager.selectedSlot;
                const success = fishTankManager.addFish(slotIndex, fishData);
                
                if (success) {
                    // 解锁成就
                    gameStorage.unlockAchievement('firstFish');
                    
                    // 添加积分
                    gameStorage.addPoints(10, '创建新鱼');
                    
                    // 记录成长事件
                    gameStorage.addGrowthEvent({
                        type: 'fishCreated',
                        fishName: fishData.name,
                        timestamp: new Date().toISOString()
                    });
                    
                    this.navigateTo('game');
                    showNotification(`${fishData.name} 创建成功！`, 'success');
                    
                    // 重置表单
                    form.reset();
                }
            } else {
                showNotification('系统未准备就绪，请稍后重试', 'error');
            }
            
            // 检查成就
            achievementSystem.checkAllAchievements();
            
        } catch (error) {
            console.error('创建鱼失败:', error);
            showNotification('创建失败，请重试', 'error');
        }
    }
    
    /**
     * 处理设置变化
     */
    handleSettingsChange(e) {
        const { name, value, type, checked } = e.target;
        
        if (type === 'checkbox') {
            this.settings[name] = checked;
        } else {
            this.settings[name] = value;
        }
        
        // 应用设置
        this.applySettings();
        
        // 保存设置
        this.saveSettings();
    }
    
    /**
     * 应用设置
     */
    applySettings() {
        // 主题设置
        document.body.className = `theme-${this.settings.theme}`;
        
        // 动画设置
        if (this.settings.animationsEnabled) {
            document.body.classList.remove('no-animations');
        } else {
            document.body.classList.add('no-animations');
        }
        
        // 声音设置（预留）
        if (this.settings.soundEnabled) {
            // 启用声音
        } else {
            // 禁用声音
        }
    }
    
    /**
     * 更新设置表单
     */
    updateSettingsForm() {
        const form = document.getElementById('settings-form');
        if (!form) return;
        
        Object.entries(this.settings).forEach(([key, value]) => {
            const input = form.querySelector(`[name="${key}"]`);
            if (input) {
                if (input.type === 'checkbox') {
                    input.checked = value;
                } else {
                    input.value = value;
                }
            }
        });
    }
    
    /**
     * 保存设置
     */
    saveSettings() {
        localStorage.setItem('fishGame_settings', JSON.stringify(this.settings));
    }
    
    /**
     * 加载设置
     */
    loadSettings() {
        const saved = localStorage.getItem('fishGame_settings');
        if (saved) {
            try {
                this.settings = { ...this.settings, ...JSON.parse(saved) };
            } catch (error) {
                console.error('加载设置失败:', error);
            }
        }
        this.applySettings();
    }
    
    /**
     * 导出游戏数据
     */
    exportGameData() {
        try {
            const data = gameStorage.exportData();
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `fish_game_backup_${formatDate(new Date(), 'YYYY-MM-DD')}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            URL.revokeObjectURL(url);
            showNotification('数据导出成功', 'success');
            
        } catch (error) {
            console.error('导出数据失败:', error);
            showNotification('导出失败，请重试', 'error');
        }
    }
    
    /**
     * 导入游戏数据
     */
    async importGameData(file) {
        if (!file) return;
        
        try {
            const text = await file.text();
            const success = gameStorage.importData(text);
            
            if (success) {
                showNotification('数据导入成功，页面将刷新', 'success');
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            } else {
                showNotification('导入失败，数据格式不正确', 'error');
            }
            
        } catch (error) {
            console.error('导入数据失败:', error);
            showNotification('导入失败，请检查文件格式', 'error');
        }
    }
    
    /**
     * 开始游戏循环
     */
    startGameLoop() {
        const loop = () => {
            const now = Date.now();
            const deltaTime = now - this.lastUpdate;
            
            // 更新游戏状态
            this.update(deltaTime);
            
            this.lastUpdate = now;
            this.gameLoop = requestAnimationFrame(loop);
        };
        
        loop();
    }
    
    /**
     * 更新游戏状态
     */
    update(deltaTime) {
        if (!this.isInitialized) return;
        
        // 更新鱼的状态
        if (fishManager && typeof fishManager.update === 'function') {
            fishManager.update(deltaTime);
        }
        
        // 定期保存（每5分钟）
        if (this.settings.autoSave && deltaTime > 300000) {
            this.saveGame();
        }
    }
    
    /**
     * 保存游戏
     */
    saveGame() {
        try {
            gameStorage.saveData();
            showNotification('游戏已保存', 'info');
        } catch (error) {
            console.error('保存游戏失败:', error);
            showNotification('保存失败', 'error');
        }
    }
    
    /**
     * 更新UI
     */
    updateUI() {
        const data = gameStorage.getData();
        
        // 更新用户信息
        this.updateUserInfo(data.user);
        
        // 更新鱼信息
        if (data.fish) {
            fishManager.displayFish();
        }
        
        // 更新成长信息
        growthSystem.updateGrowthDisplay();
    }
    
    /**
     * 更新用户信息显示
     */
    updateUserInfo(user) {
        const elements = {
            'user-points': user.dailyPoints,
            'user-total-points': user.totalPoints,
            'user-level': user.level,
            'user-streak': user.streakDays
        };
        
        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    }
    
    /**
     * 显示欢迎界面
     */
    showWelcome() {
        const data = gameStorage.getData();
        
        if (data.fish) {
            // 有鱼，直接进入游戏
            this.navigateTo('game');
            
            // 显示欢迎回来消息
            setTimeout(() => {
                showNotification(`欢迎回来！${data.fish.name} 想念你了`, 'info');
            }, 1000);
        } else {
            // 没有鱼，显示主页
            this.navigateTo('home');
        }
    }
    
    /**
     * 处理窗口大小变化
     */
    handleResize() {
        // 重新计算布局
        if (this.currentView === 'game' && fishManager) {
            fishManager.updateTankSize();
        }
    }
    
    /**
     * 处理页面隐藏
     */
    handlePageHidden() {
        // 暂停动画
        if (fishManager) {
            fishManager.pauseAnimations();
        }
        
        // 保存数据
        if (this.settings.autoSave) {
            gameStorage.saveData();
        }
    }
    
    /**
     * 处理页面显示
     */
    handlePageVisible() {
        // 恢复动画
        if (fishManager) {
            fishManager.resumeAnimations();
        }
        
        // 检查每日奖励
        if (growthSystem) {
            growthSystem.checkDailyRewards();
        }
    }
    
    /**
     * 关闭模态框
     */
    closeModal() {
        const modal = document.getElementById('modal-overlay');
        if (modal && !modal.classList.contains('hidden')) {
            modal.classList.add('hidden');
        }
    }
    
    /**
     * 显示错误
     */
    showError(message) {
        showNotification(message, 'error');
    }
    
    /**
     * 停止游戏循环
     */
    stopGameLoop() {
        if (this.gameLoop) {
            cancelAnimationFrame(this.gameLoop);
            this.gameLoop = null;
        }
    }
    
    /**
     * 销毁游戏
     */
    destroy() {
        this.stopGameLoop();
        
        // 保存数据
        if (this.settings.autoSave) {
            gameStorage.saveData();
        }
        
        this.isInitialized = false;
    }
}

// 创建全局游戏实例
const game = new Game();

// 导出游戏实例
window.game = game;

// 等待DOM加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await game.init();
        console.log('游戏初始化成功');
    } catch (error) {
        console.error('游戏初始化失败:', error);
    }
});