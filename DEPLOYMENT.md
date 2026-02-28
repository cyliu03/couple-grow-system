# 噜噜成长中心 - 部署文档

## 项目概述

这是一个基于微信小程序的情侣成长追踪应用，使用微信云开发作为后端。

## 技术栈

- **前端**: 微信小程序原生开发 (WXML, WXSS, JS ES5)
- **后端**: 微信云开发
- **数据库**: 微信云数据库 (MongoDB)

## 数据库架构

### 数据库集合

1. **users** - 用户信息
2. **checkin_records** - 打卡记录
3. **custom_tasks** - 自定义任务
4. **tree_tasks** - 成长树任务
5. **point_records** - 积分记录
6. **redemption_records** - 兑换记录
7. **store_items** - 商城商品
8. **mood_records** - 情绪记录
9. **system_config** - 系统配置

详细字段说明请参考 [database/schema.js](database/schema.js)

## 云函数列表

### 1. user
- **login**: 用户登录/注册
- **getUserInfo**: 获取用户信息
- **updateUserInfo**: 更新用户信息
- **bindPartner**: 绑定伴侣
- **updatePoints**: 更新积分
- **getPoints**: 获取积分
- **saveMood**: 保存情绪
- **getTodayMood**: 获取今日情绪

### 2. checkin
- **getDailyTasks**: 获取每日任务配置
- **completeCheckin**: 完成打卡
- **getTodayRecords**: 获取今日打卡记录
- **getCategoryProgress**: 获取分类进度
- **cancelCheckin**: 取消打卡

### 3. tasks
- **addCustomTask**: 添加自定义任务
- **getCustomTasks**: 获取自定义任务列表
- **toggleCustomTask**: 切换自定义任务状态
- **deleteCustomTask**: 删除自定义任务
- **addTreeTask**: 添加成长树任务
- **getTreeTasks**: 获取成长树任务
- **toggleTreeTask**: 切换成长树任务状态
- **deleteTreeTask**: 删除成长树任务

### 4. store
- **getStoreItems**: 获取商城商品列表
- **redeemItem**: 兑换商品
- **getMyRedemptions**: 获取我的兑换记录
- **useCoupon**: 使用优惠券
- **generateCouponImage**: 生成优惠券图片

## 部署步骤

### 1. 开通微信云开发

1. 打开微信开发者工具
2. 打开本项目
3. 点击工具栏「云开发」按钮
4. 根据提示开通云开发（按量付费）
5. 创建云开发环境（建议命名为：lulu-grow-prod）

### 2. 初始化云数据库

#### 方法一：使用云函数初始化（推荐）

在云开发控制台 → 云函数 → 找到任意一个云函数 → 「云端测试」中执行以下代码：

```javascript
const cloud = require('wx-server-sdk');
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});
const db = cloud.database();

// 创建集合（微信云数据库会自动创建集合，但需要配置权限）
// 在控制台手动创建即可，或通过第一次写入自动创建

// 初始化系统配置
const defaultConfig = {
  key: 'daily_checkin_tasks',
  value: {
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
  description: '每日打卡任务配置',
  updateTime: new Date()
};

db.collection('system_config').add({
  data: defaultConfig
}).then(res => {
  console.log('系统配置初始化成功', res);
  return res;
});

// 初始化商城商品
const storeItems = [
  { name: '电影票兑换券', description: '兑换一场电影，两个人一起看', icon: '🎬', points: 100, category: 'coupon', stock: -1, available: true, sortOrder: 1, createTime: new Date() },
  { name: '按摩服务券', description: '兑换一次按摩服务，放松身心', icon: '💆', points: 200, category: 'service', stock: -1, available: true, sortOrder: 2, createTime: new Date() },
  { name: '晚餐约会券', description: '兑换一次浪漫晚餐', icon: '🍽️', points: 150, category: 'coupon', stock: -1, available: true, sortOrder: 3, createTime: new Date() },
  { name: '家务免除券', description: '兑换一次免除家务的机会', icon: '🧹', points: 50, category: 'service', stock: -1, available: true, sortOrder: 4, createTime: new Date() },
  { name: '惊喜礼物券', description: '兑换一份神秘惊喜礼物', icon: '🎁', points: 300, category: 'gift', stock: -1, available: true, sortOrder: 5, createTime: new Date() }
];

// 批量添加商品
storeItems.forEach(item => {
  db.collection('store_items').add({ data: item });
});
```

#### 方法二：在控制台手动创建

1. 进入云开发控制台
2. 点击「数据库」
3. 点击「添加集合」，创建以下集合：
   - users
   - checkin_records
   - custom_tasks
   - tree_tasks
   - point_records
   - redemption_records
   - store_items
   - mood_records
   - system_config

4. 对每个集合设置权限：
   - **users**: 仅创建者可读写
   - **其他集合**: 仅创建者可读写

5. 在 system_config 集合中添加初始配置文档（见方法一代码）

### 3. 部署云函数

1. 右键点击 `cloudfunctions` 文件夹
2. 选择「上传并部署：云端安装依赖」
3. 等待所有云函数部署完成

或者单独部署每个云函数：
- 右键 `cloudfunctions/user` → 「上传并部署：云端安装依赖」
- 右键 `cloudfunctions/checkin` → 「上传并部署：云端安装依赖」
- 右键 `cloudfunctions/tasks` → 「上传并部署：云端安装依赖」
- 右键 `cloudfunctions/store` → 「上传并部署：云端安装依赖」

### 4. 配置云开发环境

在 `project.config.json` 中已配置：
```json
{
  "cloudfunctionRoot": "cloudfunctions/",
  "cloudbaseRoot": "cloudbase/"
}
```

在 `app.js` 中已配置：
```javascript
wx.cloud.init({
  env: 'default', // 使用默认云环境
  traceUser: true
});
```

如需指定环境，修改 `app.js` 中的 `env` 参数为你的环境 ID。

### 5. 本地测试

1. 在微信开发者工具中点击「编译」
2. 测试各项功能是否正常
3. 查看云函数调用日志（云开发控制台 → 云函数 → 日志）

### 6. 发布上线

1. 点击工具栏「上传」按钮
2. 填写版本号和描述
3. 登录微信公众平台 (mp.weixin.qq.com)
4. 进入「开发」→「开发版本」
5. 将开发版本选为「体验版」进行测试
6. 测试通过后，提交审核
7. 审核通过后发布

## 数据库索引建议

为提高查询性能，建议创建以下索引：

### users 集合
- openid: 升序索引

### checkin_records 集合
- userId: 升序索引
- checkinDate: 升序索引
- timestamp: 降序索引
- userId + checkinDate: 复合索引

### custom_tasks 集合
- userId: 升序索引
- createTime: 降序索引

### tree_tasks 集合
- userId: 升序索引
- treeType: 升序索引
- createTime: 降序索引

### point_records 集合
- userId: 升序索引
- timestamp: 降序索引

### redemption_records 集合
- userId: 升序索引
- couponCode: 升序索引（唯一索引）

### mood_records 集合
- userId: 升序索引
- date: 升序索引

## 注意事项

1. **降级策略**: 如果云函数调用失败，应用会自动降级使用本地存储，确保基本功能可用
2. **安全性**: 所有云函数都验证了用户身份，确保数据安全
3. **软删除**: 删除操作使用软删除（标记 deleted 为 true），保留数据以便恢复
4. **积分系统**: 所有积分变动都会记录到 point_records 集合，便于审计

## 成本估算

微信云开发按量付费（免费额度）：
- 数据库读操作：5万次/月
- 数据库写操作：3万次/月
- 云函数调用：20万次/月
- 云函数资源使用：4万GBs/月

对于小型情侣应用，免费额度足够使用。

## 故障排查

### 云函数调用失败

1. 检查云函数是否已部署
2. 查看云函数日志
3. 确认环境 ID 配置正确

### 数据库权限错误

1. 检查数据库集合权限设置
2. 确认用户已登录

### 积分不更新

1. 检查 point_records 集合
2. 查看云函数日志
3. 确认 updatePoints 调用成功

## 后续优化建议

1. 添加数据备份机制
2. 实现数据导出功能
3. 添加统计分析功能
4. 支持多人关系（家庭版）
5. 添加社交分享功能
