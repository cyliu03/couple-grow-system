// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();
const _ = db.command;

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const action = event.action;

  console.log('云函数 checkin 调用:', action, event);

  try {
    switch (action) {
      case 'getDailyTasks':
        return await getDailyTasks(wxContext, event.data);
      case 'completeCheckin':
        return await completeCheckin(wxContext, event.data);
      case 'getTodayRecords':
        return await getTodayRecords(wxContext);
      case 'getCategoryProgress':
        return await getCategoryProgress(wxContext);
      case 'cancelCheckin':
        return await cancelCheckin(wxContext, event.data);
      default:
        return {
          success: false,
          errMsg: '未知的操作类型'
        };
    }
  } catch (err) {
    console.error('云函数错误:', err);
    return {
      success: false,
      errMsg: err.message
    };
  }
};

// 获取每日任务配置
async function getDailyTasks(wxContext, data) {
  const { category } = data || {};

  // 从系统配置获取每日任务
  const configRes = await db.collection('system_config').where({
    key: 'daily_checkin_tasks'
  }).get();

  if (configRes.data.length === 0) {
    return {
      success: false,
      errMsg: '任务配置不存在'
    };
  }

  const allTasks = configRes.data[0].value;

  if (category) {
    // 返回指定分类的任务
    return {
      success: true,
      data: {
        tasks: allTasks[category] || []
      }
    };
  }

  // 返回所有分类的任务
  return {
    success: true,
    data: {
      tasks: allTasks
    }
  };
}

// 完成打卡
async function completeCheckin(wxContext, data) {
  const { openid } = wxContext;
  const { taskId, taskType, category, title, description, icon, points, treeType } = data;

  // 获取用户
  const userRes = await db.collection('users').where({
    openid: openid
  }).get();

  if (userRes.data.length === 0) {
    return {
      success: false,
      errMsg: '用户不存在'
    };
  }

  const userId = userRes.data[0]._id;
  const today = new Date().toISOString().split('T')[0];

  // 检查今日是否已打卡
  const existingRes = await db.collection('checkin_records').where({
    userId: userId,
    taskId: taskId,
    checkinDate: today
  }).get();

  if (existingRes.data.length > 0) {
    return {
      success: false,
      errMsg: '今天已完成此任务'
    };
  }

  // 创建打卡记录
  await db.collection('checkin_records').add({
    data: {
      userId: userId,
      taskId: taskId,
      taskType: taskType || 'daily',
      category: category || '',
      title: title,
      description: description || '',
      icon: icon || '📝',
      points: points,
      checkinDate: today,
      timestamp: db.serverDate(),
      treeType: treeType || ''
    }
  });

  // 更新积分
  const oldPoints = userRes.data[0].totalPoints || 0;
  const newPoints = oldPoints + points;

  await db.collection('users').doc(userId).update({
    data: {
      totalPoints: newPoints,
      todayPoints: _.inc(points)
    }
  });

  // 记录积分变动
  await db.collection('point_records').add({
    data: {
      userId: userId,
      points: points,
      type: 'checkin',
      description: '完成打卡: ' + title,
      relatedId: String(taskId),
      balance: newPoints,
      timestamp: db.serverDate()
    }
  });

  return {
    success: true,
    data: {
      newPoints: newPoints,
      earnedPoints: points
    }
  };
}

// 获取今日打卡记录
async function getTodayRecords(wxContext) {
  const { openid } = wxContext;

  const userRes = await db.collection('users').where({
    openid: openid
  }).get();

  if (userRes.data.length === 0) {
    return {
      success: false,
      errMsg: '用户不存在'
    };
  }

  const userId = userRes.data[0]._id;
  const today = new Date().toISOString().split('T')[0];

  const res = await db.collection('checkin_records').where({
    userId: userId,
    checkinDate: today
  }).get();

  return {
    success: true,
    data: {
      records: res.data,
      count: res.data.length
    }
  };
}

// 获取分类进度
async function getCategoryProgress(wxContext) {
  const { openid } = wxContext;

  const userRes = await db.collection('users').where({
    openid: openid
  }).get();

  if (userRes.data.length === 0) {
    return {
      success: false,
      errMsg: '用户不存在'
    };
  }

  const userId = userRes.data[0]._id;
  const today = new Date().toISOString().split('T')[0];

  // 获取今日打卡记录
  const recordsRes = await db.collection('checkin_records').where({
    userId: userId,
    checkinDate: today
  }).get();

  const todayRecords = recordsRes.data;

  // 获取任务配置
  const configRes = await db.collection('system_config').where({
    key: 'daily_checkin_tasks'
  }).get();

  if (configRes.data.length === 0) {
    return {
      success: false,
      errMsg: '任务配置不存在'
    };
  }

  const allTasks = configRes.data[0].value;

  // 计算每个分类的进度
  const progress = {};
  let totalCompleted = 0;
  let totalTasks = 0;

  for (const category in allTasks) {
    const categoryTasks = allTasks[category];
    const completedInCategory = todayRecords.filter(r => r.category === category).length;

    progress[category] = {
      completed: completedInCategory,
      total: categoryTasks.length
    };

    totalCompleted += completedInCategory;
    totalTasks += categoryTasks.length;
  }

  return {
    success: true,
    data: {
      progress: progress,
      totalCompleted: totalCompleted,
      totalTasks: totalTasks
    }
  };
}

// 取消打卡
async function cancelCheckin(wxContext, data) {
  const { openid } = wxContext;
  const { recordId } = data;

  const userRes = await db.collection('users').where({
    openid: openid
  }).get();

  if (userRes.data.length === 0) {
    return {
      success: false,
      errMsg: '用户不存在'
    };
  }

  const userId = userRes.data[0]._id;

  // 获取记录
  const recordRes = await db.collection('checkin_records').doc(recordId).get();
  if (!recordRes.data) {
    return {
      success: false,
      errMsg: '记录不存在'
    };
  }

  if (recordRes.data.userId !== userId) {
    return {
      success: false,
      errMsg: '无权操作'
    };
  }

  const points = recordRes.data.points;

  // 删除记录
  await db.collection('checkin_records').doc(recordId).remove();

  // 扣除积分
  const oldPoints = userRes.data[0].totalPoints || 0;
  const newPoints = Math.max(0, oldPoints - points);

  await db.collection('users').doc(userId).update({
    data: {
      totalPoints: newPoints,
      todayPoints: _.inc(-points)
    }
  });

  // 记录积分变动
  await db.collection('point_records').add({
    data: {
      userId: userId,
      points: -points,
      type: 'checkin',
      description: '取消打卡: ' + recordRes.data.title,
      relatedId: String(recordRes.data.taskId),
      balance: newPoints,
      timestamp: db.serverDate()
    }
  });

  return {
    success: true,
    data: {
      newPoints: newPoints
    }
  };
}
