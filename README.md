# 噜噜成长中心

一款帮助情侣共同成长、记录美好时光的微信小程序。

## 项目简介

"噜噜成长中心"是一款专为情侣设计的微信小程序，通过日常打卡、成长树和积分商城等功能，帮助情侣共同培养好习惯，记录成长历程，增进感情。

## 功能特性

- **首页 (噜噜之家)**: 展示情侣关系概览和快速入口
- **日常打卡**: 习惯养成和日常活动追踪
- **成长树**: 可视化展示关系成长进度
- **积分商城**: 通过完成任务获取积分，兑换奖励

## 技术栈

- **前端**: 微信小程序原生框架 (WXML, WXSS, JavaScript)
- **后端**: 微信云开发 (Cloud Functions)
- **数据库**: 微信云数据库

## 项目结构

```
couple-grow-system/
├── app.js              # 小程序入口文件
├── app.json            # 小程序配置文件
├── app.wxss            # 全局样式
├── project.config.json # 项目配置
├── pages/              # 页面目录
│   ├── home/           # 首页
│   ├── checkin/        # 打卡页面
│   ├── trees/          # 成长树页面
│   └── store/          # 商城页面
├── components/         # 自定义组件
├── cloudfunctions/     # 云函数
│   ├── checkin/        # 打卡相关
│   ├── store/          # 商城相关
│   ├── tasks/          # 任务相关
│   └── user/           # 用户相关
├── database/           # 数据库配置
├── images/             # 图片资源
├── utils/              # 工具函数
└── docs/               # 文档
```

## 开始使用

### 前置要求

- 安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
- 注册微信小程序账号
- 开通微信云开发服务

### 安装步骤

1. 克隆本仓库
   ```bash
   git clone https://github.com/your-username/couple-grow-system.git
   ```

2. 使用微信开发者工具打开项目目录

3. 配置云开发环境
   - 在微信开发者工具中开通云开发
   - 更新 `cloudfunctions` 目录下各云函数的环境 ID

4. 上传云函数
   - 右键点击 `cloudfunctions` 目录下的各云函数文件夹
   - 选择"上传并部署：云端安装依赖"

5. 创建数据库集合
   - 在云开发控制台创建所需的数据库集合
   - 参考 `database/` 目录下的配置

### 开发说明

- 云函数位于 `cloudfunctions/` 目录
- 页面逻辑位于对应 `pages/` 目录下的 `.js` 文件
- 全局样式在 `app.wxss` 中定义
- 工具函数在 `utils/` 目录

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License
