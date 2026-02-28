// app.js
/**
 * 噜噜成长中心 - 小程序入口文件
 * 支持云开发数据库
 */
var db = require('./utils/db.js');

App({
  /**
   * 全局数据
   */
  globalData: {
    // 用户信息
    userInfo: null,
    // 伴侣信息
    partnerInfo: null,
    // 情侣信息
    coupleInfo: {
      loveStartDate: '', // 恋爱开始日期
      partnerName: '', // 伴侣昵称
      myName: '' // 自己的昵称
    },
    // 积分
    totalPoints: 0,
    // 今日积分
    todayPoints: 0,
    // 系统信息
    systemInfo: null,
    // 是否已登录
    isLoggedIn: false,
    // 是否使用云开发
    useCloud: true
  },

  /**
   * 生命周期函数--监听小程序初始化
   */
  onLaunch: function() {
    console.log('=== 噜噜成长中心启动 ===');

    // 获取系统信息
    try {
      var systemInfo = wx.getSystemInfoSync();
      this.globalData.systemInfo = systemInfo;
    } catch (e) {
      console.error('获取系统信息失败', e);
    }

    // 初始化云开发
    this.initCloud();

    // 检查是否需要初始化本地数据
    this.initLocalData();
  },

  /**
   * 初始化云开发
   */
  initCloud: function() {
    var self = this;

    if (!wx.cloud) {
      console.log('请使用 2.2.3 或以上的基础库以使用云能力');
      self.globalData.useCloud = false;
      return;
    }

    // 初始化云开发
    wx.cloud.init({
      env: 'cloud1-5g0j8ehhf655fa46', // 使用默认云环境
      traceUser: true
    });

    console.log('云开发初始化成功');

    // 自动登录
    self.autoLogin();
  },

  /**
   * 自动登录
   */
  autoLogin: function() {
    var self = this;

    // 检查云函数是否已部署
    // 如果已部署，使用云登录模式；否则使用本地模式
    // 目前默认使用本地模式，待云函数部署完成后改为 true
    self.globalData.useCloud = false;
    self.initLocalData();
    console.log('使用本地模式');

    // 云函数部署完成后，取消上面三行，启用下面代码：
    /*
    self.globalData.useCloud = true;
    console.log('启用云开发模式');

    // 获取用户信息
    wx.getSetting({
      success: function(res) {
        if (res.authSetting['scope.userInfo']) {
          // 已授权，获取用户信息
          wx.getUserInfo({
            success: function(userRes) {
              console.log('获取用户信息成功:', userRes.userInfo);
              self.doLogin(userRes.userInfo);
            },
            fail: function(err) {
              console.error('获取用户信息失败:', err);
              self.doLogin({ nickname: '小噜噜' });
            }
          });
        } else {
          // 未授权，静默登录
          self.doLogin({ nickname: '小噜噜' });
        }
      },
      fail: function() {
        // 获取设置失败，静默登录
        self.doLogin({ nickname: '小噜噜' });
      }
    });
    */
  },

  /**
   * 执行登录
   */
  doLogin: function(userInfo) {
    var self = this;

    // 确保至少有基本参数
    var loginData = userInfo || {};
    if (!loginData.nickname) {
      loginData.nickname = '小噜噜';
    }
    if (!loginData.avatarUrl) {
      loginData.avatarUrl = '';
    }
    if (!loginData.gender) {
      loginData.gender = 0;
    }

    db.UserAPI.login(loginData, function(res) {
      console.log('登录成功:', res);

      self.globalData.isLoggedIn = true;
      self.globalData.userInfo = res.user;
      self.globalData.totalPoints = res.user.totalPoints || 0;
      self.globalData.todayPoints = res.user.todayPoints || 0;

      // 保存用户ID到本地
      wx.setStorageSync('userId', res.user._id);

      // 如果有伴侣信息
      if (res.partner) {
        self.globalData.partnerInfo = res.partner;
        wx.setStorageSync('partnerInfo', res.partner);
      }

      // 刷新用户数据
      self.refreshUserData();

    }, function(errMsg) {
      console.error('登录失败:', errMsg);

      // 登录失败，使用本地模式
      self.globalData.useCloud = false;
      self.initLocalData();
    });
  },

  /**
   * 刷新用户数据
   */
  refreshUserData: function() {
    var self = this;

    if (!self.globalData.useCloud) {
      return;
    }

    db.UserAPI.getUserInfo(function(res) {
      self.globalData.userInfo = res.user;
      self.globalData.totalPoints = res.user.totalPoints || 0;
      self.globalData.todayPoints = res.user.todayPoints || 0;

      if (res.partner) {
        self.globalData.partnerInfo = res.partner;
        wx.setStorageSync('partnerInfo', res.partner);
      }

      wx.setStorageSync('userInfo', res.user);
    });
  },

  /**
   * 初始化本地数据（降级方案）
   */
  initLocalData: function() {
    // 如果是首次使用，初始化默认数据
    var isFirstLaunch = !wx.getStorageSync('hasLaunched');

    if (isFirstLaunch) {
      // 设置首次启动标记
      wx.setStorageSync('hasLaunched', true);

      // 初始化默认积分
      wx.setStorageSync('totalPoints', 0);

      // 初始化打卡记录
      wx.setStorageSync('checkinRecords', []);

      // 初始化成长树任务
      wx.setStorageSync('emotionNodes', []);
      wx.setStorageSync('techNodes', []);

      // 初始化兑换记录
      wx.setStorageSync('redeemRecords', []);

      console.log('噜噜成长中心本地数据初始化完成！');
    } else {
      // 从本地加载数据
      var userInfo = wx.getStorageSync('userInfo');
      if (userInfo) {
        this.globalData.userInfo = userInfo;
      }

      var totalPoints = wx.getStorageSync('totalPoints');
      if (totalPoints) {
        this.globalData.totalPoints = totalPoints;
      }

      var coupleInfo = wx.getStorageSync('coupleInfo');
      if (coupleInfo) {
        this.globalData.coupleInfo = coupleInfo;
      }
    }
  },

  /**
   * 更新积分（兼容本地和云端）
   * @param {number} points - 积分变化量（正数为增加，负数为减少）
   */
  updatePoints: function(points) {
    var self = this;
    var currentPoints = self.globalData.totalPoints || 0;
    var newPoints = Math.max(0, currentPoints + points);

    if (self.globalData.useCloud) {
      // 云端更新
      db.UserAPI.updatePoints(points, 'checkin', '完成打卡', '', function(res) {
        self.globalData.totalPoints = res.newPoints;
        wx.setStorageSync('totalPoints', res.newPoints);
      }, function(err) {
        // 云端失败，使用本地
        self.updateLocalPoints(points);
      });
    } else {
      // 本地更新
      return self.updateLocalPoints(points);
    }

    return newPoints;
  },

  /**
   * 本地更新积分（降级方案）
   */
  updateLocalPoints: function(points) {
    var currentPoints = this.globalData.totalPoints || 0;
    var newPoints = Math.max(0, currentPoints + points);

    this.globalData.totalPoints = newPoints;
    wx.setStorageSync('totalPoints', newPoints);

    return newPoints;
  },

  /**
   * 保存情绪
   */
  saveMood: function(mood, note) {
    var self = this;

    if (self.globalData.useCloud) {
      db.UserAPI.saveMood(mood, note, function() {
        console.log('情绪保存成功');
      }, function(err) {
        console.error('情绪保存失败:', err);
        // 保存到本地
        wx.setStorageSync('todayMood', { mood: mood, note: note });
      });
    } else {
      // 本地保存
      wx.setStorageSync('todayMood', { mood: mood, note: note });
    }
  },

  /**
   * 获取今日情绪
   */
  getTodayMood: function(callback) {
    var self = this;

    if (self.globalData.useCloud) {
      db.UserAPI.getTodayMood(function(res) {
        callback(res);
      }, function(err) {
        // 从本地获取
        var mood = wx.getStorageSync('todayMood');
        callback(mood);
      });
    } else {
      // 从本地获取
      var mood = wx.getStorageSync('todayMood');
      callback(mood);
    }
  },

  /**
   * 生命周期函数--监听小程序显示
   */
  onShow: function() {
    // 刷新用户数据
    if (this.globalData.isLoggedIn && this.globalData.useCloud) {
      this.refreshUserData();
    }
  },

  /**
   * 生命周期函数--监听小程序隐藏
   */
  onHide: function() {
    // 可以在这里处理进入后台的逻辑
  }
});
