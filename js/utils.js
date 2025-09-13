// 工具函数库

/**
 * 生成唯一ID
 * @returns {string} 唯一标识符
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * 格式化日期
 * @param {Date} date 日期对象
 * @param {string} format 格式字符串
 * @returns {string} 格式化后的日期字符串
 */
function formatDate(date, format = 'YYYY-MM-DD HH:mm:ss') {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    
    return format
        .replace('YYYY', year)
        .replace('MM', month)
        .replace('DD', day)
        .replace('HH', hours)
        .replace('mm', minutes)
        .replace('ss', seconds);
}

/**
 * 获取今天的日期字符串
 * @returns {string} YYYY-MM-DD格式的日期
 */
function getTodayString() {
    return formatDate(new Date(), 'YYYY-MM-DD');
}

/**
 * 防抖函数
 * @param {Function} func 要防抖的函数
 * @param {number} wait 等待时间（毫秒）
 * @returns {Function} 防抖后的函数
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * 节流函数
 * @param {Function} func 要节流的函数
 * @param {number} limit 时间限制（毫秒）
 * @returns {Function} 节流后的函数
 */
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * 随机选择数组中的元素
 * @param {Array} array 数组
 * @returns {*} 随机选中的元素
 */
function randomChoice(array) {
    return array[Math.floor(Math.random() * array.length)];
}

/**
 * 生成指定范围内的随机整数
 * @param {number} min 最小值
 * @param {number} max 最大值
 * @returns {number} 随机整数
 */
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 生成指定范围内的随机浮点数
 * @param {number} min 最小值
 * @param {number} max 最大值
 * @returns {number} 随机浮点数
 */
function randomFloat(min, max) {
    return Math.random() * (max - min) + min;
}

/**
 * 验证输入是否为空
 * @param {string} value 输入值
 * @returns {boolean} 是否为空
 */
function isEmpty(value) {
    return !value || value.trim().length === 0;
}

/**
 * 验证昵称格式
 * @param {string} name 昵称
 * @returns {boolean} 是否有效
 */
function isValidName(name) {
    if (isEmpty(name)) return false;
    if (name.length > 20) return false;
    // 允许中英文、数字、常见符号
    const validPattern = /^[\u4e00-\u9fa5a-zA-Z0-9\s\-_\.\!\?\@\#\$\%\^\&\*\(\)\+\=\[\]\{\}\|\\\:\";\'\'\<\>\,\.\?\/\~\`]+$/;
    return validPattern.test(name);
}

/**
 * 显示通知消息
 * @param {string} message 消息内容
 * @param {string} type 消息类型 (success, error, warning, info)
 * @param {number} duration 显示时长（毫秒）
 */
function showNotification(message, type = 'info', duration = 3000) {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // 添加样式
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: bold;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        max-width: 300px;
        word-wrap: break-word;
    `;
    
    // 根据类型设置背景色
    const colors = {
        success: '#28a745',
        error: '#dc3545',
        warning: '#ffc107',
        info: '#17a2b8'
    };
    notification.style.backgroundColor = colors[type] || colors.info;
    
    // 添加到页面
    document.body.appendChild(notification);
    
    // 自动移除
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, duration);
}

/**
 * 添加通知动画样式
 */
function addNotificationStyles() {
    if (document.getElementById('notification-styles')) return;
    
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

/**
 * 深拷贝对象
 * @param {*} obj 要拷贝的对象
 * @returns {*} 拷贝后的对象
 */
function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj.getTime());
    if (obj instanceof Array) return obj.map(item => deepClone(item));
    if (typeof obj === 'object') {
        const clonedObj = {};
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                clonedObj[key] = deepClone(obj[key]);
            }
        }
        return clonedObj;
    }
}

/**
 * 计算两个日期之间的天数差
 * @param {Date} date1 日期1
 * @param {Date} date2 日期2
 * @returns {number} 天数差
 */
function daysDifference(date1, date2) {
    const oneDay = 24 * 60 * 60 * 1000;
    return Math.round(Math.abs((date1 - date2) / oneDay));
}

/**
 * 获取鱼的表情符号
 * @param {string} personality 性格类型
 * @returns {string} 表情符号
 */
function getFishEmoji(personality) {
    const emojiMap = {
        friendly: '🐠',
        curious: '🐟',
        calm: '🐡',
        energetic: '🐠',
        mysterious: '🦈'
    };
    return emojiMap[personality] || '🐠';
}

/**
 * 获取随机的鱼游泳位置
 * @param {HTMLElement} container 容器元素
 * @returns {Object} 包含x和y坐标的对象
 */
function getRandomFishPosition(container) {
    const rect = container.getBoundingClientRect();
    const margin = 50; // 边距
    
    return {
        x: randomInt(margin, rect.width - margin),
        y: randomInt(margin, rect.height - margin)
    };
}

/**
 * 格式化积分显示
 * @param {number} points 积分数
 * @returns {string} 格式化后的积分字符串
 */
function formatPoints(points) {
    if (points >= 1000) {
        return (points / 1000).toFixed(1) + 'k';
    }
    return points.toString();
}

/**
 * 检查是否为移动设备
 * @returns {boolean} 是否为移动设备
 */
function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

/**
 * 获取设备类型
 * @returns {string} 设备类型 (mobile, tablet, desktop)
 */
function getDeviceType() {
    const width = window.innerWidth;
    if (width <= 768) return 'mobile';
    if (width <= 1024) return 'tablet';
    return 'desktop';
}

/**
 * 初始化工具函数
 */
function initUtils() {
    addNotificationStyles();
    
    // 添加全局错误处理
    window.addEventListener('error', function(e) {
        console.error('游戏错误:', e.error);
        showNotification('游戏出现错误，请刷新页面重试', 'error');
    });
    
    // 添加未处理的Promise错误处理
    window.addEventListener('unhandledrejection', function(e) {
        console.error('未处理的Promise错误:', e.reason);
        showNotification('操作失败，请重试', 'error');
    });
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUtils);
} else {
    initUtils();
}