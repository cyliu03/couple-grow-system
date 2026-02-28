// pages/trees/trees.js
var db = require('../../utils/db.js');

Page({
  data: {
    currentTree: 'emotion',
    emotionNodes: [],
    techNodes: [],
    emotionUnlocked: 0,
    emotionTotal: 0,
    techUnlocked: 0,
    techTotal: 0,
    showTaskModal: false,
    newTask: {
      title: '',
      description: '',
      points: 10,
      icon: ''
    },
    // 默认任务（用于本地模式）
    defaultEmotionNodes: [
      { id: 1, title: '初次相遇', description: '我们第一次见面的日子', icon: '💫', points: 50, completed: false, isCustom: false },
      { id: 2, title: '第一次牵手', description: '手心传来的温度', icon: '🤝', points: 30, completed: false, isCustom: false },
      { id: 3, title: '一起看电影', description: '在电影院度过的甜蜜时光', icon: '🎬', points: 20, completed: false, isCustom: false },
      { id: 4, title: '一起去旅行', description: '共同探索世界的美好', icon: '✈️', points: 100, completed: false, isCustom: false },
      { id: 5, title: '第一次说爱你', description: '鼓起勇气的那个瞬间', icon: '💕', points: 50, completed: false, isCustom: false },
      { id: 6, title: '一起做饭', description: '厨房里的欢声笑语', icon: '🍳', points: 20, completed: false, isCustom: false },
      { id: 7, title: '第一次争吵后和好', description: '学会理解和包容', icon: '🤝', points: 30, completed: false, isCustom: false },
      { id: 8, title: '一起过生日', description: '为对方庆祝特别的日子', icon: '🎂', points: 40, completed: false, isCustom: false },
      { id: 9, title: '交换礼物', description: '用心准备的惊喜', icon: '🎁', points: 30, completed: false, isCustom: false },
      { id: 10, title: '一起看日出/日落', description: '分享美好时刻', icon: '🌅', points: 20, completed: false, isCustom: false },
      { id: 11, title: '一起逛游乐园', description: '像孩子一样快乐玩耍', icon: '🎡', points: 50, completed: false, isCustom: false },
      { id: 12, title: '一起养宠物', description: '共同照顾一个小生命', icon: '🐱', points: 100, completed: false, isCustom: false }
    ],
    defaultTechNodes: [
      { id: 101, title: '早起达人', description: '连续7天7点前起床', icon: '🌅', points: 50, completed: false, isCustom: false },
      { id: 102, title: '阅读爱好者', description: '累计阅读1000分钟', icon: '📚', points: 80, completed: false, isCustom: false },
      { id: 103, title: '写作达人', description: '完成第一篇文章', icon: '✍️', points: 60, completed: false, isCustom: false },
      { id: 104, title: '技能升级', description: '掌握一项新技能', icon: '💡', points: 100, completed: false, isCustom: false },
      { id: 105, title: '健身达人', description: '连续运动30天', icon: '🏃', points: 100, completed: false, isCustom: false },
      { id: 106, title: '外语突破', description: '掌握1000个单词', icon: '🗣️', points: 80, completed: false, isCustom: false },
      { id: 107, title: '考证成功', description: '获得一项专业证书', icon: '🎓', points: 150, completed: false, isCustom: false },
      { id: 108, title: '理财入门', description: '建立自己的理财计划', icon: '💰', points: 60, completed: false, isCustom: false },
      { id: 109, title: '学会烹饪', description: '掌握10道拿手菜', icon: '🍳', points: 50, completed: false, isCustom: false },
      { id: 110, title: '时间管理', description: '坚持使用计划表30天', icon: '📅', points: 40, completed: false, isCustom: false },
      { id: 111, title: '学会剪辑', description: '完成第一个视频作品', icon: '🎬', points: 80, completed: false, isCustom: false },
      { id: 112, title: '公开演讲', description: '完成一次公开分享', icon: '🎤', points: 100, completed: false, isCustom: false }
    ]
  },

  // 默认情感树图标
  emotionIcons: ['💑', '🍽️', '🎬', '🎡', '🎠', '🏖️', '🎄', '🎂', '💐', '🎁', '💌', '🌹', '🍕', '🚗', '✈️', '🌅', '🎭', '🎪', '🏰', '🗼', '🎢', '🏊', '⛷️', '🎿'],

  // 默认科技树图标
  techIcons: ['📚', '✍️', '🎓', '💡', '🏆', '🎯', '📖', '✏️', '🖥️', '🔬', '🎨', '🎵', '📐', '🧮', '🗣️', '💰', '📊', '🔧', '⚙️', '🚀', '🛰️', '🔭', '📡', '🤖'],

  onLoad: function() {
    console.log('=== 成长树页面 onLoad ===');
    this.loadTreeData();
  },

  onShow: function() {
    console.log('=== 成长树页面 onShow ===');
    this.loadTreeData();
  },

  /**
   * 加载树节点数据
   */
  loadTreeData: function() {
    console.log('加载树数据');
    var self = this;
    var app = getApp();

    if (app.globalData.useCloud) {
      // 从云端加载
      self.loadCloudTreeData();
    } else {
      // 从本地加载
      self.loadLocalTreeData();
    }
  },

  /**
   * 从云端加载树数据
   */
  loadCloudTreeData: function() {
    var self = this;

    // 加载情感树
    db.TaskAPI.getTreeTasks('emotion', function(res) {
      var emotionNodes = res.tasks || [];

      // 如果没有数据，初始化默认任务
      if (emotionNodes.length === 0) {
        self.initDefaultTreeTasks('emotion');
      } else {
        var emotionCompleted = 0;
        for (var i = 0; i < emotionNodes.length; i++) {
          if (emotionNodes[i].completed) {
            emotionCompleted++;
          }
        }

        self.setData({
          emotionNodes: emotionNodes,
          emotionUnlocked: emotionCompleted,
          emotionTotal: emotionNodes.length
        });
      }
    }, function(err) {
      console.error('加载情感树失败:', err);
      // 降级使用本地
      self.loadLocalTreeData();
    });

    // 加载科技树
    db.TaskAPI.getTreeTasks('tech', function(res) {
      var techNodes = res.tasks || [];

      if (techNodes.length === 0) {
        self.initDefaultTreeTasks('tech');
      } else {
        var techCompleted = 0;
        for (var i = 0; i < techNodes.length; i++) {
          if (techNodes[i].completed) {
            techCompleted++;
          }
        }

        self.setData({
          techNodes: techNodes,
          techUnlocked: techCompleted,
          techTotal: techNodes.length
        });
      }
    }, function(err) {
      console.error('加载科技树失败:', err);
    });

    // 设置默认图标
    var icons = self.data.currentTree === 'emotion' ? self.emotionIcons : self.techIcons;
    var defaultIcon = icons && icons.length > 0 ? icons[0] : '📝';
    self.setData({
      'newTask.icon': defaultIcon
    });
  },

  /**
   * 初始化默认树任务到云端
   */
  initDefaultTreeTasks: function(treeType) {
    var self = this;
    var defaultNodes = treeType === 'emotion' ? self.data.defaultEmotionNodes : self.data.defaultTechNodes;

    console.log('初始化默认' + (treeType === 'emotion' ? '情感' : '科技') + '树任务');

    // 批量添加默认任务
    var count = 0;
    for (var i = 0; i < defaultNodes.length; i++) {
      var node = defaultNodes[i];
      var taskData = {
        treeType: treeType,
        title: node.title,
        description: node.description,
        icon: node.icon,
        points: node.points
      };

      db.TaskAPI.addTreeTask(taskData, function() {
        count++;
        if (count === defaultNodes.length) {
          console.log('默认任务初始化完成');
          self.loadTreeData();
        }
      }, function(err) {
        console.error('添加默认任务失败:', err);
        count++;
      });
    }
  },

  /**
   * 从本地加载树数据
   */
  loadLocalTreeData: function() {
    var self = this;

    // 加载情感树
    var emotionNodes = wx.getStorageSync('emotionNodes') || [];
    if (emotionNodes.length === 0) {
      emotionNodes = self.data.defaultEmotionNodes;
      wx.setStorageSync('emotionNodes', emotionNodes);
    }

    // 加载科技树
    var techNodes = wx.getStorageSync('techNodes') || [];
    if (techNodes.length === 0) {
      techNodes = self.data.defaultTechNodes;
      wx.setStorageSync('techNodes', techNodes);
    }

    // 计算完成进度
    var emotionCompleted = 0;
    for (var i = 0; i < emotionNodes.length; i++) {
      if (emotionNodes[i].completed) {
        emotionCompleted++;
      }
    }

    var techCompleted = 0;
    for (var i = 0; i < techNodes.length; i++) {
      if (techNodes[i].completed) {
        techCompleted++;
      }
    }

    var icons = self.data.currentTree === 'emotion' ? self.emotionIcons : self.techIcons;
    var defaultIcon = icons && icons.length > 0 ? icons[0] : '📝';

    self.setData({
      emotionNodes: emotionNodes,
      techNodes: techNodes,
      emotionUnlocked: emotionCompleted,
      emotionTotal: emotionNodes.length,
      techUnlocked: techCompleted,
      techTotal: techNodes.length,
      'newTask.icon': defaultIcon
    });

    console.log('本地树数据加载完成:', {
      emotionNodes: emotionNodes.length,
      techNodes: techNodes.length,
      emotionCompleted: emotionCompleted,
      techCompleted: techCompleted
    });
  },

  /**
   * 切换树类型
   */
  switchTree: function(e) {
    var tree = e.currentTarget.dataset.tree;
    console.log('切换树类型:', tree);
    var icons = tree === 'emotion' ? this.emotionIcons : this.techIcons;
    var defaultIcon = icons && icons.length > 0 ? icons[0] : '📝';
    this.setData({
      currentTree: tree,
      'newTask.icon': defaultIcon
    });
  },

  /**
   * 显示添加任务弹窗
   */
  showAddTaskModal: function() {
    console.log('显示添加任务弹窗');
    var icons = this.data.currentTree === 'emotion' ? this.emotionIcons : this.techIcons;
    var defaultIcon = icons && icons.length > 0 ? icons[0] : '📝';
    this.setData({
      showTaskModal: true,
      newTask: {
        title: '',
        description: '',
        points: 10,
        icon: defaultIcon
      }
    });
  },

  /**
   * 隐藏任务弹窗
   */
  hideTaskModal: function() {
    this.setData({
      showTaskModal: false
    });
  },

  /**
   * 阻止事件冒泡
   */
  stopPropagation: function() {
    // 阻止事件冒泡
  },

  /**
   * 任务标题输入
   */
  onTaskTitleInput: function(e) {
    this.setData({
      'newTask.title': e.detail.value
    });
  },

  /**
   * 任务描述输入
   */
  onTaskDescInput: function(e) {
    this.setData({
      'newTask.description': e.detail.value
    });
  },

  /**
   * 任务积分输入
   */
  onTaskPointsInput: function(e) {
    this.setData({
      'newTask.points': parseInt(e.detail.value) || 10
    });
  },

  /**
   * 选择图标
   */
  selectIcon: function(e) {
    var icon = e.currentTarget.dataset.icon;
    console.log('选择图标:', icon);
    this.setData({
      'newTask.icon': icon
    });
  },

  /**
   * 添加任务
   */
  addTask: function() {
    var self = this;
    var currentTree = self.data.currentTree;
    var newTask = self.data.newTask;
    var app = getApp();

    if (!newTask.title.trim()) {
      wx.showToast({
        title: '请输入任务内容',
        icon: 'none'
      });
      return;
    }

    var taskData = {
      treeType: currentTree,
      title: newTask.title,
      description: newTask.description,
      points: newTask.points,
      icon: newTask.icon
    };

    if (app.globalData.useCloud) {
      // 添加到云端
      db.TaskAPI.addTreeTask(taskData, function(res) {
        console.log('添加云端任务成功:', res);
        self.hideTaskModal();
        self.loadTreeData();
        wx.showToast({
          title: '添加成功~',
          icon: 'success'
        });
        wx.vibrateShort();
      }, function(err) {
        console.error('添加云端任务失败:', err);
        // 降级使用本地添加
        self.addLocalTreeTask(currentTree, taskData);
      });
    } else {
      // 添加到本地
      self.addLocalTreeTask(currentTree, taskData);
    }
  },

  /**
   * 添加本地树任务
   */
  addLocalTreeTask: function(treeType, taskData) {
    var self = this;

    var task = {
      id: Date.now(),
      treeType: treeType,
      title: taskData.title,
      description: taskData.description,
      points: taskData.points,
      icon: taskData.icon,
      completed: false,
      isCustom: true,
      createTime: Date.now()
    };

    var storageKey = treeType === 'emotion' ? 'emotionNodes' : 'techNodes';
    var nodes = wx.getStorageSync(storageKey) || [];
    nodes.push(task);
    wx.setStorageSync(storageKey, nodes);

    console.log('添加本地任务成功:', task);

    self.hideTaskModal();
    self.loadTreeData();

    wx.showToast({
      title: '添加成功~',
      icon: 'success'
    });

    wx.vibrateShort();
  },

  /**
   * 切换任务完成状态
   */
  toggleTreeNode: function(e) {
    var node = e.currentTarget.dataset.node;
    var type = e.currentTarget.dataset.type;
    console.log('切换任务状态:', node);

    var self = this;
    var app = getApp();

    if (node.completed) {
      wx.showToast({
        title: '已完成啦~',
        icon: 'none'
      });
      return;
    }

    if (app.globalData.useCloud) {
      // 云端切换
      var taskId = node._id || String(node.id);
      db.TaskAPI.toggleTreeTask(taskId, function(res) {
        console.log('云端任务切换成功:', res);
        self.handleTreeNodeComplete(node, type, res.newPoints, res.earnedPoints);
      }, function(err) {
        console.error('云端任务切换失败:', err);
        // 降级使用本地
        self.toggleLocalTreeNode(node, type);
      });
    } else {
      // 本地切换
      self.toggleLocalTreeNode(node, type);
    }
  },

  /**
   * 本地切换树任务
   */
  toggleLocalTreeNode: function(node, type) {
    var self = this;
    var app = getApp();

    var storageKey = type === 'emotion' ? 'emotionNodes' : 'techNodes';
    var nodes = self.data[type === 'emotion' ? 'emotionNodes' : 'techNodes'];
    var index = -1;

    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].id === node.id) {
        index = i;
        break;
      }
    }

    if (index !== -1) {
      // 完成任务，增加积分
      var newPoints = app.updatePoints(nodes[index].points);
      app.globalData.totalPoints = newPoints;
      wx.setStorageSync('totalPoints', newPoints);

      // 保存打卡记录
      var records = wx.getStorageSync('checkinRecords') || [];
      records.push({
        id: nodes[index].id,
        title: nodes[index].title,
        description: nodes[index].description,
        icon: nodes[index].icon,
        points: nodes[index].points,
        date: new Date().toLocaleDateString('zh-CN'),
        timestamp: Date.now(),
        type: 'tree',
        treeType: type
      });
      wx.setStorageSync('checkinRecords', records);

      // 保存完成日期
      nodes[index].completedDate = new Date().toLocaleDateString('zh-CN');
      nodes[index].completed = true;
      wx.setStorageSync(storageKey, nodes);

      // 更新数据
      if (type === 'emotion') {
        self.setData({
          emotionNodes: nodes,
          emotionUnlocked: self.data.emotionUnlocked + 1
        });
      } else {
        self.setData({
          techNodes: nodes,
          techUnlocked: self.data.techUnlocked + 1
        });
      }

      wx.showToast({
        title: '积分 +' + nodes[index].points + ' 🍊',
        icon: 'none',
        duration: 2000
      });

      console.log('任务完成，积分:', newPoints);
      wx.vibrateShort();
    }
  },

  /**
   * 处理树任务完成
   */
  handleTreeNodeComplete: function(node, type, newPoints, earnedPoints) {
    var self = this;

    // 刷新数据
    self.loadTreeData();

    wx.showToast({
      title: '积分 +' + earnedPoints + ' 🍊',
      icon: 'none',
      duration: 2000
    });

    wx.vibrateShort();
  },

  /**
   * 删除任务
   */
  deleteTreeNode: function(e) {
    var id = e.currentTarget.dataset.id;
    var type = e.currentTarget.dataset.type;
    var self = this;
    var app = getApp();

    // 找到任务
    var nodesField = type === 'emotion' ? 'emotionNodes' : 'techNodes';
    var nodes = self.data[nodesField];
    var task = null;
    var taskId = null;

    for (var i = 0; i < nodes.length; i++) {
      if (String(nodes[i]._id) === String(id) || String(nodes[i].id) === String(id)) {
        task = nodes[i];
        taskId = nodes[i]._id || String(nodes[i].id);
        break;
      }
    }

    if (!task) {
      wx.showToast({
        title: '任务不存在',
        icon: 'none'
      });
      return;
    }

    // 默认任务不能删除
    if (!task.isCustom) {
      wx.showToast({
        title: '默认任务不能删除',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个任务吗？',
      confirmText: '删除',
      confirmColor: '#F4B5A1',
      success: function(res) {
        if (res.confirm) {
          if (app.globalData.useCloud) {
            // 云端删除
            db.TaskAPI.deleteTreeTask(taskId, function() {
              console.log('云端删除成功');
              self.loadTreeData();
              wx.showToast({
                title: '已删除',
                icon: 'success'
              });
            }, function(err) {
              console.error('云端删除失败:', err);
              // 降级使用本地删除
              self.deleteLocalTreeNode(id, type);
            });
          } else {
            // 本地删除
            self.deleteLocalTreeNode(id, type);
          }
        }
      }
    });
  },

  /**
   * 本地删除树任务
   */
  deleteLocalTreeNode: function(id, type) {
    var self = this;

    var storageKey = type === 'emotion' ? 'emotionNodes' : 'techNodes';
    var nodesField = type === 'emotion' ? 'emotionNodes' : 'techNodes';
    var nodes = self.data[nodesField];
    var newNodes = [];

    for (var i = 0; i < nodes.length; i++) {
      if (String(nodes[i].id) !== String(id)) {
        newNodes.push(nodes[i]);
      }
    }

    wx.setStorageSync(storageKey, newNodes);

    console.log('删除任务成功:', id);

    // 更新数据
    if (type === 'emotion') {
      var completed = 0;
      for (var j = 0; j < newNodes.length; j++) {
        if (newNodes[j].completed) {
          completed++;
        }
      }
      self.setData({
        emotionNodes: newNodes,
        emotionUnlocked: completed,
        emotionTotal: newNodes.length
      });
    } else {
      var completed = 0;
      for (var j = 0; j < newNodes.length; j++) {
        if (newNodes[j].completed) {
          completed++;
        }
      }
      self.setData({
        techNodes: newNodes,
        techUnlocked: completed,
        techTotal: newNodes.length
      });
    }

    wx.showToast({
      title: '已删除',
      icon: 'success'
    });
  }
});
