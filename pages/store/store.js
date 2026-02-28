// pages/store/store.js
var db = require('../../utils/db.js');

Page({
  data: {
    totalPoints: 0,
    products: [],
    redeemRecords: [],
    coupons: [],
    showCouponModal: false,
    currentCoupon: null
  },

  // 本地商品列表（降级使用）
  localStoreProducts: [
    { id: 1, name: '奶茶券', icon: '🧋', points: 50, description: '兑换一杯奶茶' },
    { id: 2, name: '免做家务券', icon: '🧹', points: 100, description: '免除一次家务' },
    { id: 3, name: '饭票券', icon: '🍜', points: 100, description: '对方做一顿饭' },
    { id: 4, name: '按摩券', icon: '💆', points: 150, description: '享受30分钟按摩' },
    { id: 5, name: '做饭券', icon: '🎫', points: 150, description: '让对方答应一个要求' }
  ],

  onLoad: function() {
    this.loadStoreData();
  },

  onShow: function() {
    this.loadStoreData();
  },

  /**
   * 加载商城数据
   */
  loadStoreData: function() {
    var self = this;
    var app = getApp();

    // 获取当前积分
    var totalPoints = app.globalData.totalPoints || wx.getStorageSync('totalPoints') || 0;

    if (app.globalData.useCloud) {
      // 从云端加载
      self.loadCloudStoreData(totalPoints);
    } else {
      // 从本地加载
      self.loadLocalStoreData(totalPoints);
    }
  },

  /**
   * 从云端加载商城数据
   */
  loadCloudStoreData: function(totalPoints) {
    var self = this;

    // 加载商品列表
    db.StoreAPI.getStoreItems(null, function(res) {
      var products = res.items || [];

      // 检查每个商品是否可兑换
      products = products.map(function(item) {
        return {
          _id: item._id,
          id: item._id,
          name: item.name,
          icon: item.icon,
          points: item.points,
          description: item.description,
          canRedeem: totalPoints >= item.points
        };
      });

      self.setData({
        products: products,
        totalPoints: totalPoints
      });
    }, function(err) {
      console.error('加载商品失败:', err);
      // 降级使用本地商品
      self.loadLocalStoreData(totalPoints);
    });

    // 加载兑换记录
    db.StoreAPI.getMyRedemptions(function(res) {
      var records = res.records || [];

      // 分离未使用的券和已使用的记录
      var coupons = [];
      var redeemRecords = [];

      for (var i = 0; i < records.length; i++) {
        var record = records[i];
        if (record.status === 'pending') {
          coupons.push({
            _id: record._id,
            id: record._id,
            name: record.itemName,
            icon: '🎫',
            points: record.itemPoints,
            description: record.note || record.itemName,
            code: record.couponCode,
            date: new Date(record.redeemTime).toLocaleDateString('zh-CN'),
            used: false,
            recordId: record._id
          });
        } else {
          redeemRecords.push({
            _id: record._id,
            id: record._id,
            name: record.itemName,
            icon: '🎫',
            points: record.itemPoints,
            description: record.itemName,
            code: record.couponCode,
            date: new Date(record.redeemTime).toLocaleDateString('zh-CN')
          });
        }
      }

      self.setData({
        coupons: coupons,
        redeemRecords: redeemRecords
      });
    }, function(err) {
      console.error('加载兑换记录失败:', err);
      // 降级使用本地数据
      self.loadLocalRedeemData();
    });
  },

  /**
   * 从本地加载商城数据
   */
  loadLocalStoreData: function(totalPoints) {
    var self = this;

    // 检查每个商品是否可兑换
    var products = self.localStoreProducts.map(function(item) {
      return {
        id: item.id,
        name: item.name,
        icon: item.icon,
        points: item.points,
        description: item.description,
        canRedeem: totalPoints >= item.points
      };
    });

    self.setData({
      products: products,
      totalPoints: totalPoints
    });

    // 加载本地兑换记录
    self.loadLocalRedeemData();
  },

  /**
   * 从本地加载兑换记录
   */
  loadLocalRedeemData: function() {
    var self = this;

    var redeemRecords = wx.getStorageSync('redeemRecords') || [];
    var coupons = wx.getStorageSync('coupons') || [];

    self.setData({
      redeemRecords: redeemRecords,
      coupons: coupons
    });
  },

  /**
   * 显示商品详情
   */
  showProductDetail: function(e) {
    var product = e.currentTarget.dataset.product;

    if (!product.canRedeem) {
      wx.showToast({
        title: '积分不足哦~',
        icon: 'none'
      });
      return;
    }

    var self = this;
    wx.showModal({
      title: product.name,
      content: '确定要兑换「' + product.name + '」吗？\n消耗 ' + product.points + ' 积分',
      confirmText: '兑换',
      cancelText: '取消',
      success: function(res) {
        if (res.confirm) {
          self.redeemProduct(product);
        }
      }
    });
  },

  /**
   * 兑换商品
   */
  redeemProduct: function(product) {
    var self = this;
    var app = getApp();

    if (app.globalData.useCloud) {
      // 云端兑换
      db.StoreAPI.redeemItem(product._id || product.id, '', function(res) {
        console.log('兑换成功:', res);

        // 更新积分
        app.globalData.totalPoints = res.newPoints;
        wx.setStorageSync('totalPoints', res.newPoints);

        self.setData({
          totalPoints: res.newPoints
        });

        // 显示兑换成功
        wx.showModal({
          title: '🎉 兑换成功！',
          content: '已为你生成电子兑换券\n券号: ' + res.couponCode + '\n\n可以在"我的兑换券"中查看',
          showCancel: false,
          confirmText: '去查看',
          success: function() {
            self.loadStoreData();
          }
        });

        wx.vibrateShort();
      }, function(err) {
        console.error('兑换失败:', err);
        // 降级使用本地兑换
        self.redeemLocalProduct(product);
      });
    } else {
      // 本地兑换
      self.redeemLocalProduct(product);
    }
  },

  /**
   * 本地兑换商品
   */
  redeemLocalProduct: function(product) {
    var self = this;
    var app = getApp();

    // 扣除积分
    var newPoints = app.updatePoints(-product.points);
    wx.setStorageSync('totalPoints', newPoints);

    // 生成兑换券码
    var code = self.generateCouponCode();

    // 创建兑换券
    var coupon = {
      id: Date.now(),
      name: product.name,
      icon: product.icon,
      points: product.points,
      description: product.description,
      code: code,
      date: new Date().toLocaleDateString('zh-CN'),
      used: false
    };

    // 保存兑换券
    var coupons = wx.getStorageSync('coupons') || [];
    coupons.unshift(coupon);
    wx.setStorageSync('coupons', coupons);

    // 保存兑换记录
    var record = {
      id: Date.now(),
      name: product.name,
      icon: product.icon,
      points: product.points,
      description: product.description,
      code: code,
      date: new Date().toLocaleDateString('zh-CN')
    };

    var redeemRecords = wx.getStorageSync('redeemRecords') || [];
    redeemRecords.unshift(record);
    wx.setStorageSync('redeemRecords', redeemRecords);

    // 更新页面数据
    self.setData({
      totalPoints: newPoints,
      redeemRecords: redeemRecords,
      coupons: coupons
    });

    // 显示兑换成功
    wx.showModal({
      title: '🎉 兑换成功！',
      content: '已为你生成电子兑换券\n券号: NO.' + code + '\n\n可以在"我的兑换券"中查看并保存图片',
      showCancel: false,
      confirmText: '去查看',
      success: function() {
        // 滚动到券区域
        wx.pageScrollTo({
          selector: '.store__coupons',
          duration: 300
        });
      }
    });

    wx.vibrateShort();
  },

  /**
   * 使用兑换券
   */
  useCoupon: function(e) {
    var coupon = e.currentTarget.dataset.coupon;
    var self = this;
    var app = getApp();

    wx.showModal({
      title: '使用兑换券',
      content: '确定要使用「' + coupon.name + '」吗？',
      confirmText: '确定使用',
      confirmColor: '#8EAC65',
      success: function(res) {
        if (res.confirm) {
          if (app.globalData.useCloud && coupon.recordId) {
            // 云端使用
            db.StoreAPI.useCoupon(coupon.recordId, function() {
              wx.showToast({
                title: '已使用~',
                icon: 'success'
              });
              self.loadStoreData();
            }, function(err) {
              console.error('使用失败:', err);
              // 降级使用本地
              self.useLocalCoupon(coupon);
            });
          } else {
            // 本地使用
            self.useLocalCoupon(coupon);
          }
        }
      }
    });
  },

  /**
   * 本地使用兑换券
   */
  useLocalCoupon: function(coupon) {
    var coupons = wx.getStorageSync('coupons') || [];
    var updatedCoupons = [];

    for (var i = 0; i < coupons.length; i++) {
      if (coupons[i].id === coupon.id) {
        coupons[i].used = true;
      }
      if (!coupons[i].used) {
        updatedCoupons.push(coupons[i]);
      }
    }

    wx.setStorageSync('coupons', updatedCoupons);

    wx.showToast({
      title: '已使用~',
      icon: 'success'
    });

    this.setData({
      coupons: updatedCoupons
    });
  },

  /**
   * 显示兑换券详情
   */
  showCouponDetail: function(e) {
    var coupon = e.currentTarget.dataset.coupon;
    this.setData({
      currentCoupon: coupon,
      showCouponModal: true
    });
  },

  /**
   * 关闭兑换券弹窗
   */
  hideCouponModal: function() {
    this.setData({
      showCouponModal: false,
      currentCoupon: null
    });
  },

  /**
   * 保存兑换券图片
   */
  saveCouponImage: function() {
    var self = this;
    var coupon = self.data.currentCoupon;

    if (!coupon) {
      return;
    }

    wx.showLoading({
      title: '生成中...'
    });

    // TODO: 使用 Canvas 生成优惠券图片
    // 这里简化处理，直接提示用户截图

    wx.hideLoading();

    wx.showModal({
      title: '保存提示',
      content: '请截图保存此优惠券\n\n券号: NO.' + coupon.code + '\n商品: ' + coupon.name,
      showCancel: false,
      confirmText: '我知道了'
    });
  },

  /**
   * 生成兑换券码
   */
  generateCouponCode: function() {
    var timestamp = Date.now().toString(36).toUpperCase();
    var random = Math.random().toString(36).substr(2, 4).toUpperCase();
    return timestamp + random;
  }
});
