# JuiceFISH技术架构文档

## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[React前端应用]
    B --> C[Supabase SDK]
    C --> D[Supabase服务]
    B --> E[本地存储 LocalStorage]
    B --> F[社交媒体API]
    
    subgraph "前端层"
        B
        E
    end
    
    subgraph "服务层 (Supabase提供)"
        D
        G[实时数据库]
        H[用户认证]
        I[文件存储]
    end
    
    subgraph "外部服务"
        F
        J[微信分享API]
        K[微博分享API]
    end
    
    D --> G
    D --> H
    D --> I
    F --> J
    F --> K
```

## 2. 技术描述

- 前端：React@18 + TailwindCSS@3 + Vite + TypeScript
- 后端：Supabase (PostgreSQL + 实时订阅 + 认证)
- 状态管理：Zustand + React Query
- 动画库：Framer Motion
- 图标库：Lucide React + 自定义SVG
- 构建工具：Vite + PWA插件

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 首页，显示游戏欢迎界面和快速开始 |
| /tank | 鱼缸主界面，展示12个鱼槽位和鱼类状态 |
| /create | 鱼类创建页面，设置属性、性格和技能 |
| /chat/:fishId | 互动对话页面，与指定鱼类聊天 |
| /growth/:fishId | 成长记录页面，查看鱼类生命轨迹 |
| /tasks | 任务中心页面，每日任务和成就系统 |
| /social | 社交中心页面，好友、排行榜、配对繁殖 |
| /shop | 商店页面，购买饲料、装饰和特殊物品 |
| /settings | 设置页面，游戏配置和账户管理 |
| /friend/:userId | 好友鱼缸页面，查看好友的鱼类 |

## 4. API定义

### 4.1 核心API

**用户认证相关**
```
POST /auth/signup
```

请求参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| email | string | true | 用户邮箱 |
| password | string | true | 用户密码 |
| username | string | true | 用户昵称 |

响应参数：
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| success | boolean | 注册是否成功 |
| user | object | 用户信息对象 |
| token | string | 认证令牌 |

示例：
```json
{
  "email": "user@example.com",
  "password": "password123",
  "username": "鱼友小明"
}
```

**鱼类管理相关**
```
POST /api/fish/create
```

请求参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| name | string | true | 鱼类名称 |
| personality | string | true | 性格类型 |
| color | string | true | 外观颜色 |
| traits | array | true | 特殊技能数组 |
| description | string | false | 鱼类描述 |

响应参数：
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| success | boolean | 创建是否成功 |
| fish | object | 鱼类信息对象 |
| fishId | string | 鱼类唯一标识 |

**互动对话相关**
```
POST /api/chat/send
```

请求参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| fishId | string | true | 鱼类ID |
| message | string | true | 用户消息内容 |
| timestamp | number | true | 消息时间戳 |

响应参数：
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| reply | string | 鱼类回复内容 |
| points | number | 获得的积分 |
| moodChange | number | 心情变化值 |

**社交功能相关**
```
GET /api/leaderboard
```

响应参数：
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| rankings | array | 排行榜数据数组 |
| userRank | number | 当前用户排名 |
| totalUsers | number | 总用户数 |

## 5. 服务器架构图

```mermaid
graph TD
    A[客户端请求] --> B[路由控制器]
    B --> C[业务逻辑层]
    C --> D[数据访问层]
    D --> E[Supabase数据库]
    
    C --> F[缓存层 Redis]
    C --> G[实时通信 WebSocket]
    C --> H[任务调度器]
    
    subgraph "服务器端"
        B
        C
        D
        F
        G
        H
    end
    
    subgraph "数据层"
        E
        I[文件存储]
    end
    
    D --> I
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    USER ||--o{ FISH : owns
    USER ||--o{ FRIENDSHIP : has
    USER ||--o{ CHAT_MESSAGE : sends
    FISH ||--o{ CHAT_MESSAGE : receives
    FISH ||--o{ BREEDING_RECORD : participates
    USER ||--o{ TASK_PROGRESS : tracks
    USER ||--o{ ACHIEVEMENT : earns
    
    USER {
        uuid id PK
        string email
        string username
        string password_hash
        integer points
        integer level
        timestamp created_at
        timestamp last_login
        json settings
    }
    
    FISH {
        uuid id PK
        uuid user_id FK
        string name
        string personality
        string color
        json traits
        integer health
        integer age_days
        integer experience
        integer level
        float mood
        timestamp birth_date
        timestamp last_interaction
        boolean is_alive
        json growth_data
    }
    
    CHAT_MESSAGE {
        uuid id PK
        uuid user_id FK
        uuid fish_id FK
        text message
        text reply
        integer points_earned
        timestamp created_at
        json metadata
    }
    
    FRIENDSHIP {
        uuid id PK
        uuid user_id FK
        uuid friend_id FK
        string status
        timestamp created_at
        timestamp accepted_at
    }
    
    BREEDING_RECORD {
        uuid id PK
        uuid parent1_id FK
        uuid parent2_id FK
        uuid offspring_id FK
        integer cost_points
        timestamp bred_at
        json inherited_traits
    }
    
    TASK_PROGRESS {
        uuid id PK
        uuid user_id FK
        string task_type
        integer current_progress
        integer target_progress
        boolean completed
        timestamp completed_at
        json rewards
    }
    
    ACHIEVEMENT {
        uuid id PK
        uuid user_id FK
        string achievement_type
        string title
        text description
        timestamp earned_at
        json metadata
    }
```

### 6.2 数据定义语言

**用户表 (users)**
```sql
-- 创建用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(50) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    points INTEGER DEFAULT 100,
    level INTEGER DEFAULT 1,
    vip_status VARCHAR(20) DEFAULT 'normal' CHECK (vip_status IN ('normal', 'vip')),
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_points ON users(points DESC);

-- 权限设置
GRANT SELECT ON users TO anon;
GRANT ALL PRIVILEGES ON users TO authenticated;
```

**鱼类表 (fish)**
```sql
-- 创建鱼类表
CREATE TABLE fish (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    personality VARCHAR(20) NOT NULL CHECK (personality IN ('friendly', 'shy', 'playful', 'calm', 'curious', 'gentle', 'mischievous', 'brave')),
    color VARCHAR(7) NOT NULL,
    traits JSONB DEFAULT '[]',
    health FLOAT DEFAULT 100.0 CHECK (health >= 0 AND health <= 100),
    age_days INTEGER DEFAULT 0,
    experience INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    mood FLOAT DEFAULT 50.0 CHECK (mood >= 0 AND mood <= 100),
    birth_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_interaction TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_alive BOOLEAN DEFAULT true,
    growth_data JSONB DEFAULT '{}',
    slot_position INTEGER CHECK (slot_position >= 1 AND slot_position <= 12),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_fish_user_id ON fish(user_id);
CREATE INDEX idx_fish_age_days ON fish(age_days DESC);
CREATE INDEX idx_fish_health ON fish(health DESC);
CREATE INDEX idx_fish_is_alive ON fish(is_alive);
CREATE INDEX idx_fish_slot_position ON fish(user_id, slot_position);

-- 权限设置
GRANT SELECT ON fish TO anon;
GRANT ALL PRIVILEGES ON fish TO authenticated;
```

**聊天消息表 (chat_messages)**
```sql
-- 创建聊天消息表
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    fish_id UUID REFERENCES fish(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    reply TEXT,
    points_earned INTEGER DEFAULT 0,
    mood_impact FLOAT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- 创建索引
CREATE INDEX idx_chat_messages_user_id ON chat_messages(user_id);
CREATE INDEX idx_chat_messages_fish_id ON chat_messages(fish_id);
CREATE INDEX idx_chat_messages_created_at ON chat_messages(created_at DESC);

-- 权限设置
GRANT SELECT ON chat_messages TO anon;
GRANT ALL PRIVILEGES ON chat_messages TO authenticated;
```

**好友关系表 (friendships)**
```sql
-- 创建好友关系表
CREATE TABLE friendships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    friend_id UUID REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'blocked')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    accepted_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(user_id, friend_id)
);

-- 创建索引
CREATE INDEX idx_friendships_user_id ON friendships(user_id);
CREATE INDEX idx_friendships_friend_id ON friendships(friend_id);
CREATE INDEX idx_friendships_status ON friendships(status);

-- 权限设置
GRANT SELECT ON friendships TO anon;
GRANT ALL PRIVILEGES ON friendships TO authenticated;
```

**配对繁殖记录表 (breeding_records)**
```sql
-- 创建配对繁殖记录表
CREATE TABLE breeding_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent1_id UUID REFERENCES fish(id) ON DELETE SET NULL,
    parent2_id UUID REFERENCES fish(id) ON DELETE SET NULL,
    offspring_id UUID REFERENCES fish(id) ON DELETE SET NULL,
    cost_points INTEGER DEFAULT 1000,
    bred_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    inherited_traits JSONB DEFAULT '{}',
    success BOOLEAN DEFAULT true
);

-- 创建索引
CREATE INDEX idx_breeding_records_parent1_id ON breeding_records(parent1_id);
CREATE INDEX idx_breeding_records_parent2_id ON breeding_records(parent2_id);
CREATE INDEX idx_breeding_records_bred_at ON breeding_records(bred_at DESC);

-- 权限设置
GRANT SELECT ON breeding_records TO anon;
GRANT ALL PRIVILEGES ON breeding_records TO authenticated;
```

**任务进度表 (task_progress)**
```sql
-- 创建任务进度表
CREATE TABLE task_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    task_type VARCHAR(50) NOT NULL,
    current_progress INTEGER DEFAULT 0,
    target_progress INTEGER NOT NULL,
    completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP WITH TIME ZONE,
    rewards JSONB DEFAULT '{}',
    reset_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_task_progress_user_id ON task_progress(user_id);
CREATE INDEX idx_task_progress_task_type ON task_progress(task_type);
CREATE INDEX idx_task_progress_completed ON task_progress(completed);
CREATE INDEX idx_task_progress_reset_date ON task_progress(reset_date);

-- 权限设置
GRANT SELECT ON task_progress TO anon;
GRANT ALL PRIVILEGES ON task_progress TO authenticated;
```

**成就表 (achievements)**
```sql
-- 创建成就表
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    achievement_type VARCHAR(50) NOT NULL,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}',
    rarity VARCHAR(20) DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary'))
);

-- 创建索引
CREATE INDEX idx_achievements_user_id ON achievements(user_id);
CREATE INDEX idx_achievements_achievement_type ON achievements(achievement_type);
CREATE INDEX idx_achievements_earned_at ON achievements(earned_at DESC);
CREATE INDEX idx_achievements_rarity ON achievements(rarity);

-- 权限设置
GRANT SELECT ON achievements TO anon;
GRANT ALL PRIVILEGES ON achievements TO authenticated;
```

**初始化数据**
```sql
-- 插入默认任务类型
INSERT INTO task_progress (user_id, task_type, current_progress, target_progress, reset_date)
SELECT 
    id as user_id,
    unnest(ARRAY['daily_feed', 'daily_chat', 'daily_play']) as task_type,
    0 as current_progress,
    unnest(ARRAY[3, 5, 2]) as target_progress,
    CURRENT_DATE as reset_date
FROM users;

-- 插入成就模板
INSERT INTO achievements (user_id, achievement_type, title, description, rarity)
VALUES 
    (NULL, 'first_fish', '初次养鱼', '创建了第一条鱼', 'common'),
    (NULL, 'chat_master', '聊天达人', '与鱼类对话超过100次', 'rare'),
    (NULL, 'breeder', '繁殖专家', '成功繁殖了第一条鱼', 'epic'),
    (NULL, 'long_life', '长寿之星', '养育鱼类超过300天', 'legendary');
```