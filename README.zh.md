# dsh-usage-stats

> 🌐 English: [README.md](README.md)

DeepSeek Harness Web 界面的**使用统计看板 + 归档会话管理**插件：侧边栏「使用统计」入口打开整页看板——token 总量、会话/消息数量、活跃天数、连续天数、最常用模型六张统计卡片，GitHub 风格活跃度热力图，每日 token 按模型堆叠柱状图，模型用量环形图；侧边栏工作区列表下方新增「归档会话」区块，可查看被隐藏的归档会话（标题/时间/token 用量）并一键恢复。

![看板概览：统计卡片与活跃度热力图](assets/screenshots/screenshot-1.png)

![图表区：每日 Token 用量与模型占比环形图](assets/screenshots/screenshot-2.png)

## 特性

- 📊 **六张统计卡片**：tokens 总量 / 会话数量 / 消息数量 / 活跃天数 / 当前连续天数 / 最常用模型（含占比）
- 🔥 **活跃度热力图**：GitHub 风格按日消息数着色，悬停查看当天消息数与 token 数
- 📈 **每日 Token 用量**：按模型分色的堆叠柱状图，悬停查看当天各模型明细
- 🍩 **模型用量环形图**：各模型 token 占比排行（环心为总量，右侧排行可滚动）
- ⏱️ **时间范围切换**：最近 7 天 / 最近 30 天，一键刷新
- 🗄️ **归档会话管理**：侧边栏「归档会话」区块展示已归档会话（标题/相对时间/token 用量），「恢复」按钮取消归档、点击行直接打开会话
- 🔒 **仅本机访问**：/usage-stats/* 数据路由仅接受回环地址请求，不向局域网暴露会话数据
- 📦 **零依赖前端**：图表全部手写 SVG，客户端包自包含

## 安装

```sh
dsh plugin --profile web add https://github.com/lbl61/dsh-usage-stats/archive/refs/tags/v1.0.1.tar.gz
```

或手动安装（bundle 形态）：
1. 解压 `dsh-usage-stats` 到 `~/.dsh/profiles/web/node_modules/dsh-usage-stats/`
2. 在 `~/.dsh/profiles/web/package.json` 的 `dsh.profile.bundles` 数组加入 `"dsh-usage-stats"`
3. 重启 `dsh web`（DSH Desktop：完全退出再打开，或在 DevTools 控制台执行 `window.dshDesktop.restartService()`）

## 使用

1. 点击侧边栏底部的「使用统计」入口打开看板
2. 顶部切换「最近 7 天 / 最近 30 天」，右下角「刷新」重新扫描会话日志
3. 侧边栏「归档会话」区块：点击标题行展开列表 → 「恢复」把会话放回聊天列表，或点击会话行直接打开

## 工作原理

- **宿主半**：扫描 dsh 会话日志仓库（`~/.dsh/sessions`，zstd 帧拼接的 JSONL 会话产物，逐帧解码、单帧损坏自动跳过），按 (mtime, size) 缓存每文件的聚合结果，只增量重解变更日志，经 `/usage-stats/*` 只读路由提供给浏览器；恢复归档走 workspaceRegistry 自身的串行化变更路径（与官方归档实现一致），会话列表会自动同步
- **客户端半**：DOM 层注入侧边栏入口与归档区块（无槽位依赖，随 React 重渲染自愈），看板以独立 React 根挂载到中栏，与任务面板/SSH 面板互斥占用

## 卸载

1. 从 `~/.dsh/profiles/web/package.json` 的 `dsh.profile.bundles` 移除 `dsh-usage-stats`
2. 删除 `~/.dsh/profiles/web/node_modules/dsh-usage-stats/`
3. 重启 `dsh web`

## 许可

MIT