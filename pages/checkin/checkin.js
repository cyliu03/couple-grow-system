// pages/checkin/checkin.js
var db = require('../../utils/db.js');

Page({
  data: {
    currentCategory: 'study',
    checkinItems: [],
    dailyCompleted: 0,
    dailyTotal: 20,
    showSuccessModal: false,
    earnedPoints: 0,
    // 自定义任务弹窗
    showCustomTaskModal: false,
    newCustomTask: {
      title: '',
      description: '',
      category: 'study',
      points: 10,
      icon: '📝'
    },
    // 分类图标
    categoryIcons: {
      study: ['📚', '✍️', '🎓', '💡', '📖', '✏️', '🖥️', '🔬'],
      life: ['☀️', '🍳', '🧹', '🌙', '💧', '🏠', '🚿', '🍎'],
      love: ['💕', '🤗', '💬', '🌟', '💑', '🍽️', '🎁', '💌'],
      fitness: ['🏃', '🥗', '🚫', '🚶', '⚖️', '🏊', '⛷️', '🎿']
    },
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
    // 今日已完成任务ID列表
    todayCompletedIds: []
  },

  onLoad: function() {
    console.log('=== 打卡页面 onLoad ===');
    this.loadData();
  },

  onShow: function() {
    console.log('=== 打卡页面 onShow ===');
    this.loadData();
  },

  /**
   * 加载所有数据
   */
  loadData: function() {
    var self = this;

    // 加载每日打卡数据
    self.loadCheckinData();

    // 如果使用云数据库，获取今日打卡记录
    var app = getApp();
    if (app.globalData.useCloud) {
      db.CheckinAPI.getTodayRecords(function(res) {
        var completedIds = [];
        if (res.records && res.records.length > 0) {
          for (var i = 0; i < res.records.length; i++) {
            completedIds.push(res.records[i].taskId);
          }
        }
        self.setData({
          todayCompletedIds: completedIds
        });
        self.loadCheckinData();
      }, function(err) {
        console.error('获取今日记录失败:', err);
        // 降级使用本地存储
        self.loadLocalTodayRecords();
      });
    } else {
      self.loadLocalTodayRecords();
    }
  },

  /**
   * 从本地加载今日打卡记录
   */
  loadLocalTodayRecords: function() {
    var today = new Date().toDateString();
    var todayRecords = wx.getStorageSync('checkin_' + today) || [];
    var completedIds = [];
    for (var i = 0; i < todayRecords.length; i++) {
      completedIds.push(todayRecords[i]);
    }
    this.setData({
      todayCompletedIds: completedIds
    });
    this.loadCheckinData();
  },

  /**
   * 加载每日打卡数据
   */
  loadCheckinData: function() {
    var self = this;
    var currentCategory = self.data.currentCategory;
    var categoryTasks = self.data.categoryTasks;
    var todayCompletedIds = self.data.todayCompletedIds;

    // 获取默认任务
    var defaultTasks = categoryTasks[currentCategory];

    // 获取自定义任务
    var customTasks = wx.getStorageSync('customCheckinTasks_' + currentCategory) || [];

    // 合并任务列表
    var allTasks = defaultTasks.concat(customTasks);

    var items = allTasks.map(function(item) {
      var isCompleted = todayCompletedIds.indexOf(item.id) !== -1;
      return {
        id: item.id,
        title: item.title,
        description: item.description,
        icon: item.icon,
        points: item.points,
        completed: isCompleted,
        isCustom: item.isCustom || false
      };
    });

    // 计算总进度
    var allDailyTasks = [];
    var taskKeys = Object.keys(categoryTasks);
    for (var i = 0; i < taskKeys.length; i++) {
      allDailyTasks = allDailyTasks.concat(categoryTasks[taskKeys[i]]);
      // 加上各分类的自定义任务
      var catCustomTasks = wx.getStorageSync('customCheckinTasks_' + taskKeys[i]) || [];
      allDailyTasks = allDailyTasks.concat(catCustomTasks);
    }
    var dailyCompleted = todayCompletedIds.length;
    var dailyTotal = allDailyTasks.length;

    self.setData({
      checkinItems: items,
      dailyCompleted: dailyCompleted,
      dailyTotal: dailyTotal
    });
  },

  /**
   * 切换分类
   */
  switchCategory: function(e) {
    var category = e.currentTarget.dataset.category;
    this.setData({
      currentCategory: category
    });
    this.loadCheckinData();
  },

  /**
   * 显示打卡确认
   */
  showCheckinForm: function(e) {
    var item = e.currentTarget.dataset.item;

    if (item.completed) {
      wx.showToast({
        title: '今天已完成啦~',
        icon: 'none'
      });
      return;
    }

    var self = this;
    wx.showModal({
      title: item.title,
      content: '完成"' + item.title + '"打卡？\n获得 ' + item.points + ' 积分',
      confirmText: '打卡',
      confirmColor: '#8EAC65',
      cancelText: '取消',
      success: function(res) {
        if (res.confirm) {
          self.completeCheckin(item);
        }
      }
    });
  },

  /**
   * 完成每日打卡
   */
  completeCheckin: function(item) {
    var self = this;
    var app = getApp();

    var checkinData = {
      taskId: item.id,
      taskType: 'daily',
      category: self.data.currentCategory,
      title: item.title,
      description: item.description,
      icon: item.icon,
      points: item.points
    };

    if (app.globalData.useCloud) {
      // 云端打卡
      db.CheckinAPI.completeCheckin(checkinData, function(res) {
        self.handleCheckinSuccess(item, res.newPoints, res.earnedPoints);
      }, function(err) {
        console.error('打卡失败:', err);
        // 降级使用本地打卡
        self.completeLocalCheckin(item);
      });
    } else {
      // 本地打卡
      self.completeLocalCheckin(item);
    }
  },

  /**
   * 本地打卡
   */
  completeLocalCheckin: function(item) {
    var self = this;
    var app = getApp();
    var today = new Date().toDateString();
    var todayRecords = wx.getStorageSync('checkin_' + today) || [];

    if (todayRecords.indexOf(item.id) === -1) {
      todayRecords.push(item.id);
      wx.setStorageSync('checkin_' + today, todayRecords);
    }

    var records = wx.getStorageSync('checkinRecords') || [];
    records.push({
      id: item.id,
      title: item.title,
      description: item.description,
      icon: item.icon,
      points: item.points,
      date: today,
      timestamp: Date.now(),
      type: 'daily',
      category: self.data.currentCategory
    });
    wx.setStorageSync('checkinRecords', records);

    var newPoints = app.updatePoints(item.points);
    app.globalData.totalPoints = newPoints;
    wx.setStorageSync('totalPoints', newPoints);

    self.handleCheckinSuccess(item, newPoints, item.points);
  },

  /**
   * 处理打卡成功
   */
  handleCheckinSuccess: function(item, newPoints, earnedPoints) {
    var self = this;

    // 更新今日完成列表
    var todayCompletedIds = self.data.todayCompletedIds;
    if (todayCompletedIds.indexOf(item.id) === -1) {
      todayCompletedIds.push(item.id);
    }

    self.setData({
      showSuccessModal: true,
      earnedPoints: earnedPoints,
      todayCompletedIds: todayCompletedIds
    });

    self.loadCheckinData();
    wx.vibrateShort();

    setTimeout(function() {
      self.setData({
        showSuccessModal: false
      });
    }, 2000);
  },

  /**
   * 关闭成功弹窗
   */
  closeSuccessModal: function() {
    this.setData({
      showSuccessModal: false
    });
  },

  /**
   * 阻止事件冒泡
   */
  stopPropagation: function() {},

  /**
   * 显示添加自定义任务弹窗
   */
  showCustomTaskModal: function() {
    var currentCategory = this.data.currentCategory;
    var icons = this.data.categoryIcons[currentCategory];
    var defaultIcon = icons && icons.length > 0 ? icons[0] : '📝';

    this.setData({
      showCustomTaskModal: true,
      'newCustomTask.category': currentCategory,
      'newCustomTask.icon': defaultIcon,
      'newCustomTask.title': '',
      'newCustomTask.description': '',
      'newCustomTask.points': 10
    });
  },

  /**
   * 隐藏添加自定义任务弹窗
   */
  hideCustomTaskModal: function() {
    this.setData({
      showCustomTaskModal: false
    });
  },

  /**
   * 任务标题输入
   */
  onCustomTitleInput: function(e) {
    this.setData({
      'newCustomTask.title': e.detail.value
    });
  },

  /**
   * 任务描述输入
   */
  onCustomDescInput: function(e) {
    this.setData({
      'newCustomTask.description': e.detail.value
    });
  },

  /**
   * 积分输入
   */
  onCustomPointsInput: function(e) {
    var value = parseInt(e.detail.value);
    if (isNaN(value) || e.detail.value === '') {
      value = 10;
    }
    this.setData({
      'newCustomTask.points': value
    });
  },

  /**
   * 选择分类
   */
  selectCustomCategory: function(e) {
    var category = e.currentTarget.dataset.category;
    var icons = this.data.categoryIcons[category];
    var defaultIcon = icons && icons.length > 0 ? icons[0] : '📝';

    this.setData({
      'newCustomTask.category': category,
      'newCustomTask.icon': defaultIcon
    });
  },

  /**
   * 选择图标
   */
  selectCustomIcon: function(e) {
    var icon = e.currentTarget.dataset.icon;
    this.setData({
      'newCustomTask.icon': icon
    });
  },

  /**
   * 添加自定义任务
   */
  addCustomTask: function() {
    var self = this;
    var newTask = this.data.newCustomTask;

    // 验证表单
    if (!newTask.title || !newTask.title.trim()) {
      wx.showToast({
        title: '请输入任务内容',
        icon: 'none'
      });
      return;
    }

    if (!newTask.points || newTask.points <= 0 || newTask.points > 100) {
      wx.showToast({
        title: '积分范围1-100',
        icon: 'none'
      });
      return;
    }

    // 构造任务对象
    var task = {
      id: Date.now(),
      title: newTask.title.trim(),
      description: newTask.description || '',
      category: newTask.category,
      points: newTask.points,
      icon: newTask.icon,
      isCustom: true,
      createTime: Date.now()
    };

    // 保存到本地
    var customTasks = wx.getStorageSync('customCheckinTasks_' + newTask.category) || [];
    customTasks.push(task);
    wx.setStorageSync('customCheckinTasks_' + newTask.category, customTasks);

    // 如果添加的是当前分类的任务，刷新列表
    if (newTask.category === self.data.currentCategory) {
      self.loadCheckinData();
    }

    self.hideCustomTaskModal();

    wx.showToast({
      title: '添加成功~',
      icon: 'success'
    });

    wx.vibrateShort();
  },

  /**
   * 删除自定义任务
   */
  deleteCustomTask: function(e) {
    var id = e.currentTarget.dataset.id;
    var self = this;
    var currentCategory = self.data.currentCategory;

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个任务吗？',
      confirmText: '删除',
      confirmColor: '#F4B5A1',
      success: function(res) {
        if (res.confirm) {
          var customTasks = wx.getStorageSync('customCheckinTasks_' + currentCategory) || [];
          var newTasks = customTasks.filter(function(task) {
            return String(task.id) !== String(id);
          });

          wx.setStorageSync('customCheckinTasks_' + currentCategory, newTasks);

          self.loadCheckinData();

          wx.showToast({
            title: '已删除',
            icon: 'success'
          });
        }
      }
    });
  }
});
