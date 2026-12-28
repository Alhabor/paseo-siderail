<p align="right">
  <a href="README.md">English</a> · <strong>简体中文</strong>
</p>

<p align="center">
  <img src="assets/icon.png" width="84" height="84" alt="SideRail 图标" />
</p>

<h1 align="center">SideRail</h1>

<p align="center">
  <strong>项目分组收纳，键盘瞬切直达。</strong><br />
  面向 <a href="https://paseo.sh">Paseo</a> 的分组侧边栏插件：支持项目分组与子分组、实时工作区与 PR/CI 状态、当前行左侧高亮光轨，以及严格跟随可见顺序的全端键盘快捷键跳转。
</p>

<p align="center">
  <img src="assets/00-thumbnail-zh-CN.png" alt="SideRail 封面：项目分组、左侧高亮光轨与 1–9 键帽角标" />
</p>

---

## 核心特性

SideRail 基于 MIT 协议的 [`finly/paseo-sidebar-plus`](https://github.com/finly/paseo-sidebar-plus) 衍生打造，专为键盘流与多设备重度 Paseo 用户优化：

- **严格跟随可见顺序的键盘跳转** —— `⌘1`–`⌘9` 与 `⌘[` / `⌘]` 完全按照 SideRail 当前屏幕上看到的顺序跳转（自动遵循置顶区、分组、子分组、状态/标签分区、折叠状态、行数上限、搜索和筛选结果）。
- **三种键帽角标模式（按住 / 常驻 / 关闭）** —— 可在「显示偏好 → 快捷键角标」中切换：按住 `⌘`/`Ctrl`/`Alt` 呼出、行尾常驻极简键帽，或纯键盘隐藏角标。
- **全设备与终端友好** —— 完整适配 macOS、Windows、Linux、Web、iPadOS/iOS 与 Android；macOS 终端内 `⌘` 快捷键照常可用，Windows/Linux 终端内自动让出 `Ctrl` 组合键。
- **标志性左侧光轨与细腻动效** —— 3px 主题色竖向光轨标识当前活动工作区；支持可打断的平滑折叠/展开手风琴动画、箭头旋转、拖拽微抬阴影与滑动插入导轨、键帽弹出及悬停过渡，并可在 **显示偏好 → 动画效果** 开关（自动遵循系统「减弱动态效果」）。
- **分组收纳与跨端同步** —— 支持分组与一层子分组、配色图标/Emoji、分区显示上限与批量安全归档，配置保存在守护进程主机上自动同步至桌面与移动端。

---

## 界面预览

### 深色主题：分组、子分组与按住 ⌘ 显示 1–9 角标
![SideRail 深色主题主图：嵌套分组、PR 与检查状态、左侧光轨与 1–9 角标](assets/01-hero-zh-CN.png)

### 显示偏好与全端快捷键配置
![SideRail 显示偏好（含按住/常驻/关闭角标切换）与设置快捷键页面](assets/02-preferences-shortcuts-zh-CN.png)

### 浅色主题与按状态分组
![SideRail 浅色主题按状态分组展示](assets/03-light-mode.png)

---

## 快捷键一览

全部动作均可在 **设置 → 快捷键 → SideRail** 中查看与自定义改键。

| 平台 | 跳转到可见工作区 1–9 | 上一个 / 下一个工作区 | 终端焦点行为 |
| --- | --- | --- | --- |
| **macOS 桌面端** | `⌘1` – `⌘9` | `⌘[` / `⌘]` | 终端内同样可用 |
| **Windows / Linux 桌面端** | `Ctrl+1` – `Ctrl+9` | `Ctrl+[` / `Ctrl+]` | 终端获焦时自动让出 `Ctrl` 键 |
| **Web 浏览器** | `Alt+1` – `Alt+9` | `Alt+[` / `Alt+]` | 避开浏览器标签页快捷键 |
| **iPadOS / iOS（外接键盘）** | `⌘1` – `⌘9` | `⌘[` / `⌘]` | 原生 Action（零 DOM 依赖） |
| **Android（外接键盘）** | `Ctrl+1` – `Ctrl+9` | `Ctrl+[` / `Ctrl+]` | 原生 Action（零 DOM 依赖） |

此外还可在 Command Center（`⌘K` / `Ctrl+K`）中运行 **切换 SideRail 侧边栏**，或为其绑定专属快捷键，一键在 SideRail 与 Paseo 默认侧边栏之间切换。

---

## 安装方式

要求守护进程 Paseo `>=0.16.0`，客户端应用 `>0.19.2`。

```bash
# 从 GitHub 直接安装
paseo plugin add git:Alhabor/paseo-siderail

# 通过 Paseo 官方插件市场安装（审核上架后）
paseo plugin add Alhabor/siderail
```

安装后前往 **设置 → 侧边栏 → 侧边栏视图** 选择 **SideRail** 即可启用。

---

## 本地开发

```bash
git clone https://github.com/Alhabor/paseo-siderail.git
cd paseo-siderail
npm install
npm run typecheck
paseo plugin install "$PWD" --id siderail
paseo plugin reload siderail
```

---

## 致谢与协议

[MIT License](LICENSE)。

基于 [`finly/paseo-sidebar-plus`](https://github.com/finly/paseo-sidebar-plus)（`Copyright (c) 2026 finly`）衍生开发，由 [Alhabor](https://github.com/Alhabor) 作为 **SideRail** 持续完善与维护。
