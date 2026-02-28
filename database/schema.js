// 数据库集合设计规范
// Database Schema Design for 噜噜成长中心

/**
 * 数据库集合结构
 * Database Collections Structure
 */

module.exports = {
  // 用户集合 - users
  users: {
    _id: 'string (auto)',
    openid: 'string (unique, indexed)',
    unionid: 'string (optional)',
    nickname: 'string',
    avatarUrl: 'string',
    gender: 'number (0=unknown, 1=male, 2=female)',
    phoneNumber: 'string (optional)',
    createTime: 'timestamp',
    lastLoginTime: 'timestamp',
    partnerId: 'string (关联另一个用户的ID)',
    relationStartDate: 'timestamp (关系开始日期)',
    totalPoints: 'number (default: 0)',
    todayPoints: 'number (default: 0)',
    level: 'number (用户等级)',
    settings: {
      moodEnabled: 'boolean',
      notificationEnabled: 'boolean'
    },
    indices: ['openid', 'partnerId']
  },

  // 打卡记录集合 - checkin_records
  checkin_records: {
    _id: 'string (auto)',
    userId: 'string (indexed)',
    taskId: 'string | number',
    taskType: 'string (daily|custom|tree)',
    category: 'string (study|life|love|fitness)',
    title: 'string',
    description: 'string',
    icon: 'string',
    points: 'number',
    checkinDate: 'string (YYYY-MM-DD, indexed)',
    timestamp: 'timestamp (indexed)',
    treeType: 'string (emotion|tech, optional)',
    completedDate: 'string (用于树任务)',
    indices: ['userId', 'checkinDate', 'timestamp']
  },

  // 自定义任务集合 - custom_tasks
  custom_tasks: {
    _id: 'string (auto)',
    userId: 'string (indexed)',
    title: 'string',
    category: 'string (study|life|love|fitness)',
    categoryLabel: 'string',
    points: 'number',
    note: 'string',
    icon: 'string (default: 📝)',
    completed: 'boolean (default: false)',
    createTime: 'timestamp (indexed)',
    completedTime: 'timestamp (optional)',
    deleted: 'boolean (default: false, 软删除)',
    indices: ['userId', 'createTime']
  },

  // 成长树任务集合 - tree_tasks
  tree_tasks: {
    _id: 'string (auto)',
    userId: 'string (indexed)',
    treeType: 'string (emotion|tech, indexed)',
    title: 'string',
    description: 'string',
    icon: 'string',
    points: 'number',
    completed: 'boolean (default: false)',
    isCustom: 'boolean (default: false, 是否为自定义任务)',
    completedDate: 'string (optional)',
    createTime: 'timestamp (indexed)',
    deleted: 'boolean (default: false, 软删除)',
    indices: ['userId', 'treeType', 'createTime']
  },

  // 积分记录集合 - point_records
  point_records: {
    _id: 'string (auto)',
    userId: 'string (indexed)',
    points: 'number (正数为增加, 负数为减少)',
    type: 'string (checkin|redeem|reward|admin)',
    description: 'string',
    relatedId: 'string (关联的记录ID)',
    balance: 'number (操作后的余额)',
    timestamp: 'timestamp (indexed)',
    indices: ['userId', 'timestamp']
  },

  // 商城兑换记录 - redemption_records
  redemption_records: {
    _id: 'string (auto)',
    userId: 'string (indexed)',
    itemId: 'string',
    itemName: 'string',
    itemPoints: 'number',
    couponCode: 'string (unique)',
    couponImageUrl: 'string',
    status: 'string (pending|completed|cancelled)',
    redeemTime: 'timestamp',
    usedTime: 'timestamp (optional)',
    expiredTime: 'timestamp',
    note: 'string (用户备注)',
    indices: ['userId', 'couponCode']
  },

  // 商城商品集合 - store_items
  store_items: {
    _id: 'string (auto)',
    name: 'string',
    description: 'string',
    icon: 'string',
    points: 'number',
    category: 'string (coupon|service|gift)',
    stock: 'number (-1表示无限)',
    available: 'boolean (default: true)',
    sortOrder: 'number (排序权重)',
    createTime: 'timestamp',
    updateTime: 'timestamp',
    indices: ['category', 'sortOrder']
  },

  // 情绪记录集合 - mood_records
  mood_records: {
    _id: 'string (auto)',
    userId: 'string (indexed)',
    mood: 'string (happy|sad|angry|excited|tired|loved)',
    date: 'string (YYYY-MM-DD, indexed)',
    note: 'string (optional)',
    timestamp: 'timestamp (indexed)',
    indices: ['userId', 'date']
  },

  // 系统配置集合 - system_config
  system_config: {
    _id: 'string (auto)',
    key: 'string (unique, indexed)',
    value: 'any (JSON object)',
    description: 'string',
    updateTime: 'timestamp',
    indices: ['key']
  }
};

/**
 * 初始化默认数据
 * Initial Default Data
 */
module.exports.defaultData = {
  // 默认商城商品
  store_items: [
    {
      name: '电影票兑换券',
      description: '兑换一场电影，两个人一起看',
      icon: '🎬',
      points: 100,
      category: 'coupon',
      stock: -1,
      available: true,
      sortOrder: 1
    },
    {
      name: '按摩服务券',
      description: '兑换一次按摩服务，放松身心',
      icon: '💆',
      points: 200,
      category: 'service',
      stock: -1,
      available: true,
      sortOrder: 2
    },
    {
      name: '晚餐约会券',
      description: '兑换一次浪漫晚餐',
      icon: '🍽️',
      points: 150,
      category: 'coupon',
      stock: -1,
      available: true,
      sortOrder: 3
    },
    {
      name: '家务免除券',
      description: '兑换一次免除家务的机会',
      icon: '🧹',
      points: 50,
      category: 'service',
      stock: -1,
      available: true,
      sortOrder: 4
    },
    {
      name: '惊喜礼物券',
      description: '兑换一份神秘惊喜礼物',
      icon: '🎁',
      points: 300,
      category: 'gift',
      stock: -1,
      available: true,
      sortOrder: 5
    }
  ],

  // 默认系统配置
  system_config: [
    {
      key: 'daily_checkin_tasks',
      value: {
        study: [
          { id: 1, title: '阅读30分钟', description: '静心阅读，汲取知识', icon: '📖', points: 15 },
          { id: 2, title: '背单词20个', description: '每天进步一点点', icon: '📝', points: 10 },
          { id: 3, title: '完成课程学习', description: '观看一节教学视频', icon: '🎓', points: 20 },
          { id: 4, title: '写学习笔记', description: '记录今日所学', icon: '✍️', points: 10 },
          { id: 5, title: '练习技能', description: '练习一项专业技能', icon: '💡', points: 15 }
        ],
        life: [
          { id: 6, title: '早起打卡', description: '7点前起床，拥抱清晨', icon: '☀️', points: 15 },
          { id: 7, title: '吃早餐', description: '营养早餐开启活力一天', icon: '🍳', points: 10 },
          { id: 8, title: '整理房间', description: '保持生活环境整洁', icon: '🧹', points: 10 },
          { id: 9, title: '早睡一小时', description: '23点前放下手机', icon: '🌙', points: 15 },
          { id: 10, title: '喝水8杯', description: '保持身体水分充足', icon: '💧', points: 10 }
        ],
        love: [
          { id: 11, title: '说早安/晚安', description: '开启/结束一天的甜蜜', icon: '💕', points: 5 },
          { id: 12, title: '拥抱一下', description: '给对方一个温暖拥抱', icon: '🤗', points: 10 },
          { id: 13, title: '分享今天的事', description: '聊聊今天发生的事', icon: '💬', points: 10 },
          { id: 14, title: '夸奖对方', description: '真诚地赞美对方', icon: '🌟', points: 10 },
          { id: 15, title: '一起做家务', description: '共同完成家务活动', icon: '🏠', points: 15 }
        ],
        fitness: [
          { id: 16, title: '运动30分钟', description: '跑步、健身或瑜伽', icon: '🏃', points: 20 },
          { id: 17, title: '健康饮食', description: '吃一顿低脂健康餐', icon: '🥗', points: 10 },
          { id: 18, title: '不吃夜宵', description: '控制晚间饮食', icon: '🚫', points: 10 },
          { id: 19, title: '走路10000步', description: '每日步行目标', icon: '🚶', points: 15 },
          { id: 20, title: '体重记录', description: '记录今日体重变化', icon: '⚖️', points: 5 }
        ]
      },
      description: '每日打卡任务配置'
    }
  ]
};
