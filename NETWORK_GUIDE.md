# 📡 局域网设备代理配置指南

本文档介绍如何在局域网中的其他设备上使用 Sing-box 代理服务。

## 📋 目录

- [前提条件](#前提条件)
- [获取服务器信息](#获取服务器信息)
- [设备配置指南](#设备配置指南)
  - [Windows 配置](#windows-配置)
  - [macOS 配置](#macos-配置)
  - [iOS 配置](#ios-配置)
  - [Android 配置](#android-配置)
  - [Linux 配置](#linux-配置)
- [浏览器配置](#浏览器配置)
- [测试连接](#测试连接)
- [常见问题](#常见问题)

---

## 前提条件

### 1. 服务器端配置

确保你的 Sing-box 配置文件包含以下设置：

```json
{
  "inbounds": [
    {
      "type": "http",
      "tag": "http-in",
      "listen": "0.0.0.0",
      "listen_port": 7890,
      "sniff": true,
      "sniff_override_destination": true
    }
  ]
}
```

**重要参数说明：**
- `listen: "0.0.0.0"` - 允许局域网访问
- `listen_port: 7890` - 代理端口（可自定义）
- `type: "http"` - HTTP 代理协议

### 2. 防火墙设置

确保服务器防火墙允许代理端口（默认 7890）：

```bash
# Ubuntu/Debian
sudo ufw allow 7890/tcp
sudo ufw reload

# CentOS/RHEL
sudo firewall-cmd --add-port=7890/tcp --permanent
sudo firewall-cmd --reload

# 查看防火墙状态
sudo ufw status     # Ubuntu/Debian
sudo firewall-cmd --list-all  # CentOS/RHEL
```

---

## 获取服务器信息

### 查找服务器 IP 地址

```bash
# 方法 1: 使用 ip 命令
ip addr show | grep inet

# 方法 2: 使用 ifconfig
ifconfig | grep inet

# 方法 3: 使用 hostname
hostname -I
```

**示例输出：**
```
192.168.1.100  # 这就是你的局域网 IP
```

### 代理服务器信息

记录以下信息：
- **代理类型**: HTTP
- **服务器地址**: `192.168.1.100` (你的服务器 IP)
- **端口**: `7890` (或你设置的端口)

---

## 设备配置指南

### Windows 配置

#### 方法 1: 系统代理设置（推荐）

1. **打开设置**
   - 按 `Win + I` 打开设置
   - 选择 `网络和 Internet`
   - 点击左侧 `代理`

2. **手动设置代理**
   - 找到 `手动设置代理` 部分
   - 打开 `使用代理服务器` 开关
   - **HTTP 代理**：填写 `192.168.1.100:7890`
   - 勾选 `不对本地(Intranet)地址使用代理服务器`
   - 点击 `保存`

#### 方法 2: Internet 选项

1. 打开 `Internet 选项`（控制面板 → 网络和 Internet）
2. 选择 `连接` 标签
3. 点击 `局域网设置`
4. 勾选 `为 LAN 使用代理服务器`
5. **地址**: `192.168.1.100`
6. **端口**: `7890`
7. 点击 `确定`

#### 方法 3: 使用命令行

```cmd
# 设置代理
netsh winhttp set proxy 192.168.1.100:7890

# 查看代理设置
netsh winhttp show proxy

# 取消代理
netsh winhttp reset proxy
```

---

### macOS 配置

#### 系统代理设置

1. **打开系统偏好设置**
   - 点击苹果菜单  → `系统偏好设置`
   - 选择 `网络`

2. **配置代理**
   - 选择当前使用的网络（Wi-Fi 或以太网）
   - 点击 `高级...` 按钮
   - 选择 `代理` 标签

3. **设置 HTTP 代理**
   - 勾选 `网页代理 (HTTP)`
   - **网页代理服务器**: `192.168.1.100`
   - **端口**: `7890`
   - 勾选 `安全网页代理 (HTTPS)` 并使用相同设置
   - 点击 `好` → `应用`

#### 使用命令行

```bash
# 获取网络服务名称
networksetup -listallnetworkservices

# 设置代理（替换 "Wi-Fi" 为你的网络服务名称）
networksetup -setwebproxy "Wi-Fi" 192.168.1.100 7890
networksetup -setsecurewebproxy "Wi-Fi" 192.168.1.100 7890

# 启用代理
networksetup -setwebproxystate "Wi-Fi" on
networksetup -setsecurewebproxystate "Wi-Fi" on

# 查看代理设置
networksetup -getwebproxy "Wi-Fi"

# 关闭代理
networksetup -setwebproxystate "Wi-Fi" off
networksetup -setsecurewebproxystate "Wi-Fi" off
```

---

### iOS 配置

#### Wi-Fi 代理设置

1. **打开设置**
   - 打开 `设置` 应用
   - 点击 `Wi-Fi`

2. **配置代理**
   - 点击已连接的 Wi-Fi 网络右侧的 `ⓘ` 图标
   - 滚动到底部，找到 `HTTP 代理`
   - 选择 `手动`

3. **填写代理信息**
   - **服务器**: `192.168.1.100`
   - **端口**: `7890`
   - **鉴定**: 关闭（除非服务器需要认证）
   - 点击左上角 `< Wi-Fi` 返回

4. **保存设置**
   - 设置会自动保存

#### 快速切换技巧

- 在 `HTTP 代理` 设置中，可以在 `关闭` 和 `手动` 之间快速切换
- 不需要时选择 `关闭` 即可

---

### Android 配置

#### Wi-Fi 代理设置

1. **打开设置**
   - 打开 `设置` 应用
   - 点击 `网络和互联网` 或 `WLAN`

2. **修改网络**
   - 长按已连接的 Wi-Fi 网络
   - 选择 `修改网络` 或点击设置图标

3. **高级选项**
   - 展开 `高级选项`
   - 找到 `代理` 设置

4. **配置代理**
   - 选择 `手动`
   - **代理服务器主机名**: `192.168.1.100`
   - **代理服务器端口**: `7890`
   - **绕过代理的主机名**: `localhost,127.0.0.1`
   - 点击 `保存`

#### 使用第三方应用（推荐）

对于更灵活的代理管理，可以使用：
- **Proxy Manager** - 快速切换代理
- **ProxyDroid** - 全局代理（需要 root）

---

### Linux 配置

#### GNOME 桌面环境

1. **打开设置**
   ```bash
   gnome-control-center
   ```

2. **配置代理**
   - 选择 `网络`
   - 点击 `网络代理`
   - 选择 `手动`
   - **HTTP 代理**: `192.168.1.100` 端口 `7890`
   - **HTTPS 代理**: `192.168.1.100` 端口 `7890`
   - 点击 `应用系统范围`

#### 命令行设置

**临时设置（当前终端）：**

```bash
export http_proxy="http://192.168.1.100:7890"
export https_proxy="http://192.168.1.100:7890"
export HTTP_PROXY="http://192.168.1.100:7890"
export HTTPS_PROXY="http://192.168.1.100:7890"

# 不代理本地地址
export no_proxy="localhost,127.0.0.1,::1"
```

**永久设置（所有终端）：**

编辑 `~/.bashrc` 或 `~/.zshrc`：

```bash
# 添加到文件末尾
export http_proxy="http://192.168.1.100:7890"
export https_proxy="http://192.168.1.100:7890"
export no_proxy="localhost,127.0.0.1,::1"
```

然后重新加载：
```bash
source ~/.bashrc  # 或 source ~/.zshrc
```

#### APT 代理设置

编辑 `/etc/apt/apt.conf.d/proxy.conf`：

```bash
sudo nano /etc/apt/apt.conf.d/proxy.conf
```

添加内容：
```
Acquire::http::Proxy "http://192.168.1.100:7890";
Acquire::https::Proxy "http://192.168.1.100:7890";
```

---

## 浏览器配置

### Chrome/Edge

1. **打开设置**
   - 点击右上角三点菜单 → `设置`
   - 搜索 `代理` 或 `proxy`
   - 点击 `打开您计算机的代理设置`

2. **配置代理**
   - 按照操作系统的配置方法设置

### Firefox

1. **打开设置**
   - 点击右上角三条横线菜单 → `设置`
   - 滚动到底部，点击 `网络设置` 旁的 `设置...`

2. **配置代理**
   - 选择 `手动配置代理`
   - **HTTP 代理**: `192.168.1.100` 端口 `7890`
   - 勾选 `也将此代理用于 HTTPS`
   - **不使用代理**: `localhost, 127.0.0.1`
   - 点击 `确定`

### Safari (macOS)

Safari 使用系统代理设置，按照 [macOS 配置](#macos-配置) 部分设置即可。

---

## 测试连接

### 方法 1: 使用浏览器

1. 配置代理后，访问以下网站测试：
   - [https://www.google.com](https://www.google.com)
   - [https://www.youtube.com](https://www.youtube.com)
   - [https://ip.sb](https://ip.sb) - 查看当前 IP 地址

2. 如果能正常访问，说明代理配置成功

### 方法 2: 使用 curl 命令

```bash
# 测试 HTTP 代理
curl -x http://192.168.1.100:7890 https://www.google.com

# 测试并显示详细信息
curl -v -x http://192.168.1.100:7890 https://www.google.com

# 测试 IP 地址
curl -x http://192.168.1.100:7890 https://ip.sb
```

### 方法 3: 检查服务器日志

在服务器上查看 Sing-box 日志：

```bash
# 实时查看日志
journalctl -u sing-box -f

# 查看最近的日志
journalctl -u sing-box -n 50
```

成功的连接会显示类似：
```
INFO inbound/http: inbound connection from 192.168.1.xxx
```

---

## 常见问题

### ❓ 无法连接到代理服务器

**可能原因和解决方法：**

1. **防火墙阻止**
   ```bash
   # 检查防火墙状态
   sudo ufw status
   # 确保 7890 端口开放
   sudo ufw allow 7890/tcp
   ```

2. **服务器未启动**
   ```bash
   # 检查 Sing-box 状态
   systemctl status sing-box
   # 启动服务
   sudo systemctl start sing-box
   ```

3. **IP 地址错误**
   - 确认服务器 IP: `hostname -I`
   - 确认客户端在同一局域网

4. **端口错误**
   - 检查配置文件中的 `listen_port`
   - 确保客户端使用相同端口

### ❓ 连接缓慢或超时

**解决方法：**

1. **检查 DNS 设置**
   - 确保使用 DoH (DNS over HTTPS)
   - 避免使用 UDP DNS (223.5.5.5)

2. **优化代理节点**
   - 选择延迟较低的节点
   - 使用 `urltest` 自动选择

3. **检查网络质量**
   ```bash
   # 测试到服务器的延迟
   ping 192.168.1.100
   ```

### ❓ 某些应用无法使用代理

**解决方法：**

1. **应用不支持系统代理**
   - 某些应用需要单独配置代理
   - 查看应用的代理设置选项

2. **使用全局代理模式**
   - Windows: 使用 Proxifier
   - macOS: 使用 Surge 或 ClashX
   - Linux: 使用 iptables 透明代理

### ❓ 设置代理后无法访问本地资源

**解决方法：**

添加本地地址到代理例外列表：

- **Windows/macOS**: 在代理设置中添加
  ```
  localhost, 127.0.0.1, 192.168.*, 10.*, *.local
  ```

- **Linux**: 设置 `no_proxy` 环境变量
  ```bash
  export no_proxy="localhost,127.0.0.1,192.168.0.0/16,10.0.0.0/8"
  ```

### ❓ 如何快速切换代理开关？

**各平台快捷方式：**

- **Windows**: 创建批处理脚本切换
- **macOS**: 使用快捷键或创建自动化脚本
- **iOS/Android**: 在 Wi-Fi 设置中快速切换
- **Chrome**: 使用扩展如 SwitchyOmega

---

## 🔒 安全建议

1. **仅在受信任的局域网使用**
   - 不要在公共 Wi-Fi 中开放代理
   - 确保局域网安全

2. **考虑添加认证**
   - 对于长期使用，建议添加用户名密码认证
   - 防止未授权访问

3. **监控使用情况**
   - 定期查看日志
   - 发现异常立即断开

4. **使用防火墙**
   - 只允许特定 IP 段访问
   - 使用 iptables 或 ufw 限制

---

## 📚 参考资源

- [Sing-box 官方文档](https://sing-box.sagernet.org/zh/)
- [HTTP 代理协议说明](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Proxy_servers_and_tunneling)
- [防火墙配置指南](https://wiki.archlinux.org/title/Uncomplicated_Firewall)

---

## 📞 获取帮助

如果遇到问题：

1. 检查服务器日志：`journalctl -u sing-box -f`
2. 验证配置文件：`sing-box check -c config.json`
3. 测试网络连接：`ping 服务器IP`
4. 查看防火墙状态：`sudo ufw status`

---

**最后更新**: 2025-10-26
