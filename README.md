# BPHoverTip — Power Apps Component Framework (PCF) 悬停提示控件

> **命名空间**: `Lenovo.MSPO.BPhovertip`  
> **控件名称**: `BPhovertipControl`  
> **版本**: `1.0.0`

---

## 目录

- [概述](#概述)
- [功能特性](#功能特性)
- [技术架构](#技术架构)
- [快速开始](#快速开始)
- [配置参数](#配置参数)
- [控件 DOM 结构](#控件-dom-结构)
- [样式主题](#样式主题)
- [独立测试模式](#独立测试模式)
- [构建与部署](#构建与部署)
- [项目结构](#项目结构)

---

## 概述

BPHoverTip 是一个基于 Microsoft Power Apps Component Framework (PCF) 开发的自定义控件。它为 Dynamics 365 / Power Apps Model-Driven App 表单中的 **Invoice Comments** 文本字段提供一个可配置的**悬停提示（Tooltip）** 功能。

当用户将鼠标悬停在字段左侧的 `?` 图标上时，会弹出自定义提示文字，帮助用户理解字段的填写要求。

### 使用场景

- 为表单字段附加业务说明，无需修改表单布局
- 替代传统的字段描述或帮助文本，减少界面占用
- 为国际用户提供配置化的多语言提示

---

## 功能特性

| 特性 | 说明 |
|------|------|
| **悬停提示** | 鼠标悬停 `?` 图标时弹出 Tooltip，移出后自动隐藏 |
| **可配置提示文字** | 通过 `tooltipText` 输入属性配置，默认值为 `【你今天开心吗?】` |
| **双向数据绑定** | 文本输入框与 `invoiceComments` 字段绑定，支持读写 |
| **独立测试模式** | 无需 PCF 框架，在浏览器中可直接打开测试页面 |
| **响应式布局** | 控件宽度自适应，与 D365 表单布局兼容 |
| **无外部依赖** | 纯 TypeScript + CSS 实现，无第三方运行时依赖 |

---

## 技术架构

### 技术栈

| 技术 | 用途 |
|------|------|
| **TypeScript** | 控件逻辑实现 |
| **CSS3** | 样式与动画 |
| **PCF SDK** (`@types/powerapps-component-framework`) | 类型定义与接口 |
| **pcf-scripts** | 构建工具链 |
| **ESLint** | 代码规范检查 |

### 控件生命周期

```
┌─────────────┐
│  constructor │  →  初始化控件实例
└──────┬──────┘
       ↓
┌─────────────┐
│    init     │  →  创建 DOM 结构、注册事件、设置初始值
└──────┬──────┘
       ↓
┌─────────────┐
│ updateView  │  →  当外部数据变化时更新 UI（单向同步）
└──────┬──────┘
       ↓
┌─────────────┐
│ getOutputs  │  →  返回当前值，通知宿主
└──────┬──────┘
       ↓
┌─────────────┐
│   destroy   │  →  清理 DOM 和资源
└─────────────┘
```

### 数据流

```
D365 表单 (Invoice Comments 字段)
        │
        ▼  [上下文传递参数]
┌───────────────────────────────┐
│  BPhovertipControl            │
│                               │
│  输入: tooltipText (string)   │
│  绑定: invoiceComments (string)│
│                               │
│  DOM 结构:                    │
│  ┌───────────────────────┐   │
│  │ [?] ┌──────────────┐  │   │
│  │      │ text input   │  │   │
│  │      └──────────────┘  │   │
│  └───────────────────────┘   │
│                               │
│  输出: invoiceComments         │
└───────────┬───────────────────┘
            │
            ▼  [通知输出变更]
D365 表单字段值更新
```

---

## 快速开始

### 前提条件

- Node.js ≥ 18.x
- npm ≥ 9.x
- .NET SDK 6.0+（PCF 工具链要求）
- Power Apps CLI（可选，用于部署到环境）

### 安装与构建

```bash
# 1. 安装依赖
npm install

# 2. 构建控件
npm run build

# 3. 启动开发服务器（实时预览）
npm start
```

### 在 Dynamics 365 中使用

1. 构建项目生成解决方案文件（`.zip`）
2. 登录 Power Apps Maker Portal
3. 将解决方案导入目标环境
4. 在表单编辑器中，将 `Invoice Comments` 字段的自定义控件替换为 `BPhovertipControl`
5. 配置 `tooltipText` 参数（可选）
6. 保存并发布表单

---

## 配置参数

### 输入属性

| 属性名 | 类型 | 必填 | 默认值 | 描述 |
|--------|------|------|--------|------|
| `invoiceComments` | `SingleLine.Text` | ✅ | — | 绑定的字段值，支持双向同步 |
| `tooltipText` | `SingleLine.Text` | ❌ | `【你今天开心吗?】` | 悬停提示文字内容 |

### 配置示例

在表单自定义控件属性中：

```
tooltipText: "请填写发票备注信息，最多 200 字。"
```

---

## 控件 DOM 结构

```html
<div class="invoice-comments-wrapper">
  <!-- ? 图标容器 -->
  <span class="help-icon-wrapper" role="button" tabindex="0" aria-label="帮助提示">
    <span class="help-icon-text">?</span>
    <!-- Tooltip 提示框 -->
    <span class="tooltip-text">提示文字内容</span>
  </span>
  <!-- 文本输入框 -->
  <input class="invoice-comments-input" type="text" />
</div>
```

### 布局顺序

```
[Label: "Invoice Comments"]  →  [? 图标]  →  [文本输入框]
```

- **? 图标**: 深蓝色圆形背景 + 白色问号，固定在输入框左侧
- **Tooltip**: 悬停时从图标右侧弹出，含左向箭头指示
- **输入框**: 自适应宽度，表单默认 focus 样式

---

## 样式主题

### ? 图标

| 属性 | 正常态 | 悬停态 |
|------|--------|--------|
| 背景色 | `#1a3a6b`（深蓝） | `#2a5a9b`（亮蓝） |
| 文字色 | `#ffffff` | `#ffffff` |
| 形状 | 正圆形（`border-radius: 50%`） | 同左 |
| 尺寸 | 24×24 px | 同左 |
| 动画 | — | `background-color 0.2s` |

### Tooltip 提示框

| 属性 | 值 |
|------|-----|
| 背景色 | `#2d2d2d`（深灰） |
| 文字色 | `#ffffff` |
| 最大宽度 | 220 px |
| 圆角 | 6 px |
| 内边距 | 8 px 14 px |
| 箭头方向 | 朝左（`::after` 伪元素） |
| 显隐动画 | `opacity 0.25s ease` |

---

## 独立测试模式

控件内置了**独立测试模式**，无需 PCF 框架或 Dynamics 365 环境即可在浏览器中预览。

### 触发条件

当控件在浏览器中直接加载，且检测到 `window.ComponentFramework` 不存在时，自动启动独立的 HTML 测试页面。

### 测试页面能力

- 渲染模拟的 D365 表单布局（"Invoice" 表单区域）
- 显示完整的控件 UI（? 图标 → 输入框）
- **Tooltip 文字编辑**: 修改提示文字并实时应用
- **字段值读取**: 输入内容后查看当前值

### 启动方式

```bash
# 方式一：通过 npm start 启动 PCF 开发服务器
npm start

# 方式二：直接在浏览器打开 test/standalone.html
```

### 测试页面截图（文字描述）

```
┌──────────────────────────────────────────┐
│  BPHoverTip — 控件测试页面               │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ Invoice                            │  │
│  │────────────────────────────────────│  │
│  │ Invoice Comments  [?] ┌──────────┐│  │
│  │                      │ 文本输入  ││  │
│  │                      └──────────┘│  │
│  └────────────────────────────────────┘  │
│                                          │
│  ⚙️ 配置测试                              │
│  提示文字：[____________] [应用]         │
│  当前字段值： (空)            [读取值]   │
│                                          │
│  ✅ 测试说明...                           │
└──────────────────────────────────────────┘
```

---

## 构建与部署

### 命令参考

| 命令 | 说明 |
|------|------|
| `npm run build` | 生产构建，输出到 `out/` 目录 |
| `npm run start` | 启动开发服务器 |
| `npm run start:watch` | 启动开发服务器并监听文件变化 |
| `npm run lint` | 代码规范检查 |
| `npm run lint:fix` | 自动修复代码规范问题 |
| `npm run clean` | 清理构建产物 |
| `npm run rebuild` | 清理后重新构建 |
| `npm run refreshTypes` | 刷新 PCF 类型定义 |

### 输出目录结构

构建产物位于 `out/controls/LinearInputControl/`：

```
out/controls/LinearInputControl/
├── ControlManifest.xml      # 控件清单
├── bundle.js                # 编译后的 JS bundle
└── css/
    └── LinearInputControl.css  # 样式文件
```

---

## 项目结构

```
BPHoverTip/
├── .atomcode/                     # AtomCode IDE 配置
├── LinearInputControl/            # 控件源码目录
│   ├── ControlManifest.Input.xml  # PCF 控件清单（输入）
│   ├── css/
│   │   └── LinearInputControl.css # 控件样式
│   ├── generated/
│   │   └── ManifestTypes.d.ts     # 自动生成的类型定义
│   └── index.ts                   # 控件主逻辑
├── out/                           # 构建输出
│   └── controls/LinearInputControl/
│       ├── ControlManifest.xml
│       ├── bundle.js
│       └── css/LinearInputControl.css
├── test/
│   └── standalone.html            # 独立测试页面
├── .gitignore
├── BPHoverTip.pcfproj             # PCF 项目文件
├── eslint.config.mjs              # ESLint 配置
├── package.json                   # NPM 依赖与脚本
├── pcfconfig.json                 # PCF 构建配置
├── tsconfig.json                  # TypeScript 配置
└── README.md                      # 本文件
```

---

## 开发扩展

### 自定义提示位置

修改 `LinearInputControl.css` 中的 `.tooltip-text` 定位属性：

```css
/* 改为上方弹出 */
.help-icon-wrapper .tooltip-text {
    top: auto;
    bottom: calc(100% + 10px);
    left: 50%;
    transform: translateX(-50%);
}

/* 修改箭头方向 */
.help-icon-wrapper .tooltip-text::after {
    top: 100%;
    right: auto;
    left: 50%;
    margin-top: 0;
    margin-left: -6px;
    border-color: #2d2d2d transparent transparent transparent;
}
```

### 支持多行提示

`tooltipText` 默认支持 `white-space: normal`，可直接包含换行符：

```
第一行说明\n\n第二行详细描述
```

### 国际化

在 `ControlManifest.Input.xml` 中展开 `resx` 资源文件即可支持多语言提示文字。

---

## License

本项目为内部业务组件，遵循 MIT License。

---

*文档版本: 1.0.0 | 最后更新: 2025-07*
