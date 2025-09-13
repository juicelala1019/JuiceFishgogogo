// JuiceFISH 部署验证脚本
// 在浏览器控制台中运行此脚本来验证部署

const deploymentTests = {
    // 测试结果
    results: [],
    
    // 添加测试结果
    addResult(test, passed, message) {
        this.results.push({ test, passed, message });
        console.log(`${passed ? '✅' : '❌'} ${test}: ${message}`);
    },
    
    // 测试页面加载
    testPageLoad() {
        const passed = document.readyState === 'complete';
        this.addResult('页面加载', passed, passed ? '页面已完全加载' : '页面未完全加载');
    },
    
    // 测试CSS加载
    testCSSLoad() {
        const styles = getComputedStyle(document.body);
        const passed = styles.fontFamily.includes('Poppins') || styles.fontFamily.includes('Noto Sans SC');
        this.addResult('CSS加载', passed, passed ? 'CSS样式已正确加载' : 'CSS样式加载失败');
    },
    
    // 测试JavaScript加载
    testJSLoad() {
        const passed = typeof JuiceFishGame !== 'undefined';
        this.addResult('JavaScript加载', passed, passed ? 'JavaScript已正确加载' : 'JavaScript加载失败');
    },
    
    // 测试游戏初始化
    testGameInit() {
        const passed = window.game && typeof window.game.init === 'function';
        this.addResult('游戏初始化', passed, passed ? '游戏对象已正确初始化' : '游戏初始化失败');
    },
    
    // 测试本地存储
    testLocalStorage() {
        try {
            localStorage.setItem('test', 'value');
            const value = localStorage.getItem('test');
            localStorage.removeItem('test');
            const passed = value === 'value';
            this.addResult('本地存储', passed, passed ? '本地存储功能正常' : '本地存储功能异常');
        } catch (e) {
            this.addResult('本地存储', false, `本地存储错误: ${e.message}`);
        }
    },
    
    // 测试响应式设计
    testResponsive() {
        const viewport = document.querySelector('meta[name="viewport"]');
        const passed = viewport && viewport.content.includes('width=device-width');
        this.addResult('响应式设计', passed, passed ? '响应式meta标签已设置' : '响应式meta标签缺失');
    },
    
    // 测试PWA清单
    testPWAManifest() {
        const manifest = document.querySelector('link[rel="manifest"]');
        const passed = manifest !== null;
        this.addResult('PWA清单', passed, passed ? 'PWA清单文件已链接' : 'PWA清单文件未找到');
    },
    
    // 测试图标
    testIcon() {
        const icon = document.querySelector('link[rel="icon"]');
        const passed = icon !== null;
        this.addResult('网站图标', passed, passed ? '网站图标已设置' : '网站图标未设置');
    },
    
    // 测试主要UI元素
    testUIElements() {
        const elements = [
            { selector: '#splash-screen', name: '开屏动画' },
            { selector: '#main-content', name: '主要内容区域' },
            { selector: '#fish-grid', name: '鱼池网格' },
            { selector: '#bottom-nav', name: '底部导航' },
            { selector: '#add-fish-modal', name: '添加鱼儿模态框' }
        ];
        
        elements.forEach(({ selector, name }) => {
            const element = document.querySelector(selector);
            const passed = element !== null;
            this.addResult(`UI元素-${name}`, passed, passed ? `${name}元素存在` : `${name}元素缺失`);
        });
    },
    
    // 测试事件监听器
    testEventListeners() {
        const addButton = document.querySelector('.add-fish-btn');
        const passed = addButton !== null;
        this.addResult('事件监听器', passed, passed ? '添加鱼儿按钮存在' : '添加鱼儿按钮缺失');
    },
    
    // 运行所有测试
    runAllTests() {
        console.log('🚀 开始JuiceFISH部署验证测试...');
        console.log('=' .repeat(50));
        
        this.testPageLoad();
        this.testCSSLoad();
        this.testJSLoad();
        this.testGameInit();
        this.testLocalStorage();
        this.testResponsive();
        this.testPWAManifest();
        this.testIcon();
        this.testUIElements();
        this.testEventListeners();
        
        console.log('=' .repeat(50));
        this.showSummary();
    },
    
    // 显示测试摘要
    showSummary() {
        const passed = this.results.filter(r => r.passed).length;
        const total = this.results.length;
        const percentage = Math.round((passed / total) * 100);
        
        console.log(`📊 测试摘要: ${passed}/${total} 通过 (${percentage}%)`);
        
        if (percentage >= 90) {
            console.log('🎉 部署验证成功！游戏已准备好上线。');
        } else if (percentage >= 70) {
            console.log('⚠️  部署基本成功，但有一些问题需要修复。');
        } else {
            console.log('❌ 部署验证失败，需要修复多个问题。');
        }
        
        // 显示失败的测试
        const failed = this.results.filter(r => !r.passed);
        if (failed.length > 0) {
            console.log('\n❌ 失败的测试:');
            failed.forEach(f => console.log(`   - ${f.test}: ${f.message}`));
        }
        
        return { passed, total, percentage };
    }
};

// 自动运行测试（如果在浏览器环境中）
if (typeof window !== 'undefined') {
    // 等待页面完全加载后运行测试
    if (document.readyState === 'complete') {
        deploymentTests.runAllTests();
    } else {
        window.addEventListener('load', () => {
            setTimeout(() => deploymentTests.runAllTests(), 1000);
        });
    }
}

// 导出测试对象（用于手动运行）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = deploymentTests;
} else if (typeof window !== 'undefined') {
    window.deploymentTests = deploymentTests;
}

// 使用说明
console.log(`
📖 使用说明:
1. 在浏览器中打开 JuiceFISH 游戏
2. 打开开发者工具控制台
3. 运行 deploymentTests.runAllTests() 进行完整测试
4. 或运行单个测试，如 deploymentTests.testGameInit()
`);