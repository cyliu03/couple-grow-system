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

  console.log('云函数 store 调用:', action, event);

  try {
    switch (action) {
      case 'getStoreItems':
        return await getStoreItems(wxContext, event.data);
      case 'redeemItem':
        return await redeemItem(wxContext, event.data);
      case 'getMyRedemptions':
        return await getMyRedemptions(wxContext);
      case 'useCoupon':
        return await useCoupon(wxContext, event.data);
      case 'generateCouponImage':
        return await generateCouponImage(wxContext, event.data);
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

// 获取商城商品列表
async function getStoreItems(wxContext, data) {
  const { category } = data || {};

  const whereCondition = {
    available: true
  };

  if (category) {
    whereCondition.category = category;
  }

  const res = await db.collection('store_items').where(whereCondition).orderBy('sortOrder', 'asc').get();

  return {
    success: true,
    data: {
      items: res.data
    }
  };
}

// 兑换商品
async function redeemItem(wxContext, data) {
  const { openid } = wxContext;
  const { itemId, note } = data;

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
  const userPoints = userRes.data[0].totalPoints || 0;

  // 获取商品
  const itemRes = await db.collection('store_items').doc(itemId).get();
  if (!itemRes.data) {
    return {
      success: false,
      errMsg: '商品不存在'
    };
  }

  const item = itemRes.data;

  // 检查商品是否可用
  if (!item.available) {
    return {
      success: false,
      errMsg: '商品已下架'
    };
  }

  // 检查库存
  if (item.stock >= 0 && item.stock === 0) {
    return {
      success: false,
      errMsg: '商品已售罄'
    };
  }

  // 检查积分
  if (userPoints < item.points) {
    return {
      success: false,
      errMsg: '积分不足'
    };
  }

  // 生成优惠券码
  const couponCode = await generateCouponCode();

  // 扣除积分
  const newPoints = userPoints - item.points;
  await db.collection('users').doc(userId).update({
    data: {
      totalPoints: newPoints
    }
  });

  // 记录积分变动
  await db.collection('point_records').add({
    data: {
      userId: userId,
      points: -item.points,
      type: 'redeem',
      description: '兑换商品: ' + item.name,
      relatedId: itemId,
      balance: newPoints,
      timestamp: db.serverDate()
    }
  });

  // 减少库存
  if (item.stock > 0) {
    await db.collection('store_items').doc(itemId).update({
      data: {
        stock: _.inc(-1)
      }
    });
  }

  // 创建兑换记录
  const addRes = await db.collection('redemption_records').add({
    data: {
      userId: userId,
      itemId: itemId,
      itemName: item.name,
      itemPoints: item.points,
      couponCode: couponCode,
      couponImageUrl: '',
      status: 'pending',
      redeemTime: db.serverDate(),
      expiredTime: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30天后过期
      note: note || ''
    }
  });

  return {
    success: true,
    data: {
      recordId: addRes._id,
      couponCode: couponCode,
      newPoints: newPoints
    }
  };
}

// 获取我的兑换记录
async function getMyRedemptions(wxContext) {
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

  const res = await db.collection('redemption_records').where({
    userId: userId
  }).orderBy('redeemTime', 'desc').get();

  return {
    success: true,
    data: {
      records: res.data
    }
  };
}

// 使用优惠券
async function useCoupon(wxContext, data) {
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

  // 获取兑换记录
  const recordRes = await db.collection('redemption_records').doc(recordId).get();
  if (!recordRes.data) {
    return {
      success: false,
      errMsg: '兑换记录不存在'
    };
  }

  const record = recordRes.data;

  if (record.userId !== userId) {
    return {
      success: false,
      errMsg: '无权操作'
    };
  }

  if (record.status !== 'pending') {
    return {
      success: false,
      errMsg: '优惠券已使用或已过期'
    };
  }

  // 更新状态
  await db.collection('redemption_records').doc(recordId).update({
    data: {
      status: 'completed',
      usedTime: db.serverDate()
    }
  });

  return {
    success: true
  };
}

// 生成优惠券图片
async function generateCouponImage(wxContext, data) {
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

  // 获取兑换记录
  const recordRes = await db.collection('redemption_records').doc(recordId).get();
  if (!recordRes.data) {
    return {
      success: false,
      errMsg: '兑换记录不存在'
    };
  }

  const record = recordRes.data;

  if (record.userId !== userId) {
    return {
      success: false,
      errMsg: '无权操作'
    };
  }

  // 使用云开发生成图片
  // 这里需要使用 Canvas API 生成图片
  // 具体实现需要创建专门的云函数处理图片生成

  const result = await cloud.openapi.security.imgSecCheck({
    // 这里简化处理，实际需要使用 Canvas 绘制
  });

  return {
    success: true,
    data: {
      // 返回云存储 URL
      imageUrl: ''
    }
  };
}

// 生成优惠券码
async function generateCouponCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';

  // 生成 12 位优惠券码，格式: XXXX-XXXX-XXXX
  for (let i = 0; i < 12; i++) {
    if (i > 0 && i % 4 === 0) {
      code += '-';
    }
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  // 检查是否重复
  const existingRes = await db.collection('redemption_records').where({
    couponCode: code
  }).get();

  if (existingRes.data.length > 0) {
    // 重复则重新生成
    return await generateCouponCode();
  }

  return code;
}
