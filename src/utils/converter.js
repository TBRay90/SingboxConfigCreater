/**
 * Provider配置转换为Sing-box配置
 */

/**
 * 解析Provider配置文件
 * 支持多种格式：YAML, JSON, Sing-box格式等
 */
export function parseProviderConfig(content) {
  try {
    // 尝试解析为JSON
    const parsed = JSON.parse(content);
    
    // 检查是否已经是 Sing-box 格式（包含 outbounds 数组）
    if (parsed.outbounds && Array.isArray(parsed.outbounds)) {
      return { type: 'singbox', data: parsed };
    }
    
    return { type: 'json', data: parsed };
  } catch (e) {
    // 如果不是JSON，尝试解析YAML格式或其他格式
    return { type: 'yaml', data: parseYAMLLike(content) };
  }
}

/**
 * 简单的YAML-like解析器
 */
function parseYAMLLike(content) {
  const lines = content.split('\n');
  const proxies = [];
  
  for (let line of lines) {
    line = line.trim();
    if (!line || line.startsWith('#')) continue;
    
    // 解析常见的代理格式
    if (line.includes('://')) {
      const proxy = parseProxyLine(line);
      if (proxy) proxies.push(proxy);
    }
  }
  
  return { proxies };
}

/**
 * 解析代理行
 */
function parseProxyLine(line) {
  // 支持多种格式
  // ss://...
  // vmess://...
  // trojan://...
  // vless://...
  
  if (line.startsWith('ss://')) {
    return parseShadowsocks(line);
  } else if (line.startsWith('vmess://')) {
    return parseVmess(line);
  } else if (line.startsWith('trojan://')) {
    return parseTrojan(line);
  } else if (line.startsWith('vless://')) {
    return parseVless(line);
  }
  
  return null;
}

/**
 * 解析Shadowsocks链接
 */
function parseShadowsocks(url) {
  try {
    const urlObj = new URL(url);
    const decoded = atob(urlObj.hostname + urlObj.pathname);
    const [method, rest] = decoded.split(':');
    const [password, serverPort] = rest.split('@');
    const [server, port] = serverPort.split(':');
    
    return {
      type: 'shadowsocks',
      tag: urlObj.hash ? decodeURIComponent(urlObj.hash.slice(1)) : `ss-${server}`,
      server: server,
      server_port: parseInt(port),
      method: method,
      password: password
    };
  } catch (e) {
    console.error('解析Shadowsocks失败:', e);
    return null;
  }
}

/**
 * 解析VMess链接
 */
function parseVmess(url) {
  try {
    const base64 = url.replace('vmess://', '');
    const config = JSON.parse(atob(base64));
    
    return {
      type: 'vmess',
      tag: config.ps || `vmess-${config.add}`,
      server: config.add,
      server_port: parseInt(config.port),
      uuid: config.id,
      security: config.scy || 'auto',
      alter_id: parseInt(config.aid || 0),
      transport: {
        type: config.net || 'tcp',
        path: config.path,
        headers: config.host ? { Host: config.host } : undefined
      },
      tls: config.tls === 'tls' ? {
        enabled: true,
        server_name: config.sni || config.host
      } : undefined
    };
  } catch (e) {
    console.error('解析VMess失败:', e);
    return null;
  }
}

/**
 * 解析Trojan链接
 */
function parseTrojan(url) {
  try {
    const urlObj = new URL(url);
    
    return {
      type: 'trojan',
      tag: urlObj.hash ? decodeURIComponent(urlObj.hash.slice(1)) : `trojan-${urlObj.hostname}`,
      server: urlObj.hostname,
      server_port: parseInt(urlObj.port || 443),
      password: urlObj.username,
      tls: {
        enabled: true,
        server_name: urlObj.searchParams.get('sni') || urlObj.hostname
      }
    };
  } catch (e) {
    console.error('解析Trojan失败:', e);
    return null;
  }
}

/**
 * 解析VLESS链接
 */
function parseVless(url) {
  try {
    const urlObj = new URL(url);
    
    return {
      type: 'vless',
      tag: urlObj.hash ? decodeURIComponent(urlObj.hash.slice(1)) : `vless-${urlObj.hostname}`,
      server: urlObj.hostname,
      server_port: parseInt(urlObj.port || 443),
      uuid: urlObj.username,
      flow: urlObj.searchParams.get('flow') || '',
      transport: {
        type: urlObj.searchParams.get('type') || 'tcp',
        path: urlObj.searchParams.get('path'),
        headers: urlObj.searchParams.get('host') ? 
          { Host: urlObj.searchParams.get('host') } : undefined
      },
      tls: urlObj.searchParams.get('security') === 'tls' ? {
        enabled: true,
        server_name: urlObj.searchParams.get('sni') || urlObj.hostname
      } : undefined
    };
  } catch (e) {
    console.error('解析VLESS失败:', e);
    return null;
  }
}

/**
 * 转换为Sing-box配置
 */
export function convertToSingBox(providerData, options = {}) {
  // 如果已经是 Sing-box 格式，则补全缺失的部分
  if (providerData.type === 'singbox') {
    return completeSingBoxConfig(providerData.data, options);
  }
  
  // 处理传统的 proxies 格式
  const proxies = providerData.data?.proxies || providerData.proxies || [];
  
  // 清理代理数据
  const cleanProxies = proxies.filter(p => p !== null).map(p => {
    const cleaned = { ...p };
    // 移除undefined字段
    Object.keys(cleaned).forEach(key => {
      if (cleaned[key] === undefined) {
        delete cleaned[key];
      }
    });
    return cleaned;
  });
  
  const singboxConfig = {
    log: {
      level: options.logLevel || 'info',
      timestamp: true
    },
    dns: {
      servers: [
        {
          tag: 'local',
          type: 'local'
        },
        {
          tag: 'google',
          type: 'https',
          server: 'dns.google',
          domain_resolver: 'local'
        },
        {
          tag: 'cloudflare',
          type: 'https',
          server: 'cloudflare-dns.com',
          domain_resolver: 'local'
        }
      ],
      rules: [
        {
          rule_set: 'geosite-category-ads-all',
          action: 'predefined',
          rcode: 'REFUSED'
        },
        {
          rule_set: 'geosite-cn',
          server: 'local'
        }
      ],
      final: 'google',
      strategy: 'prefer_ipv4',
      disable_cache: false,
      disable_expire: false
    },
    inbounds: [
      {
        type: 'http',
        tag: 'http-in',
        listen: '0.0.0.0',
        listen_port: options.mixedPort || 7890,
        sniff: true,
        sniff_override_destination: true
      }
    ],
    outbounds: [
      ...cleanProxies,
      {
        type: 'selector',
        tag: 'proxy',
        outbounds: cleanProxies.map(p => p.tag).concat(['direct'])
      },
      {
        type: 'direct',
        tag: 'direct'
      },
      {
        type: 'block',
        tag: 'block'
      }
    ],
    route: {
      rules: [
        {
          protocol: 'dns',
          action: 'route',
          outbound: 'any'
        },
        {
          rule_set: 'geosite-category-ads-all',
          outbound: 'block'
        },
        {
          rule_set: 'geosite-cn',
          outbound: 'direct'
        },
        {
          rule_set: 'geoip-cn',
          outbound: 'direct'
        }
      ],
      rule_set: [
        {
          tag: 'geosite-category-ads-all',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-category-ads-all.srs',
          download_detour: 'proxy'
        },
        {
          tag: 'geosite-cn',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-cn.srs',
          download_detour: 'proxy'
        },
        {
          tag: 'geoip-cn',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geoip/rule-set/geoip-cn.srs',
          download_detour: 'proxy'
        }
      ],
      default_domain_resolver: {
        server: 'local',
        strategy: 'prefer_ipv4'
      },
      final: 'proxy',
      auto_detect_interface: true
    }
  };
  
  // 如果启用 Clash API，添加配置
  if (options.enableClashAPI) {
    // 根据选择的 UI 类型设置下载 URL
    const uiConfig = {
      metacubexd: {
        url: 'https://github.com/MetaCubeX/metacubexd/archive/refs/heads/gh-pages.zip',
        path: '/etc/sing-box/ui/dist'
      },
      'yacd-meta': {
        url: 'https://github.com/MetaCubeX/Yacd-meta/archive/refs/heads/gh-pages.zip',
        path: '/etc/sing-box/ui'
      },
      zashboard: {
        url: 'https://github.com/Zephyruso/zashboard/releases/latest/download/dist-no-fonts.zip',
        path: '/etc/sing-box/ui'
      }
    };
    
    const selectedUI = uiConfig[options.clashUIType || 'metacubexd'];
    
    singboxConfig.experimental = {
      cache_file: {
        enabled: true,
        store_fakeip: false,
        store_rdrc: true
      },
      clash_api: {
        external_controller: `${options.clashAPIListen || '127.0.0.1'}:${options.clashAPIPort || 9090}`,
        external_ui: selectedUI.path,
        external_ui_download_url: selectedUI.url,
        external_ui_download_detour: 'Proxy',
        secret: options.clashAPISecret || '',
        default_mode: 'Rule'
      }
    };
  }
  
  return singboxConfig;
}

/**
 * 转换旧格式的 DNS 服务器为新格式
 */
function migrateDNSServers(servers) {
  if (!servers || !Array.isArray(servers)) return servers;
  
  return servers.map(server => {
    // 如果已经是新格式（有 type 字段），检查并清理 detour
    if (server.type) {
      const cleaned = { ...server };
      // local 类型不应该有 detour
      if (cleaned.type === 'local' && cleaned.detour) {
        delete cleaned.detour;
      }
      return cleaned;
    }
    
    // 转换旧格式
    const newServer = { tag: server.tag };
    
    if (server.address) {
      if (server.address === 'local') {
        // local 类型不需要 detour
        newServer.type = 'local';
      } else if (server.address.startsWith('https://')) {
        newServer.type = 'https';
        const url = new URL(server.address);
        newServer.server = url.hostname;
        if (server.address_resolver) {
          newServer.domain_resolver = server.address_resolver;
        }
        // HTTPS DNS 通常不需要 detour，除非明确指定
        // if (server.detour) newServer.detour = server.detour;
      } else if (server.address.startsWith('tls://')) {
        newServer.type = 'tls';
        newServer.server = server.address.replace('tls://', '');
        if (server.address_resolver) {
          newServer.domain_resolver = server.address_resolver;
        }
        // if (server.detour) newServer.detour = server.detour;
      } else if (server.address.startsWith('tcp://')) {
        newServer.type = 'tcp';
        newServer.server = server.address.replace('tcp://', '');
        // if (server.detour) newServer.detour = server.detour;
      } else if (server.address.startsWith('udp://')) {
        newServer.type = 'udp';
        newServer.server = server.address.replace('udp://', '');
        // if (server.detour) newServer.detour = server.detour;
      } else if (server.address.startsWith('rcode://')) {
        // rcode 类型已废弃，转为 local
        newServer.type = 'local';
      } else {
        // 默认为 UDP，纯 IP 地址
        newServer.type = 'udp';
        newServer.server = server.address;
        // if (server.detour) newServer.detour = server.detour;
      }
    }
    
    return newServer;
  });
}

/**
 * 转换旧格式的 DNS 规则为新格式
 */
function migrateDNSRules(rules) {
  if (!rules || !Array.isArray(rules)) return rules;
  
  return rules.filter(rule => {
    // 移除已废弃的 outbound DNS 规则
    if (rule.outbound && rule.server) {
      // 这是旧的 outbound DNS 规则，应该移除
      return false;
    }
    return true;
  }).map(rule => {
    const newRule = { ...rule };
    
    // 移除已废弃的 outbound 规则项（但保留 outbound: 'any'）
    if (newRule.outbound && newRule.outbound !== 'any') {
      delete newRule.outbound;
    }
    
    // 如果规则使用 rcode，转换为 action
    if (newRule.server && newRule.server === 'block') {
      delete newRule.server;
      newRule.action = 'predefined';
      newRule.rcode = 'REFUSED';
    }
    
    return newRule;
  });
}

/**
 * 补全 Sing-box 配置文件
 */
function completeSingBoxConfig(existingConfig, options = {}) {
  const config = { ...existingConfig };
  
  // 补全 log 配置
  if (!config.log) {
    config.log = {
      level: options.logLevel || 'info',
      timestamp: true
    };
  }
  
  // 补全 dns 配置
  if (!config.dns) {
    config.dns = {
      servers: [
        {
          tag: 'local',
          type: 'local'
        },
        {
          tag: 'google',
          type: 'https',
          server: 'dns.google',
          domain_resolver: 'local'
        },
        {
          tag: 'cloudflare',
          type: 'https',
          server: 'cloudflare-dns.com',
          domain_resolver: 'local'
        }
      ],
      rules: [
        {
          rule_set: 'geosite-category-ads-all',
          action: 'predefined',
          rcode: 'REFUSED'
        },
        {
          rule_set: 'geosite-cn',
          server: 'local'
        }
      ],
      final: 'google',
      strategy: 'prefer_ipv4',
      disable_cache: false,
      disable_expire: false
    };
  } else {
    // 如果已有 DNS 配置，迁移旧格式到新格式
    if (config.dns.servers) {
      // 先迁移格式
      config.dns.servers = migrateDNSServers(config.dns.servers);
      
      // 过滤掉可能导致问题的 UDP DNS 服务器（如 223.5.5.5）
      config.dns.servers = config.dns.servers.filter(server => {
        // 保留 local 和 https/tls 类型的 DNS
        if (server.type === 'local' || server.type === 'https' || server.type === 'tls') {
          return true;
        }
        // 移除 udp/tcp 类型的公共 DNS（可能无法访问）
        if ((server.type === 'udp' || server.type === 'tcp') && 
            (server.server === '223.5.5.5' || server.server === '114.114.114.114')) {
          console.warn(`移除可能无法访问的 DNS 服务器: ${server.server}`);
          return false;
        }
        return true;
      });
      
      // 确保至少有一个可用的 DNS 服务器
      const hasLocalDNS = config.dns.servers.some(s => s.type === 'local');
      const hasDoHDNS = config.dns.servers.some(s => s.type === 'https' || s.type === 'tls');
      
      if (!hasLocalDNS) {
        config.dns.servers.unshift({
          tag: 'local',
          type: 'local'
        });
      }
      
      if (!hasDoHDNS) {
        config.dns.servers.push({
          tag: 'google',
          type: 'https',
          server: 'dns.google',
          domain_resolver: 'local'
        });
      }
    }
    if (config.dns.rules) {
      config.dns.rules = migrateDNSRules(config.dns.rules);
    }
    
    // 确保有 final 服务器
    if (!config.dns.final) {
      config.dns.final = 'google';
    }
  }
  
  // 补全 inbounds 配置
  if (!config.inbounds || config.inbounds.length === 0) {
    config.inbounds = [
      {
        type: 'http',
        tag: 'http-in',
        listen: '0.0.0.0',
        listen_port: options.mixedPort || 7890,
        sniff: true,
        sniff_override_destination: true
      }
    ];
  }
  
  // 补全 route 配置
  if (!config.route) {
    config.route = {
      rules: [
        {
          protocol: 'dns',
          action: 'route',
          outbound: 'any'
        },
        {
          rule_set: 'geosite-category-ads-all',
          outbound: 'block'
        },
        {
          rule_set: 'geosite-openai',
          outbound: 'AI Suite'
        },
        {
          rule_set: 'geosite-netflix',
          outbound: 'Netflix'
        },
        {
          rule_set: 'geosite-disney',
          outbound: 'Disney Plus'
        },
        {
          rule_set: 'geosite-youtube',
          outbound: 'YouTube'
        },
        {
          rule_set: 'geosite-hbo',
          outbound: 'Max'
        },
        {
          rule_set: 'geosite-spotify',
          outbound: 'Spotify'
        },
        {
          rule_set: 'geosite-apple',
          outbound: 'Apple'
        },
        {
          rule_set: 'geosite-telegram',
          outbound: 'Telegram'
        },
        {
          rule_set: 'geosite-microsoft',
          outbound: 'Microsoft'
        },
        {
          rule_set: 'geosite-tiktok',
          outbound: 'TikTok'
        },
        {
          rule_set: 'geosite-cn',
          outbound: 'Domestic'
        },
        {
          rule_set: 'geoip-cn',
          outbound: 'Domestic'
        }
      ],
      rule_set: [
        {
          tag: 'geosite-category-ads-all',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-category-ads-all.srs',
          download_detour: 'Proxy'
        },
        {
          tag: 'geosite-openai',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-openai.srs',
          download_detour: 'Proxy'
        },
        {
          tag: 'geosite-netflix',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-netflix.srs',
          download_detour: 'Proxy'
        },
        {
          tag: 'geosite-disney',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-disney.srs',
          download_detour: 'Proxy'
        },
        {
          tag: 'geosite-youtube',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-youtube.srs',
          download_detour: 'Proxy'
        },
        {
          tag: 'geosite-hbo',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-hbo.srs',
          download_detour: 'Proxy'
        },
        {
          tag: 'geosite-spotify',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-spotify.srs',
          download_detour: 'Proxy'
        },
        {
          tag: 'geosite-apple',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-apple.srs',
          download_detour: 'Proxy'
        },
        {
          tag: 'geosite-telegram',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-telegram.srs',
          download_detour: 'Proxy'
        },
        {
          tag: 'geosite-microsoft',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-microsoft.srs',
          download_detour: 'Proxy'
        },
        {
          tag: 'geosite-tiktok',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-tiktok.srs',
          download_detour: 'Proxy'
        },
        {
          tag: 'geosite-cn',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-cn.srs',
          download_detour: 'Proxy'
        },
        {
          tag: 'geoip-cn',
          type: 'remote',
          format: 'binary',
          url: 'https://raw.githubusercontent.com/SagerNet/sing-geoip/rule-set/geoip-cn.srs',
          download_detour: 'Proxy'
        }
      ],
      default_domain_resolver: {
        server: 'local',
        strategy: 'prefer_ipv4'
      },
      final: 'Proxy',
      auto_detect_interface: true
    };
  } else {
    // 如果已有 route 配置，确保有 default_domain_resolver
    if (!config.route.default_domain_resolver) {
      // 检查是否有 local DNS 服务器
      const hasLocalDNS = config.dns && config.dns.servers && 
                          config.dns.servers.some(s => s.tag === 'local' || s.type === 'local');
      
      if (hasLocalDNS) {
        config.route.default_domain_resolver = {
          server: 'local',
          strategy: 'prefer_ipv4'
        };
      } else {
        // 如果没有 local DNS，添加一个
        if (!config.dns) {
          config.dns = { servers: [] };
        }
        if (!config.dns.servers) {
          config.dns.servers = [];
        }
        config.dns.servers.unshift({
          tag: 'local',
          type: 'local'
        });
        config.route.default_domain_resolver = {
          server: 'local',
          strategy: 'prefer_ipv4'
        };
      }
    }
  }
  
  // 确保有 block outbound
  const hasBlock = config.outbounds.some(o => o.tag === 'block');
  if (!hasBlock) {
    config.outbounds.push({
      type: 'block',
      tag: 'block'
    });
  }
  
  // 如果启用 Clash API，添加配置
  if (options.enableClashAPI) {
    if (!config.experimental) {
      config.experimental = {};
    }
    
    // 根据选择的 UI 类型设置下载 URL
    const uiConfig = {
      metacubexd: {
        url: 'https://github.com/MetaCubeX/metacubexd/archive/refs/heads/gh-pages.zip',
        path: '/etc/sing-box/ui/dist'
      },
      'yacd-meta': {
        url: 'https://github.com/MetaCubeX/Yacd-meta/archive/refs/heads/gh-pages.zip',
        path: '/etc/sing-box/ui'
      },
      zashboard: {
        url: 'https://github.com/Zephyruso/zashboard/releases/latest/download/dist-no-fonts.zip',
        path: '/etc/sing-box/ui'
      }
    };
    
    const selectedUI = uiConfig[options.clashUIType || 'metacubexd'];
    
    // 添加缓存配置
    config.experimental.cache_file = {
      enabled: true,
      store_fakeip: false,
      store_rdrc: true
    };
    
    // 添加 Clash API 配置
    config.experimental.clash_api = {
      external_controller: `${options.clashAPIListen || '127.0.0.1'}:${options.clashAPIPort || 9090}`,
      external_ui: selectedUI.path,
      external_ui_download_url: selectedUI.url,
      external_ui_download_detour: 'Proxy',
      secret: options.clashAPISecret || '',
      default_mode: 'Rule'
    };
  }
  
  return config;
}

/**
 * 验证Sing-box配置
 */
export function validateSingBoxConfig(config) {
  const errors = [];
  
  if (!config.outbounds || config.outbounds.length === 0) {
    errors.push('配置中没有出站节点');
  }
  
  if (!config.inbounds || config.inbounds.length === 0) {
    errors.push('配置中没有入站设置');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}
