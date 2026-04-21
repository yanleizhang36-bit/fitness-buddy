# 健身搭子 - Fitness Buddy App

找附近健身搭子，一起约练互相监督。

## 启动方式

```bash
cd fitness-buddy
npm install
npm run dev
```

访问 http://localhost:3000

## 功能页面

| 页面 | 路径 | 功能 |
|------|------|------|
| 登录/注册 | `/` | 输入昵称即可登录，或完善信息注册 |
| 发现搭子 | `/discover` | 浏览附近搭子卡片，支持按目标/水平/时间段筛选 |
| 搭子详情 | `/profile/[id]` | 查看搭子信息，发起约练 |
| 我的约练 | `/appointments` | 查看发出的/收到的约练，接受/拒绝/完成 |
| 聊天 | `/chat/[appointmentId]` | 约练确认后可聊天 |
| 我的主页 | `/my-profile` | 查看约练统计、收到的评价 |

## 模拟数据

已内置 12 个假用户，包含不同：
- 训练目标（增肌/减脂/塑形）
- 训练水平（新手/进阶/大佬）
- 健身项目（力量/有氧/瑜伽/搏击）
- 时间段（早晨/下午/晚上）

## 技术栈

- Next.js 16 (App Router + Turbopack)
- TypeScript
- Tailwind CSS 4
- React Context + localStorage 持久化

## 注意事项

- 所有数据存储在浏览器 localStorage，无真实后端
- 刷新页面后数据会保留
- 重置数据需清除浏览器 localStorage
