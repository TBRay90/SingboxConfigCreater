import { useState } from 'react'
import './App.css'
import { parseProviderConfig, convertToSingBox, validateSingBoxConfig } from './utils/converter'

function App() {
  const [providerInput, setProviderInput] = useState('')
  const [singboxOutput, setSingboxOutput] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [options, setOptions] = useState({
    logLevel: 'info',
    mixedPort: 7890,
    enableClashAPI: false,
    clashAPIPort: 9090,
    clashAPIListen: '127.0.0.1',
    clashAPISecret: generateRandomSecret(),
    clashUIType: 'metacubexd'
  })

  // 生成随机密钥
  function generateRandomSecret() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let secret = '';
    for (let i = 0; i < 32; i++) {
      secret += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return secret;
  }

  const handleConvert = () => {
    try {
      setError('')
      setSuccess('')
      
      if (!providerInput.trim()) {
        setError('请输入Provider配置内容')
        return
      }
      
      // 解析Provider配置
      const providerData = parseProviderConfig(providerInput)
      
      // 转换为Sing-box配置
      const singboxConfig = convertToSingBox(providerData, options)
      
      // 验证配置
      const validation = validateSingBoxConfig(singboxConfig)
      if (!validation.valid) {
        setError('配置验证失败: ' + validation.errors.join(', '))
        return
      }
      
      // 格式化输出
      const output = JSON.stringify(singboxConfig, null, 2)
      setSingboxOutput(output)
      setSuccess('转换成功！')
      
    } catch (err) {
      setError('转换失败: ' + err.message)
      console.error(err)
    }
  }

  const handleDownload = () => {
    if (!singboxOutput) {
      setError('没有可下载的配置')
      return
    }
    
    const blob = new Blob([singboxOutput], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'config.json'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    setSuccess('配置文件已下载')
  }

  const handleCopy = async () => {
    if (!singboxOutput) {
      setError('没有可复制的内容')
      return
    }
    
    try {
      await navigator.clipboard.writeText(singboxOutput)
      setSuccess('已复制到剪贴板')
    } catch (err) {
      setError('复制失败: ' + err.message)
    }
  }

  const loadExample = () => {
    const example = `# 示例 1: Shadowsocks
ss://YWVzLTI1Ni1nY206cGFzc3dvcmQ=@example.com:8388#Example%20SS

# 示例 2: VMess
vmess://eyJhZGQiOiJleGFtcGxlLmNvbSIsImFpZCI6IjAiLCJob3N0IjoiIiwiaWQiOiIxMjM0NTY3OC0xMjM0LTEyMzQtMTIzNC0xMjM0NTY3ODkwYWIiLCJuZXQiOiJ0Y3AiLCJwYXRoIjoiIiwicG9ydCI6IjQ0MyIsInBzIjoiRXhhbXBsZSBWTWVzcyIsInNjeSI6ImF1dG8iLCJzbmkiOiIiLCJ0bHMiOiJ0bHMiLCJ0eXBlIjoibm9uZSIsInYiOiIyIn0=

# 示例 3: Trojan
trojan://password@example.com:443?sni=example.com#Example%20Trojan

# 也支持直接粘贴 Sing-box 格式的 JSON 配置文件！
# 如果是 Sing-box 格式，将自动补全缺失的部分`
    
    setProviderInput(example)
    setError('')
    setSuccess('已加载示例配置')
  }

  return (
    <div className="app">
      <header>
        <h1>🚀 Sing-box 配置转换器</h1>
        <p>将 Provider 配置文件转换为 Sing-box 可用的配置</p>
      </header>

      <div className="main-content">
        <div className="input-section">
          <div className="section-header">
            <h2>Provider 配置输入</h2>
            <button onClick={loadExample} className="btn-secondary">
              加载示例
            </button>
          </div>
          <textarea
            value={providerInput}
            onChange={(e) => setProviderInput(e.target.value)}
            placeholder="在此粘贴你的 Provider 配置文件内容...&#10;&#10;支持格式：&#10;- ss:// (Shadowsocks)&#10;- vmess:// (VMess)&#10;- trojan:// (Trojan)&#10;- vless:// (VLESS)&#10;- JSON 格式（包括 Sing-box 完整配置）&#10;- YAML 格式&#10;&#10;💡 如果你的文件已经是 Sing-box 格式，将自动识别并补全缺失的配置！"
            rows={15}
          />
          
          <div className="options">
            <h3>转换选项</h3>
            <div className="option-group grid">
              <label>
                日志级别:
                <select 
                  value={options.logLevel} 
                  onChange={(e) => setOptions({...options, logLevel: e.target.value})}
                >
                  <option value="trace">trace</option>
                  <option value="debug">debug</option>
                  <option value="info">info</option>
                  <option value="warn">warn</option>
                  <option value="error">error</option>
                </select>
              </label>
              
              <label>
                代理端口:
                <input 
                  type="number" 
                  value={options.mixedPort}
                  onChange={(e) => setOptions({...options, mixedPort: parseInt(e.target.value)})}
                  min="1024"
                  max="65535"
                />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  HTTP 代理端口（监听 0.0.0.0，支持局域网访问）
                </span>
              </label>
            </div>
            
            <div className="option-group">
              <label className="checkbox-label">
                <input 
                  type="checkbox" 
                  checked={options.enableClashAPI}
                  onChange={(e) => setOptions({...options, enableClashAPI: e.target.checked})}
                />
                <span>启用 Clash API（用于 Web 面板管理）</span>
              </label>
              
              {options.enableClashAPI && (
                <>
                  <label>
                    API 端口:
                    <input 
                      type="number" 
                      value={options.clashAPIPort}
                      onChange={(e) => setOptions({...options, clashAPIPort: parseInt(e.target.value)})}
                      min="1024"
                      max="65535"
                    />
                  </label>
                  
                  <label>
                    监听地址:
                    <select 
                      value={options.clashAPIListen}
                      onChange={(e) => setOptions({...options, clashAPIListen: e.target.value})}
                    >
                      <option value="127.0.0.1">仅本机访问 (127.0.0.1)</option>
                      <option value="0.0.0.0">允许外部访问 (0.0.0.0)</option>
                    </select>
                  </label>
                  
                  <label>
                    Web UI 选择:
                    <select 
                      value={options.clashUIType}
                      onChange={(e) => setOptions({...options, clashUIType: e.target.value})}
                    >
                      <option value="metacubexd">MetaCubeXD（推荐）</option>
                      <option value="yacd-meta">YACD-Meta</option>
                      <option value="zashboard">Zashboard</option>
                    </select>
                  </label>
                  
                  <label>
                    管理密钥:
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input 
                        type="text" 
                        value={options.clashAPISecret}
                        onChange={(e) => setOptions({...options, clashAPISecret: e.target.value})}
                        style={{ flex: 1 }}
                        placeholder="请输入管理密钥"
                      />
                      <button 
                        type="button"
                        onClick={() => setOptions({...options, clashAPISecret: generateRandomSecret()})}
                        className="btn-secondary"
                        style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                      >
                        随机生成
                      </button>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      访问 Web 面板时需要输入此密钥
                    </span>
                  </label>
                </>
              )}
            </div>
          </div>
          
          <button onClick={handleConvert} className="btn-primary">
            🔄 转换配置
          </button>
        </div>

        <div className="output-section">
          <div className="section-header">
            <h2>Sing-box 配置输出</h2>
            <div className="btn-group">
              <button 
                onClick={handleCopy} 
                className="btn-secondary"
                disabled={!singboxOutput}
              >
                📋 复制
              </button>
              <button 
                onClick={handleDownload} 
                className="btn-secondary"
                disabled={!singboxOutput}
              >
                💾 下载
              </button>
            </div>
          </div>
          <textarea
            value={singboxOutput}
            readOnly
            placeholder="转换后的 Sing-box 配置将显示在这里..."
            rows={15}
          />
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          ❌ {error}
        </div>
      )}
      
      {success && (
        <div className="alert alert-success">
          ✅ {success}
        </div>
      )}

      <footer>
        <p>
          参考文档: <a href="https://sing-box.sagernet.org/zh/configuration/" target="_blank" rel="noopener noreferrer">
            Sing-box 官方配置文档
          </a>
          {' | '}
          <a href="https://sing-box.sagernet.org/migration/" target="_blank" rel="noopener noreferrer">
            迁移指南
          </a>
          {' | '}
          <a href="https://sing-box.sagernet.org/configuration/experimental/clash-api/" target="_blank" rel="noopener noreferrer">
            Clash API 文档
          </a>
        </p>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
          ✅ 兼容 Sing-box 1.12.0+ | 使用新版 DNS 和 rule_set 格式 | 支持局域网访问 (0.0.0.0)
        </p>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          🎨 启用 Clash API 后：
          {options.enableClashAPI && (
            <>
              <br />
              • 本机访问: <code style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '3px' }}>
                http://127.0.0.1:{options.clashAPIPort}/ui
              </code>
              {options.clashAPIListen === '0.0.0.0' && (
                <>
                  <br />
                  • 外部访问: <code style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '3px' }}>
                    http://服务器IP:{options.clashAPIPort}/ui
                  </code>
                </>
              )}
              <br />
              • 管理密钥: <code style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '3px' }}>
                {options.clashAPISecret || '（未设置）'}
              </code>
            </>
          )}
          {!options.enableClashAPI && (
            <span> 可使用 <a href="https://github.com/Zephyruso/zashboard" target="_blank" rel="noopener noreferrer">Zashboard</a> 等 Web 面板管理</span>
          )}
        </p>
      </footer>
    </div>
  )
}

export default App
