# NonText Generator

**NonText** 是一个现代化、双语支持的随机文本生成器。它提供了一个功能强大的 RESTful API，用于生成各种逻辑级别的占位符文本、测试数据或创意写作素材，还提供了一个拥有 **Glassmorphism（毛玻璃）** 设计风格的精美 Web 可视化操作界面。

![Project Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## ✨ 特性 (Features)

- **🎨 现代化 UI 设计**: 采用 Tailwind CSS 构建的可视化界面，支持 **深色/浅色模式 (Dark/Light Mode)** 自动切换。
- **🌍 双语支持**: 原生支持 **简体中文** 和 **English**，界面与生成内容均可无缝切换。
- **🧠 智能逻辑分级**: 提供 0-5 级逻辑控制，从完全随机的字符到结构严谨的主题段落。
- **🛠️ 纯净 API 模式**: 自带可视化页面服务，后端核心逻辑独立，通过 `server.js` 配置，项目不仅可用作全栈应用，也可作为纯 API 服务运行。
- **⚡ 高效日志系统**: 自带 CLI 和日志系统，简洁明了，方便调试和监控。

## 🚀 快速开始 (Getting Started)

### 环境要求

- Node.js (v14.0.0 或更高版本)
- npm 或 pnpm

### 安装

1. 克隆项目：

```bash
git clone <repository-url>
cd nontext
```

2. 安装依赖：

```bash
npm install
# 或者
pnpm install
```

3. 启动服务器：

```bash
npm start
# 开发模式
npm run dev
```

4. 访问应用：

- 浏览器打开: `http://localhost:3000`
- API 地址: （POST）`http://localhost:3000/api/generate`

## 📖 API 文档 (API Documentation)

项目提供统一规范的 REST API 接口。

### 生成文本

- **URL**: `POST /api/generate`
- **Content-Type**: `application/json`

#### 请求参数 (Request Body)

| 参数           | 类型   | 必填 | 默认值 | 描述                                  |
| :------------- | :----- | :--- | :----- | :------------------------------------ |
| `length`       | Number | 是   | -      | 生成文本的长度 (1-10000)              |
| `language`     | String | 是   | -      | 语言代码: `"en"` 或 `"zh"`            |
| `logicLevel`   | Number | 是   | -      | 逻辑级别: `0` (随机) - `5` (高级结构) |
| `includeWords` | Array  | 否   | `[]`   | 必须包含的词汇列表                    |
| `excludeWords` | Array  | 否   | `[]`   | 需要排除的词汇列表                    |

#### 响应格式 (Response)

所有响应均遵循统一的 JSON 结构。

**成功响应 (200 OK):**

```json
{
    "code": 200,
    "message": "success",
    "data": {
        "text": "这里是生成的随机文本内容..."
    }
}
```

**错误响应 (e.g. 400 Bad Request):**

```json
{
    "code": 400,
    "message": "Invalid parameters",
    "data": []
}
```

#### cURL 示例

```bash
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "length": 100,
    "language": "zh",
    "logicLevel": 3,
    "includeWords": ["NonText", "北京"],
    "excludeWords": ["美国", "纽约"]
  }'
```

## ⚙️ 配置 (Configuration)

在 `server.js` 中可以根据部署需求调整以下配置：

### 1. 启用/禁用前端页面

如果你只想将本项目作为纯 API 服务（Headless CMS 风格）运行，可以在 `server.js` 顶部修改：

```javascript
// server.js
const ENABLE_HTML = false; // 设置为 false 即可禁用前端页面访问
```

当设置为 `false` 时，访问 `http://localhost:3000/` 将显示 "Cannot GET /" 提示，且静态资源服务会被关闭，如果你希望精简项目结构，也可以直接删除 `public/` 目录，但这也意味着你将再也无法通过浏览器访问可视化界面。

### 2. 端口端口

默认运行在 `3000` 端口。可以通过环境变量修改：

```bash
npm start -- -p 8080
# 或
node server.js -p 8080
```

## 📂 项目结构

```
nontext/
├── data/                  # 词库与句式模版数据
│   ├── en_words.json
│   ├── zh_words.json
│   └── sentence_patterns.json
├── lib/                   # 核心库
│   └── textGenerator.js   # 文本生成逻辑实现
├── public/                # 静态资源 (Frontend)
│   ├── css/
│   ├── js/
│   ├── locales/           # i18n 翻译文件
│   └── index.html
├── server.js              # Express 服务器入口
├── package.json
└── README.md
```

## 📄 许可证

本项目采用 MIT 许可证。详见 LICENSE 文件。
