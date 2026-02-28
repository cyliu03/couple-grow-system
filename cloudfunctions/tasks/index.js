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

  console.log('云函数 tasks 调用:', action, event);

  try {
    switch (action) {
      case 'addTreeTask':
        return await addTreeTask(wxContext, event.data);
      case 'getTreeTasks':
        return await getTreeTasks(wxContext, event.data);
      case 'toggleTreeTask':
        return await toggleTreeTask(wxContext, event.data);
      case 'deleteTreeTask':
        return await deleteTreeTask(wxContext, event.data);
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

// ==================== 成长树任务 ====================

// 添加成长树任务
async function addTreeTask(wxContext, data) {
  const { openid } = wxContext;
  const { treeType, title, description, icon, points } = data;

  if (!title || !title.trim()) {
    return {
      success: false,
      errMsg: '任务标题不能为空'
    };
  }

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

  const addRes = await db.collection('tree_tasks').add({
    data: {
      userId: userId,
      treeType: treeType || 'emotion',
      title: title,
      description: description || '',
      icon: icon || '📝',
      points: points || 10,
      completed: false,
      isCustom: true,
      createTime: db.serverDate(),
      deleted: false
    }
  });

  return {
    success: true,
    data: {
      taskId: addRes._id
    }
  };
}

// 获取成长树任务
async function getTreeTasks(wxContext, data) {
  const { openid } = wxContext;
  const { treeType } = data || {};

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

  const whereCondition = {
    userId: userId,
    deleted: false
  };

  if (treeType) {
    whereCondition.treeType = treeType;
  }

  const res = await db.collection('tree_tasks').where(whereCondition).orderBy('createTime', 'asc').get();

  return {
    success: true,
    data: {
      tasks: res.data
    }
  };
}

// 切换成长树任务状态
async function toggleTreeTask(wxContext, data) {
  const { openid } = wxContext;
  const { taskId } = data;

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

  // 获取任务
  const taskRes = await db.collection('tree_tasks').doc(taskId).get();
  if (!taskRes.data) {
    return {
      success: false,
      errMsg: '任务不存在'
    };
  }

  if (taskRes.data.userId !== userId) {
    return {
      success: false,
      errMsg: '无权操作'
    };
  }

  const task = taskRes.data;
  const newStatus = !task.completed;

  if (newStatus && !task.completed) {
    // 完成任务，增加积分
    const oldPoints = userRes.data[0].totalPoints || 0;
    const newPoints = oldPoints + task.points;

    await db.collection('users').doc(userId).update({
      data: {
        totalPoints: newPoints
      }
    });

    // 记录积分变动
    await db.collection('point_records').add({
      data: {
        userId: userId,
        points: task.points,
        type: 'checkin',
        description: '完成成长树任务: ' + task.title,
        relatedId: taskId,
        balance: newPoints,
        timestamp: db.serverDate()
      }
    });

    // 创建打卡记录
    const today = new Date().toLocaleDateString('zh-CN');
    await db.collection('checkin_records').add({
      data: {
        userId: userId,
        taskId: taskId,
        taskType: 'tree',
        treeType: task.treeType,
        category: '',
        title: task.title,
        description: task.description,
        icon: task.icon,
        points: task.points,
        checkinDate: today,
        timestamp: db.serverDate()
      }
    });

    // 更新任务状态
    await db.collection('tree_tasks').doc(taskId).update({
      data: {
        completed: true,
        completedDate: today
      }
    });

    return {
      success: true,
      data: {
        newPoints: newPoints,
        earnedPoints: task.points
      }
    };
  } else {
    // 取消完成
    await db.collection('tree_tasks').doc(taskId).update({
      data: {
        completed: false,
        completedDate: null
      }
    });

    return {
      success: true,
      data: {
        newPoints: userRes.data[0].totalPoints
      }
    };
  }
}

// 删除成长树任务
async function deleteTreeTask(wxContext, data) {
  const { openid } = wxContext;
  const { taskId } = data;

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

  // 获取任务
  const taskRes = await db.collection('tree_tasks').doc(taskId).get();
  if (!taskRes.data) {
    return {
      success: false,
      errMsg: '任务不存在'
    };
  }

  if (taskRes.data.userId !== userId) {
    return {
      success: false,
      errMsg: '无权操作'
    };
  }

  // 只能删除自定义任务
  if (!taskRes.data.isCustom) {
    return {
      success: false,
      errMsg: '不能删除默认任务'
    };
  }

  // 真删除
  await db.collection('tree_tasks').doc(taskId).remove();

  console.log('成长树任务已删除:', taskId);

  return {
    success: true
  };
}
