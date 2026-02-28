// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();
const _ = db.command;

// 云函数入口函数
exports.main = async function(event, context) {
  const wxContext = cloud.getWXContext();
  const action = event.action;

  console.log('云函数 user 调用:', action, event);

  try {
    switch (action) {
      case 'login':
        return await login(wxContext, event.data);
      case 'getUserInfo':
        return await getUserInfo(wxContext);
      case 'updateUserInfo':
        return await updateUserInfo(wxContext, event.data);
      case 'bindPartner':
        return await bindPartner(wxContext, event.data);
      case 'updatePoints':
        return await updatePoints(wxContext, event.data);
      case 'getPoints':
        return await getPoints(wxContext);
      case 'saveMood':
        return await saveMood(wxContext, event.data);
      case 'getTodayMood':
        return await getTodayMood(wxContext);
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

// 用户登录/注册
async function login(wxContext, data) {
  const openid = wxContext.openid;
  const unionid = wxContext.unionid || '';

  let nickname = '';
  let avatarUrl = '';
  let gender = 0;

  if (data) {
    nickname = data.nickname || '';
    avatarUrl = data.avatarUrl || '';
    gender = data.gender || 0;
  }

  console.log('登录用户信息:', { openid, nickname, avatarUrl, gender });

  // 查询用户是否存在
  const userRes = await db.collection('users').where({
    openid: openid
  }).get();

  let user;
  let isNewUser = false;

  if (userRes.data.length === 0) {
    // 新用户，创建记录
    const createData = {
      openid: openid,
      unionid: unionid,
      nickname: nickname || '小噜噜',
      avatarUrl: avatarUrl || '',
      gender: gender,
      createTime: db.serverDate(),
      lastLoginTime: db.serverDate(),
      totalPoints: 0,
      todayPoints: 0,
      level: 1
    };

    console.log('创建新用户:', createData);

    const addRes = await db.collection('users').add({
      data: createData
    });

    user = {
      _id: addRes._id,
      openid: createData.openid,
      unionid: createData.unionid,
      nickname: createData.nickname,
      avatarUrl: createData.avatarUrl,
      gender: createData.gender,
      createTime: createData.createTime,
      lastLoginTime: createData.lastLoginTime,
      totalPoints: createData.totalPoints,
      todayPoints: createData.todayPoints,
      level: createData.level
    };
    isNewUser = true;
  } else {
    // 已有用户，更新最后登录时间
    user = userRes.data[0];

    const updateData = {
      lastLoginTime: db.serverDate()
    };

    if (nickname) {
      updateData.nickname = nickname;
    }
    if (avatarUrl) {
      updateData.avatarUrl = avatarUrl;
    }

    await db.collection('users').doc(user._id).update({
      data: updateData
    });

    // 更新本地数据
    user.lastLoginTime = updateData.lastLoginTime;
    if (nickname) {
      user.nickname = nickname;
    }
    if (avatarUrl) {
      user.avatarUrl = avatarUrl;
    }
  }

  // 获取伴侣信息
  let partnerUser = null;
  if (user.partnerId) {
    const partnerRes = await db.collection('users').doc(user.partnerId).get();
    if (partnerRes.data) {
      partnerUser = partnerRes.data;
      // 移除敏感信息
      delete partnerUser.openid;
      delete partnerUser.unionid;
    }
  }

  // 移除敏感信息
  const returnUser = {
    _id: user._id,
    nickname: user.nickname,
    avatarUrl: user.avatarUrl,
    gender: user.gender,
    createTime: user.createTime,
    lastLoginTime: user.lastLoginTime,
    totalPoints: user.totalPoints,
    todayPoints: user.todayPoints,
    level: user.level,
    partnerId: user.partnerId
  };

  return {
    success: true,
    data: {
      user: returnUser,
      partner: partnerUser,
      isNewUser: isNewUser
    }
  };
}

// 获取用户信息
async function getUserInfo(wxContext) {
  const openid = wxContext.openid;

  const res = await db.collection('users').where({
    openid: openid
  }).get();

  if (res.data.length === 0) {
    return {
      success: false,
      errMsg: '用户不存在'
    };
  }

  const user = res.data[0];
  let partnerUser = null;

  // 如果有伴侣，获取伴侣信息
  if (user.partnerId) {
    const partnerRes = await db.collection('users').doc(user.partnerId).get();
    if (partnerRes.data) {
      partnerUser = partnerRes.data;
      // 移除敏感信息
      delete partnerUser.openid;
      delete partnerUser.unionid;
    }
  }

  // 移除敏感信息
  const returnUser = {
    _id: user._id,
    nickname: user.nickname,
    avatarUrl: user.avatarUrl,
    gender: user.gender,
    createTime: user.createTime,
    lastLoginTime: user.lastLoginTime,
    totalPoints: user.totalPoints,
    todayPoints: user.todayPoints,
    level: user.level,
    partnerId: user.partnerId,
    relationStartDate: user.relationStartDate
  };

  return {
    success: true,
    data: {
      user: returnUser,
      partner: partnerUser
    }
  };
}

// 更新用户信息
async function updateUserInfo(wxContext, data) {
  const openid = wxContext.openid;
  const updateData = {};

  if (data.nickname !== undefined) {
    updateData.nickname = data.nickname;
  }
  if (data.avatarUrl !== undefined) {
    updateData.avatarUrl = data.avatarUrl;
  }
  if (data.gender !== undefined) {
    updateData.gender = data.gender;
  }
  if (data.relationStartDate !== undefined) {
    updateData.relationStartDate = data.relationStartDate;
  }
  if (data.settings !== undefined) {
    updateData.settings = data.settings;
  }

  const res = await db.collection('users').where({
    openid: openid
  }).update({
    data: updateData
  });

  return {
    success: true,
    data: res
  };
}

// 绑定伴侣
async function bindPartner(wxContext, data) {
  const openid = wxContext.openid;
  const partnerOpenid = data.partnerOpenid;

  // 不能绑定自己
  if (openid === partnerOpenid) {
    return {
      success: false,
      errMsg: '不能绑定自己'
    };
  }

  // 获取当前用户
  const userRes = await db.collection('users').where({
    openid: openid
  }).get();

  if (userRes.data.length === 0) {
    return {
      success: false,
      errMsg: '用户不存在'
    };
  }

  const user = userRes.data[0];

  // 检查是否已绑定
  if (user.partnerId) {
    return {
      success: false,
      errMsg: '已经绑定了伴侣'
    };
  }

  // 获取伴侣用户
  const partnerRes = await db.collection('users').where({
    openid: partnerOpenid
  }).get();

  if (partnerRes.data.length === 0) {
    return {
      success: false,
      errMsg: '伴侣不存在'
    };
  }

  const partner = partnerRes.data[0];

  if (partner.partnerId) {
    return {
      success: false,
      errMsg: '对方已经绑定了其他伴侣'
    };
  }

  // 互相绑定
  await db.collection('users').doc(user._id).update({
    data: {
      partnerId: partner._id
    }
  });

  await db.collection('users').doc(partner._id).update({
    data: {
      partnerId: user._id
    }
  });

  return {
    success: true,
    data: {
      partnerId: partner._id
    }
  };
}

// 更新积分
async function updatePoints(wxContext, data) {
  const openid = wxContext.openid;
  const points = data.points || 0;
  const type = data.type || 'checkin';
  const description = data.description || '';
  const relatedId = data.relatedId || '';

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

  const user = userRes.data[0];
  const oldPoints = user.totalPoints || 0;
  const newPoints = oldPoints + points;

  // 更新用户积分
  await db.collection('users').doc(user._id).update({
    data: {
      totalPoints: newPoints
    }
  });

  // 记录积分变动
  await db.collection('point_records').add({
    data: {
      userId: user._id,
      points: points,
      type: type,
      description: description,
      relatedId: relatedId,
      balance: newPoints,
      timestamp: db.serverDate()
    }
  });

  return {
    success: true,
    data: {
      oldPoints: oldPoints,
      newPoints: newPoints,
      delta: points
    }
  };
}

// 获取积分
async function getPoints(wxContext) {
  const openid = wxContext.openid;

  const res = await db.collection('users').where({
    openid: openid
  }).field({
    totalPoints: true,
    todayPoints: true
  }).get();

  if (res.data.length === 0) {
    return {
      success: true,
      data: {
        totalPoints: 0,
        todayPoints: 0
      }
    };
  }

  return {
    success: true,
    data: res.data[0]
  };
}

// 保存情绪
async function saveMood(wxContext, data) {
  const openid = wxContext.openid;
  const mood = data.mood || '';
  const note = data.note || '';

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

  const now = new Date();
  const today = now.getFullYear() + '-' +
               String(now.getMonth() + 1).padStart(2, '0') + '-' +
               String(now.getDate()).padStart(2, '0');

  // 检查今天是否已有情绪记录
  const existingRes = await db.collection('mood_records').where({
    userId: userId,
    date: today
  }).get();

  if (existingRes.data.length > 0) {
    // 更新现有记录
    await db.collection('mood_records').doc(existingRes.data[0]._id).update({
      data: {
        mood: mood,
        note: note,
        timestamp: db.serverDate()
      }
    });
  } else {
    // 创建新记录
    await db.collection('mood_records').add({
      data: {
        userId: userId,
        mood: mood,
        date: today,
        note: note,
        timestamp: db.serverDate()
      }
    });
  }

  return {
    success: true
  };
}

// 获取今日情绪
async function getTodayMood(wxContext) {
  const openid = wxContext.openid;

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

  const now = new Date();
  const today = now.getFullYear() + '-' +
               String(now.getMonth() + 1).padStart(2, '0') + '-' +
               String(now.getDate()).padStart(2, '0');

  const res = await db.collection('mood_records').where({
    userId: userId,
    date: today
  }).get();

  if (res.data.length === 0) {
    return {
      success: true,
      data: null
    };
  }

  return {
    success: true,
    data: res.data[0]
  };
}
