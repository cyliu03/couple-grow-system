# 问题排查指南

## 如果点击没反应，请按以下步骤检查：

### 1. 微信开发者工具设置

确保以下设置正确：

1. **打开微信开发者工具**
2. **点击"编译"按钮**（或按 Ctrl+B）
3. **检查控制台是否有错误**（Console 标签页）

### 2. 检查 AppID

- 确保使用的是测试号或自己的 AppID
- 如果使用测试号：点击右上角"详情" → 本地设置 → 勾选"不校验合法域名"

### 3. 增加调试日志

所有页面已添加 console.log，在控制台可以看到：
- 首页：`首页 onLoad`, `首页 onShow`
- 打卡页：`打卡页面 onLoad`
- 点击事件：`跳转到打卡页面`

### 4. 清除缓存

如果还是不行：
1. 点击工具栏"清缓存" → "全部清除"
2. 重新点击"编译"

### 5. 检查 WXML 语法

确保所有标签正确闭合，事件绑定正确。

### 6. 测试简单功能

在首页点击：
- 心情图标 - 应该有震动反馈
- "去打卡"按钮 - 应该跳转到打卡页面

### 7. 常见错误

| 错误信息 | 原因 | 解决方法 |
|---------|------|---------|
| `navigateTo:fail` | 页面跳转错误 | 改用 `switchTab` |
| `wx is not defined` | 微信API未定义 | 检查是否在正确环境 |
| `setData is not a function` | 数据设置错误 | 检查 this 指向 |

### 8. 确认项目结构

```
couple_grow_system/
├── app.js          ✓
├── app.json        ✓ (含 tabBar 配置)
├── app.wxss        ✓
├── sitemap.json    ✓
├── pages/
│   ├── home/       ✓
│   ├── checkin/    ✓
│   ├── trees/      ✓
│   └── store/      ✓
├── components/
│   └── coupon-card/ ✓
└── images/
    └── tab_*.png   ✓
```

### 9. 如果以上都正常

请查看控制台的具体错误信息，并尝试：

```javascript
// 在任意页面的 onLoad 中添加
onLoad() {
  console.log('页面加载成功');
  console.log('微信API:', typeof wx.switchTab);
  console.log('当前页面:', getCurrentPages());
}
```

### 10. 重启开发者工具

最后方法：
1. 完全关闭微信开发者工具
2. 重新打开
3. 导入项目
4. 点击编译
