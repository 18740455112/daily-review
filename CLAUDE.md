# 每日复盘 — 微信小程序

## 项目概述

微信小程序 Demo"每日复盘"，跑通完整小程序开发流程。
技术栈：微信小程序原生框架 + 微信云开发（云数据库），不建后端。

## 目录结构

```
daily-review/
├── miniprogram/
│   ├── pages/
│   │   ├── index/          # 首页
│   │   ├── edit/           # 新增 / 编辑复盘
│   │   ├── history/        # 历史复盘列表
│   │   └── detail/         # 复盘详情
│   ├── utils/
│   │   └── util.js         # 日期格式化等工具函数
│   ├── app.js
│   ├── app.json
│   ├── app.wxss
│   └── sitemap.json
├── cloudfunctions/          # 云函数（一期暂不启用）
└── project.config.json
```

## 数据模型

云数据库集合：`reviews`

| 字段 | 类型 | 说明 |
|------|------|------|
| `_openid` | string（自动） | 用户标识，云开发自动注入 |
| `date` | string | 复盘日期，格式 YYYY-MM-DD |
| `completed` | string | 今日完成了什么 |
| `gain` | string | 今日最大收获 |
| `problem` | string | 今日遇到的问题 |
| `tomorrowFocus` | string | 明天最重要的一件事 |
| `score` | number | 今日评分（1-10） |
| `createTime` | date | 创建时间 |
| `updateTime` | date | 更新时间 |

## 页面功能设计

### 1. 首页 (index)
- 显示今天日期
- 判断今天是否已有复盘：
  - 未填写 → 显示"开始今日复盘"按钮，点击跳 edit 页（不带 id，新增模式）
  - 已填写 → 显示"查看今日复盘"按钮，点击跳 detail 页（带 id）
- 展示最近 3 条复盘记录，点击跳对应 detail 页

### 2. 新增/编辑页 (edit)
- 表单字段：completed、gain、problem、tomorrowFocus、score（星星组件 1-10）
- 判断逻辑：
  - URL 带 `id` → 加载已有数据回填表单 → 编辑模式
  - URL 不带 `id` → 空表单 → 新增模式
- 保存时根据模式调用 `add()` 或 `doc(id).set()`
- 自动写入/更新 createTime、updateTime
- 保存成功后跳回首页

### 3. 历史复盘页 (history)
- 按 date 倒序展示所有复盘
- 每条显示：日期、评分（星星）、gain 摘要
- 点击进入 detail 页
- 支持下拉刷新

### 4. 复盘详情页 (detail)
- 展示全部字段
- 底部操作：
  - 编辑按钮 → 跳 edit 页（带 id）
  - 删除按钮 → 确认弹窗 → 删除后返回首页

## 用户数据隔离

- 小程序端直接调用云数据库 SDK
- 每条记录自动携带 `_openid`
- 数据库安全规则：仅创建者可读写

## 页面流转

```
index ──► edit（新增）──► 保存 → index
  │
  ├──► detail（查看）──► edit（编辑）
  │                  └──► 删除 → index
  │
  └──► history ──► detail
```

## 开发约定

- 日期统一使用东八区计算，避免跨天显示错误
- 评分用星星点击选择，不使用纯数字输入
- 表单做必填校验 + 评分范围校验（1-10）
- 删除操作加确认弹窗
- 列表页支持下拉刷新
- 页面风格简洁清爽
- 代码结构清晰，适合新手理解
