/**
 * 数据库 API 封装
 * Database API Wrapper for 噜噜成长中心
 *
 * 提供统一的数据库访问接口
 */

// 云数据库集合名称
const COLLECTIONS = {
  USERS: 'users',
  CHECKIN_RECORDS: 'checkin_records',
  TREE_TASKS: 'tree_tasks',
  POINT_RECORDS: 'point_records',
  REDEMPTION_RECORDS: 'redemption_records',
  STORE_ITEMS: 'store_items',
  MOOD_RECORDS: 'mood_records',
  SYSTEM_CONFIG: 'system_config'
};

/**
 * 调用云函数
 * @param {string} name - 云函数名称
 * @param {string} action - 操作类型
 * @param {object} data - 传递的数据
 * @param {function} success - 成功回调
 * @param {function} fail - 失败回调
 */
function callCloudFunction(name, action, data, success, fail) {
  console.log('调用云函数:', name, action, data);

  wx.cloud.callFunction({
    name: name,
    data: {
      action: action,
      data: data
    }
  }).then(function(res) {
    console.log('云函数返回:', res);
    if (res.result.success) {
      if (success) {
        success(res.result.data);
      }
    } else {
      if (fail) {
        fail(res.result.errMsg);
      } else {
        wx.showToast({
          title: res.result.errMsg || '操作失败',
          icon: 'none'
        });
      }
    }
  }).catch(function(err) {
    console.error('云函数调用失败:', err);
    if (fail) {
      fail(err.errMsg || err.message || '网络错误');
    } else {
      wx.showToast({
        title: '网络错误，请重试',
        icon: 'none'
      });
    }
  });
}

// ==================== 用户相关 ====================

var UserAPI = {
  /**
   * 用户登录/注册
   * @param {object} userInfo - 用户信息 { nickname, avatarUrl, gender }
   */
  login: function(userInfo, success, fail) {
    callCloudFunction('user', 'login', userInfo, success, fail);
  },

  /**
   * 获取用户信息
   */
  getUserInfo: function(success, fail) {
    callCloudFunction('user', 'getUserInfo', {}, success, fail);
  },

  /**
   * 更新用户信息
   * @param {object} data - 更新数据
   */
  updateUserInfo: function(data, success, fail) {
    callCloudFunction('user', 'updateUserInfo', data, success, fail);
  },

  /**
   * 绑定伴侣
   * @param {string} partnerOpenid - 伴侣的 openid
   */
  bindPartner: function(partnerOpenid, success, fail) {
    callCloudFunction('user', 'bindPartner', { partnerOpenid: partnerOpenid }, success, fail);
  },

  /**
   * 更新积分
   * @param {number} points - 积分变化（正负）
   * @param {string} type - 类型
   * @param {string} description - 描述
   * @param {string} relatedId - 关联ID
   */
  updatePoints: function(points, type, description, relatedId, success, fail) {
    callCloudFunction('user', 'updatePoints', {
      points: points,
      type: type,
      description: description,
      relatedId: relatedId
    }, success, fail);
  },

  /**
   * 获取积分
   */
  getPoints: function(success, fail) {
    callCloudFunction('user', 'getPoints', {}, success, fail);
  },

  /**
   * 保存情绪
   * @param {string} mood - 情绪类型
   * @param {string} note - 备注
   */
  saveMood: function(mood, note, success, fail) {
    callCloudFunction('user', 'saveMood', {
      mood: mood,
      note: note
    }, success, fail);
  },

  /**
   * 获取今日情绪
   */
  getTodayMood: function(success, fail) {
    callCloudFunction('user', 'getTodayMood', {}, success, fail);
  }
};

// ==================== 打卡相关 ====================

var CheckinAPI = {
  /**
   * 获取每日任务配置
   * @param {string} category - 分类（可选）
   */
  getDailyTasks: function(category, success, fail) {
    callCloudFunction('checkin', 'getDailyTasks', {
      category: category
    }, success, fail);
  },

  /**
   * 完成打卡
   * @param {object} data - 打卡数据
   */
  completeCheckin: function(data, success, fail) {
    callCloudFunction('checkin', 'completeCheckin', data, success, fail);
  },

  /**
   * 获取今日打卡记录
   */
  getTodayRecords: function(success, fail) {
    callCloudFunction('checkin', 'getTodayRecords', {}, success, fail);
  },

  /**
   * 获取分类进度
   */
  getCategoryProgress: function(success, fail) {
    callCloudFunction('checkin', 'getCategoryProgress', {}, success, fail);
  },

  /**
   * 取消打卡
   * @param {string} recordId - 记录ID
   */
  cancelCheckin: function(recordId, success, fail) {
    callCloudFunction('checkin', 'cancelCheckin', { recordId: recordId }, success, fail);
  }
};

// ==================== 成长树任务相关 ====================

var TaskAPI = {
  /**
   * 添加成长树任务
   * @param {object} data - 任务数据
   */
  addTreeTask: function(data, success, fail) {
    callCloudFunction('tasks', 'addTreeTask', data, success, fail);
  },

  /**
   * 获取成长树任务
   * @param {string} treeType - 树类型 (emotion/tech)
   */
  getTreeTasks: function(treeType, success, fail) {
    callCloudFunction('tasks', 'getTreeTasks', { treeType: treeType }, success, fail);
  },

  /**
   * 切换成长树任务状态
   * @param {string} taskId - 任务ID
   */
  toggleTreeTask: function(taskId, success, fail) {
    callCloudFunction('tasks', 'toggleTreeTask', { taskId: taskId }, success, fail);
  },

  /**
   * 删除成长树任务
   * @param {string} taskId - 任务ID
   */
  deleteTreeTask: function(taskId, success, fail) {
    callCloudFunction('tasks', 'deleteTreeTask', { taskId: taskId }, success, fail);
  }
};

// ==================== 商城相关 ====================

var StoreAPI = {
  /**
   * 获取商城商品列表
   * @param {string} category - 分类（可选）
   */
  getStoreItems: function(category, success, fail) {
    callCloudFunction('store', 'getStoreItems', {
      category: category
    }, success, fail);
  },

  /**
   * 兑换商品
   * @param {string} itemId - 商品ID
   * @param {string} note - 备注
   */
  redeemItem: function(itemId, note, success, fail) {
    callCloudFunction('store', 'redeemItem', {
      itemId: itemId,
      note: note
    }, success, fail);
  },

  /**
   * 获取我的兑换记录
   */
  getMyRedemptions: function(success, fail) {
    callCloudFunction('store', 'getMyRedemptions', {}, success, fail);
  },

  /**
   * 使用优惠券
   * @param {string} recordId - 兑换记录ID
   */
  useCoupon: function(recordId, success, fail) {
    callCloudFunction('store', 'useCoupon', { recordId: recordId }, success, fail);
  },

  /**
   * 生成优惠券图片
   * @param {string} recordId - 兑换记录ID
   */
  generateCouponImage: function(recordId, success, fail) {
    callCloudFunction('store', 'generateCouponImage', { recordId: recordId }, success, fail);
  }
};

// ==================== 工具函数 ====================

/**
 * 格式化日期为 YYYY-MM-DD
 */
function formatDate(date) {
  if (!date) return '';
  var d = new Date(date);
  var year = d.getFullYear();
  var month = String(d.getMonth() + 1).padStart(2, '0');
  var day = String(d.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

/**
 * 格式化日期为中文格式
 */
function formatDateCN(date) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('zh-CN');
}

/**
 * 获取今天的日期字符串 YYYY-MM-DD
 */
function getTodayString() {
  return formatDate(new Date());
}

/**
 * 显示加载提示
 */
function showLoading(title) {
  wx.showLoading({
    title: title || '加载中...',
    mask: true
  });
}

/**
 * 隐藏加载提示
 */
function hideLoading() {
  wx.hideLoading();
}

/**
 * 显示成功提示
 */
function showSuccess(title) {
  wx.showToast({
    title: title || '操作成功',
    icon: 'success',
    duration: 2000
  });
}

/**
 * 显示错误提示
 */
function showError(title) {
  wx.showToast({
    title: title || '操作失败',
    icon: 'none',
    duration: 2000
  });
}

/**
 * 导出所有API
 */
module.exports = {
  COLLECTIONS: COLLECTIONS,
  UserAPI: UserAPI,
  CheckinAPI: CheckinAPI,
  TaskAPI: TaskAPI,
  StoreAPI: StoreAPI,
  formatDate: formatDate,
  formatDateCN: formatDateCN,
  getTodayString: getTodayString,
  showLoading: showLoading,
  hideLoading: hideLoading,
  showSuccess: showSuccess,
  showError: showError
};
