# 🚀 Sing-box 配置转换器

一个现代化的 Web 应用，用于将 Provider 配置文件转换为 Sing-box 可用的配置格式。

## ✨ 功能特性

- 🔄 **智能转换** - 自动识别并转换多种配置格式
- 🎨 **现代界面** - 基于 React + Vite 的响应式设计
- 🛡️ **版本兼容** - 完全支持 Sing-box 1.12.0+ 新格式
- 🌐 **局域网支持** - 生成支持局域网访问的配置
- 🎛️ **Clash API** - 可选启用 Web 管理面板
- 📋 **一键操作** - 复制、下载配置文件

## 📦 支持的格式

### 输入格式
- ✅ Shadowsocks (ss://)
- ✅ VMess (vmess://)
- ✅ Trojan (trojan://)
- ✅ VLESS (vless://)
- ✅ JSON 格式（包括 Sing-box 完整配置）
- ✅ YAML 格式

### 输出格式
- 完整的 Sing-box JSON 配置
- 符合最新 1.12.0+ 标准
- 自动补全缺失部分（DNS、路由、入站等）

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 `http://localhost:5173` 即可使用。

### 构建生产版本

```bash
npm run build
```

## 📖 使用指南

### 基本使用

1. **输入配置** - 在左侧粘贴 Provider 配置或代理链接
2. **配置选项** - 调整日志级别、端口等参数
3. **转换** - 点击"转换配置"按钮
4. **获取结果** - 复制或下载生成的 Sing-box 配置

### 高级选项

#### Clash API 配置

启用 Clash API 后可以通过 Web 面板管理代理：

- **端口**: 自定义 API 端口（默认 9090）
- **监听地址**: 选择本机或允许外部访问
- **Web UI**: 支持 MetaCubeXD、YACD-Meta、Zashboard
- **管理密钥**: 自动生成或自定义密钥

访问面板：`http://服务器IP:9090/ui`

## 🌐 局域网设备配置

生成的配置默认支持局域网访问（监听 `0.0.0.0`）。

**详细配置指南**: 请查看 [📡 局域网设备代理配置指南](./NETWORK_GUIDE.md)

包含以下平台的详细配置步骤：
- 💻 Windows
- 🍎 macOS
- 📱 iOS
- 🤖 Android
- 🐧 Linux

## 🔧 配置说明

### DNS 配置

自动生成的 DNS 配置：
- 使用 DoH (DNS over HTTPS) 加密 DNS
- 支持国内外 DNS 分流
- 广告拦截规则

### 路由配置

智能路由规则：
- 国内直连
- 国外代理
- 广告拦截
- 流媒体分流（Netflix、YouTube 等）

### 兼容性

- ✅ Sing-box 1.12.0+
- ✅ 自动迁移旧格式配置
- ✅ 移除所有废弃警告

## 📂 项目结构

```
SingBoxConfigCreater/
├── src/
│   ├── App.jsx              # 主应用组件
│   ├── App.css              # 应用样式
│   ├── utils/
│   │   └── converter.js     # 配置转换核心逻辑
│   └── ...
├── NETWORK_GUIDE.md         # 局域网配置指南
└── README.md                # 项目说明
```

## 🛠️ 技术栈

- **框架**: React 18
- **构建工具**: Vite
- **语言**: JavaScript
- **样式**: CSS3

## 📝 更新日志

### 最新版本

- ✅ 完全兼容 Sing-box 1.12.0+
- ✅ 使用新版 DNS 服务器格式
- ✅ 自动添加 `default_domain_resolver`
- ✅ 移除废弃的 outbound DNS 规则
- ✅ 优化 DNS 配置（使用 DoH）
- ✅ 支持局域网访问（0.0.0.0）
- ✅ Clash API 支持
- ✅ 多种 Web UI 选择

## 🔗 相关链接

- [Sing-box 官方文档](https://sing-box.sagernet.org/zh/)
- [配置迁移指南](https://sing-box.sagernet.org/migration/)
- [Clash API 文档](https://sing-box.sagernet.org/configuration/experimental/clash-api/)

## 📄 许可证

MIT License

---

**注意**: 本项目仅用于配置文件格式转换，请确保遵守当地法律法规。
