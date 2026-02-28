// pages/home/home.js
/**
 * 噜噜成长中心 - 首页逻辑
 * 功能：恋爱天数计算、心情选择、打卡进度展示、页面跳转
 */

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // ========== 恋爱天数相关 ==========
    loveDays: 365,

    // ========== 今日日期相关 ==========
    todayDate: {
      day: '',
      month: ''
    },

    // ========== 心情相关 ==========
    currentMood: 'happy',
    moodQuotes: {
      happy: '今天也是充满元气的一天呀！',
      excited: '和你在一起的每一天都超级开心~',
      chill: '就这样慵懒地待着，也是一种幸福呢',
      tired: '累了就休息一下，明天又是新的开始！'
    },
    todayQuote: '',

    // ========== 打卡进度相关 ==========
    completedTasks: 0,
    totalTasks: 12,
    progressPercent: 0,

    // 各分类进度
    categoryProgress: {
      study: 0,
      life: 0,
      love: 0,
      fitness: 0
    },

    // ========== 积分相关 ==========
    totalPoints: 0
  },

  // 每日任务配置
  categoryTasks: {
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

  onLoad(options) {
    console.log('首页 onLoad');
    this.initTodayDate();
    this.initTodayQuote();
    this.loadUserData();
  },

  onReady() {
    console.log('首页 onReady');
  },

  onShow() {
    console.log('首页 onShow');
    this.refreshData();
  },

  onHide() {
    console.log('首页 onHide');
  },

  onUnload() {
    console.log('首页 onUnload');
  },

  onPullDownRefresh() {
    console.log('首页下拉刷新');
    this.refreshData();
    wx.stopPullDownRefresh();
  },

  onShareAppMessage() {
    return {
      title: '来看看我们的噜噜成长中心~',
      path: '/pages/home/home'
    };
  },

  // 初始化今日日期
  initTodayDate() {
    const today = new Date();
    const month = today.getMonth() + 1;
    const day = today.getDate();

    this.setData({
      'todayDate.month': month,
      'todayDate.day': day
    });
  },

  // 初始化今日语录
  initTodayQuote() {
    const { currentMood, moodQuotes } = this.data;
    this.setData({
      todayQuote: moodQuotes[currentMood]
    });
  },

  // 加载用户数据
  loadUserData() {
    console.log('加载用户数据');

    // 读取积分
    const points = wx.getStorageSync('totalPoints') || 0;
    console.log('当前积分:', points);
    this.setData({ totalPoints: points });

    // 加载今日打卡进度
    this.loadTodayProgress();
  },

  // 计算恋爱天数
  calculateLoveDays(startDate) {
    const start = new Date(startDate);
    const today = new Date();
    const diffTime = Math.abs(today - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    this.setData({
      loveDays: diffDays
    });
  },

  // 加载今日打卡进度
  loadTodayProgress() {
    const today = new Date().toDateString();
    const todayRecords = wx.getStorageSync(`checkin_${today}`) || [];

    console.log('今日打卡记录:', todayRecords);

    // 计算总体进度
    const allTasks = Object.values(this.categoryTasks).flat();
    const totalTasks = allTasks.length;
    const completedTasks = todayRecords.length;
    const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // 计算各分类进度
    const categoryProgress = {
      study: this.calculateCategoryProgress('study', todayRecords),
      life: this.calculateCategoryProgress('life', todayRecords),
      love: this.calculateCategoryProgress('love', todayRecords),
      fitness: this.calculateCategoryProgress('fitness', todayRecords)
    };

    console.log('更新进度:', { completedTasks, totalTasks, progressPercent, categoryProgress });

    this.setData({
      completedTasks,
      totalTasks,
      progressPercent,
      categoryProgress
    });
  },

  // 计算分类进度
  calculateCategoryProgress(category, todayRecords) {
    const tasks = this.categoryTasks[category] || [];
    if (tasks.length === 0) return 0;

    const completedInCategory = tasks.filter(task =>
      todayRecords.includes(task.id)
    ).length;

    return Math.round((completedInCategory / tasks.length) * 100);
  },

  // 刷新数据
  refreshData() {
    this.loadUserData();
    this.initTodayDate();
  },

  // 选择心情
  selectMood(e) {
    const mood = e.currentTarget.dataset.mood;
    const { moodQuotes } = this.data;

    console.log('选择心情:', mood);

    this.setData({
      currentMood: mood,
      todayQuote: moodQuotes[mood]
    });

    wx.setStorageSync('todayMood', mood);
    wx.vibrateShort();
  },

  // 跳转到打卡页面
  goToCheckin() {
    console.log('跳转到打卡页面');
    wx.switchTab({
      url: '/pages/checkin/checkin'
    });
  },

  // 跳转到商城页面
  goToStore() {
    console.log('跳转到商城页面');
    wx.switchTab({
      url: '/pages/store/store'
    });
  }
});
