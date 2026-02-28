# TabBar 图标临时解决方案

由于小程序 TabBar 需要图片文件，这里提供两种临时方案：

## 方案一：使用在线工具生成图标（推荐）

访问以下网站，输入 Emoji 生成 PNG 图标：

1. **Emoji to PNG**: https://emoji.ongenoted.com/
   - 输入: 🏠 (首页)
   - 输入: 📋 (打卡)
   - 输入: 🌳 (成长树)
   - 输入: 🛒 (商城)
   - 下载 81x81px PNG

2. **CloudConvert**: https://cloudconvert.com/emoji-to-png
   - 输入 Emoji
   - 设置尺寸 81x81
   - 下载 PNG

## 方案二：创建 SVG 图标文件

我将为你创建 SVG 图标，可以转换为 PNG：

### tab_home.svg（首页）
```svg
<svg xmlns="http://www.w3.org/2000/svg" width="81" height="81" viewBox="0 0 81 81">
  <circle cx="40.5" cy="40.5" r="38" fill="#FDFBF7" stroke="#C29B70" stroke-width="3"/>
  <text x="40.5" y="50" font-size="40" text-anchor="middle">🏠</text>
</svg>
```

### tab_home_active.svg（首页-选中）
```svg
<svg xmlns="http://www.w3.org/2000/svg" width="81" height="81" viewBox="0 0 81 81">
  <circle cx="40.5" cy="40.5" r="38" fill="#8EAC65" stroke="#8EAC65" stroke-width="3"/>
  <text x="40.5" y="50" font-size="40" text-anchor="middle">🏠</text>
</svg>
```

### tab_checkin.svg（打卡）
```svg
<svg xmlns="http://www.w3.org/2000/svg" width="81" height="81" viewBox="0 0 81 81">
  <circle cx="40.5" cy="40.5" r="38" fill="#FDFBF7" stroke="#C29B70" stroke-width="3"/>
  <text x="40.5" y="50" font-size="40" text-anchor="middle">📋</text>
</svg>
```

### tab_checkin_active.svg（打卡-选中）
```svg
<svg xmlns="http://www.w3.org/2000/svg" width="81" height="81" viewBox="0 0 81 81">
  <circle cx="40.5" cy="40.5" r="38" fill="#8EAC65" stroke="#8EAC65" stroke-width="3"/>
  <text x="40.5" y="50" font-size="40" text-anchor="middle">✅</text>
</svg>
```

### tab_tree.svg（成长树）
```svg
<svg xmlns="http://www.w3.org/2000/svg" width="81" height="81" viewBox="0 0 81 81">
  <circle cx="40.5" cy="40.5" r="38" fill="#FDFBF7" stroke="#C29B70" stroke-width="3"/>
  <text x="40.5" y="50" font-size="40" text-anchor="middle">🌳</text>
</svg>
```

### tab_tree_active.svg（成长树-选中）
```svg
<svg xmlns="http://www.w3.org/2000/svg" width="81" height="81" viewBox="0 0 81 81">
  <circle cx="40.5" cy="40.5" r="38" fill="#8EAC65" stroke="#8EAC65" stroke-width="3"/>
  <text x="40.5" y="50" font-size="40" text-anchor="middle">🌳</text>
</svg>
```

### tab_store.svg（商城）
```svg
<svg xmlns="http://www.w3.org/2000/svg" width="81" height="81" viewBox="0 0 81 81">
  <circle cx="40.5" cy="40.5" r="38" fill="#FDFBF7" stroke="#C29B70" stroke-width="3"/>
  <text x="40.5" y="50" font-size="40" text-anchor="middle">🛒</text>
</svg>
```

### tab_store_active.svg（商城-选中）
```svg
<svg xmlns="http://www.w3.org/2000/svg" width="81" height="81" viewBox="0 0 81 81">
  <circle cx="40.5" cy="40.5" r="38" fill="#8EAC65" stroke="#8EAC65" stroke-width="3"/>
  <text x="40.5" y="50" font-size="40" text-anchor="middle">🛒</text>
</svg>
```

## 快速转换 SVG 到 PNG

1. 复制上面的 SVG 代码保存为 .svg 文件
2. 访问 https://cloudconvert.com/svg-to-png
3. 上传 SVG 文件，转换为 PNG
4. 下载后放入 `images/` 目录

## 临时禁用 TabBar 图标

如果暂时不想创建图标，可以修改 app.json：

```json
{
  "tabBar": {
    "color": "#C29B70",
    "selectedColor": "#8EAC65",
    "backgroundColor": "#FDFBF7",
    "borderStyle": "white",
    "list": [
      {
        "pagePath": "pages/home/home",
        "text": "噜噜之家"
        // 暂时注释掉 iconPath
        // "iconPath": "images/tab_home.png",
        // "selectedIconPath": "images/tab_home_active.png"
      },
      ...
    ]
  }
}
```

**注意**：没有图标时，小程序会显示默认样式，但不影响功能使用。
