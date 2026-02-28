# 「噜噜成长中心」图片素材规划文档

## 🎨 IP形象：水豚噜噜 (Capybara Lulu)

### 核心设计理念
- **风格**：手绘贴纸风 (Sticker Style)
- **气质**：治愈、放松、呆萌、温柔
- **主色调**：卡皮巴拉棕 (#C29B70) + 奶油白 (#FDFBF7)
- **特征**：圆润身材、温柔眼神、嘴角微扬、头顶常有小橘子/植物

---

## 📋 图片素材清单

### 一、核心IP角色

| 素材名称 | 尺寸建议 | 用途 | 优先级 | 当前替代方案 |
|---------|---------|------|--------|-------------|
| **水豚噜噜A（主角）** | 200x200px | 情侣头像左 | ⭐⭐⭐ | 🍊 Emoji + CSS圆形头像 |
| **水豚噜噜B（伴侣）** | 200x200px | 情侣头像右 | ⭐⭐⭐ | 🍋 Emoji + CSS圆形头像 |
| **噜噜日常状态图** | 300x300px | 首页装饰 | ⭐⭐ | 🦥🍊 Emoji组合 |
| **噜噜开心表情** | 100x100px | 打卡成功动画 | ⭐⭐⭐ | 😊 + CSS弹跳动画 |
| **噜噜吐泡泡** | 150x150px | 加载/等待状态 | ⭐⭐ | 🫧 CSS动画 |
| **噜噜顶橘子** | 200x200px | 积分图标 | ⭐⭐⭐ | 🍊 CSS摇摆动画 |

### 二、TabBar 图标 (每张 81x81px)

| 图标名称 | 未选中 | 选中 | 优先级 | 当前替代方案 |
|---------|--------|------|--------|-------------|
| 首页 | 🏠 棕色 | 🏠 绿色 | ⭐⭐⭐ | 使用 emoji 临时替代 |
| 打卡 | 📋 棕色 | ✅ 绿色 | ⭐⭐⭐ | 使用 emoji 临时替代 |
| 成长树 | 🌳 棕色 | 🌳 绿色 | ⭐⭐⭐ | 使用 emoji 临时替代 |
| 商城 | 🛒 棕色 | 🛒 绿色 | ⭐⭐⭐ | 使用 emoji 临时替代 |

### 三、背景与装饰

| 素材名称 | 尺寸建议 | 用途 | 优先级 | 当前替代方案 |
|---------|---------|------|--------|-------------|
| 牛皮纸纹理 | 750x1334px | 全局背景 | ⭐⭐ | CSS网格模拟 |
| 贴纸边框素材 | 多种尺寸 | 卡片装饰 | ⭐⭐ | CSS border + box-shadow |
| 小花装饰 | 50x50px | 情感树节点 | ⭐⭐ | 🌸 Emoji |
| 叶子装饰 | 40x40px | 科技树节点 | ⭐⭐ | 🍃 Emoji |
| 爱心装饰 | 30x30px | 情感打卡 | ⭐⭐ | ❤️ Emoji |

### 四、商城商品图

| 商品名称 | 尺寸建议 | 优先级 | 当前替代方案 |
|---------|---------|--------|-------------|
| 奶茶券 | 200x200px | ⭐⭐ | 🧋 Emoji |
| 免做家务券 | 200x200px | ⭐⭐ | 🧹 Emoji |
| 饭票券 | 200x200px | ⭐⭐ | 🍜 Emoji |
| 按摩券 | 200x200px | ⭐⭐ | 💆 Emoji |
| 做饭券 | 200x200px | ⭐⭐ | 🎫 Emoji |

---

## 🎯 AI绘画提示词参考

如需使用AI生成「水豚噜噜」IP，可参考以下Prompt：

### 基础角色设定
```
A cute cartoon capybara character named Lulu, sticker illustration style,
round chubby body, gentle eyes, slight smile, hand-drawn texture,
warm brown color palette #C29B70, cream white background #FDFBF7,
kawaii aesthetic, healing vibe, simple clean lines, white background
```

### 不同场景变体

**1. 噜噜顶橘子（积分图标）**
```
Cute capybara balancing a small orange on its head, sticker illustration,
hand-drawn style, warm brown colors, kawaii, white background
```

**2. 噜噜开心（打卡成功）**
```
Happy capybara celebrating, cute sticker illustration, sparkles around,
hand-drawn style, warm colors, healing vibe, white background
```

**3. 噜噜放松（加载状态）**
```
Relaxed capybara floating with bubbles, chill illustration,
hand-drawn sticker style, warm brown tones, peaceful expression
```

**4. 情侣水豚**
```
Two cute capybaras snuggling together, sticker illustration,
heart between them, hand-drawn style, warm brown and pink colors,
romantic and healing, white background
```

---

## 🛒 商用素材网站推荐

如果不想使用AI生成，可以从以下网站购买/下载可商用素材：

| 网站 | 类型 | 费用 | 推荐搜索关键词 |
|------|------|------|--------------|
| **Freepik** | 插画/矢量 | 免费+付费 | capybara, cute animal |
| **Storyblocks** | 插画/素材 | 订阅制 | capybara illustration |
| **IconScout** | 图标 | 免费+付费 | capybara icon |
| **Flaticon** | 图标/插画 | 免费+付费 | capybara sticker |
| **Undraw** | 插画 | 免费 | (无水豚，风格参考) |

---

## 📝 后续替换步骤

当正式IP素材准备就绪后：

1. **将图片文件放入** `images/` 目录
2. **更新代码中的图片引用**：
   - 将 `<text class="xxx__emoji">🦥</text>` 替换为 `<image src="/images/xxx.png" />`
   - 或在 CSS 中将 `background` 改为 `background-image: url('/images/xxx.png')`
3. **更新 app.json 中的 iconPath** 指向实际图片路径

---

## 🎨 当前CSS占位效果说明

在没有正式素材期间，项目使用以下技术实现视觉效果：

- **头像**：CSS 渐变 + 不规则圆角 + Emoji
- **图标**：大号 Emoji + CSS 滤镜和阴影
- **装饰**：CSS 几何图形 + box-shadow 贴纸效果
- **动画**：CSS @keyframes 实现心跳、摇摆、浮动等效果

这些效果已经能提供不错的视觉体验，可以正常使用小程序！
