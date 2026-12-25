---
title: "API 参考"
description: "面板 REST API 的每条路由：接受什么、返回什么，以及谁可以调用。"
order: 5
tags: [reference, api]
outline: [2, 2]
---

<script setup>
// Loaded on this page only: the reference is large.
import NxApi from '../../../.vitepress/theme/NxApi.vue'
</script>

# API 参考

面板网页界面所做的一切都经过这个 API，你自己的程序也可以使用它：计费系统、机器人、监控脚本或[[addons/index|插件]]。本页列出每条路由，内容来自面板在 `/api/openapi.json` 提供的同一份文档。你也可以[下载 YAML 版本](/openapi.yaml)，供代码生成器和 API 客户端使用。

## 调用之前 {#before-you-call-it}

- **基础地址。** 面板自己的地址，如有基础路径也要带上：`https://panel.example.com:28431/secret-path/api/v1/users`。
- **使用 `/api/v1`。** 每条路由都提供两次，分别在 `/api/…` 和 `/api/v1/…` 下。`/api/v1` 前缀是供集成使用的稳定约定；不带版本的前缀属于面板自己的界面，可能会变化。
- **用令牌认证。** 在[[use/tokens|API 令牌]]页面创建一个[[~api-token|API 令牌]]，以 `Authorization: Bearer <token>` 发送。令牌以其所属管理员的身份工作，权限绝不会更多，而且只能访问其权限范围允许的路由。
- **列表分页。** 在 `/api/v1` 下，列表返回 `{items, total, limit, offset}`，并接受 `limit`、`offset`、`q` 和 `updated_since`。
- **重试是安全的。** 创建时发送 `Idempotency-Key` 请求头，超时后的重试会返回第一次的结果，而不会重复创建。
- **用事件代替轮询。** 要知道何时发生了变化，请用[[use/webhooks|Webhook]]订阅[[reference/events|事件]]。

```bash
curl -s https://panel.example.com:28431/api/v1/users?limit=5 \
  -H "Authorization: Bearer $TOKEN"
```

## NX 自有协议的配置 {#own-protocols}

入站、出站或端点的 `config` 保存其 `type` 的选项，也就是表单 JSON 标签页显示的那份 JSON。下面的协议是 NX 自有的，其他文档都不会列出它们的键：这里列出每个键及其在面板表单中对应的字段。标为*仅 JSON* 的键没有字段：请在表单的 JSON 标签页或通过 API 填写。每个字段的作用见 [[protocols/more]]。

- 入站还接受所有入站共有的监听选项（`listen`、`listen_port` 等），出站还接受 `server`、`server_port` 和所有出站共有的拨号选项。
- 对于带用户的入站，面板在把入站发送到节点时，会根据该入站服务的账户构建 `users`；`config` 中的 `users` 列表不会被使用。

### MTProxy 入站（`mtproxy`） {#own-mtproxy}

| 键 | 表单中 |
|---|---|
| `faketls_host` | FakeTLS site |
| `domain_fronting_host` | Probe fallback address |
| `domain_fronting_port` | Probe fallback port |
| `domain_fronting_proxy_protocol` | Probe fallback PROXY protocol |
| `prefer_ip` | Prefer IP |
| `idle_timeout` | Idle timeout |
| `throttle_max_connections` | Max connections (throttle) |
| `doppelganger_urls` | Doppelganger URLs |
| `doppelganger_each` | Doppelganger interval |
| `doppelganger_per_raid` | Doppelganger per raid |
| `doppelganger_drs` | Doppelganger DRS |
| `concurrency` | *仅 JSON* |
| `auto_update` | *仅 JSON* |
| `allow_fallback_on_unknown_dc` | *仅 JSON* |
| `tolerate_time_skewness` | *仅 JSON* |
| `handshake_timeout` | *仅 JSON* |
| `throttle_check_interval` | *仅 JSON* |

- `faketls_host` 是面板自己的键：它被写入每个用户的 secret，永远不会发送到节点。留空或缺省即 `www.cloudflare.com`。
- `domain_fronting_host`、`domain_fronting_port` 和 `domain_fronting_proxy_protocol` 指定非 Telegram 的连接（例如探测器或浏览器）被转发到哪里，使该端口的表现与 FakeTLS 网站一致。它不是面板的[[use/fronting|域前置]]。地址留空即 FakeTLS 网站本身，端口留空即 443。

### Mieru 入站和出站（`mieru`） {#own-mieru}

| 键 | 入站表单 | 出站表单 |
|---|---|---|
| `listen_ports` | Listen port ranges | — |
| `server_ports` | — | Server port ranges |
| `transport` | Transport | Transport |
| `username` | — | Username |
| `password` | — | Password |
| `multiplexing` | — | Multiplexing |
| `traffic_pattern` | Traffic pattern | *仅 JSON* |
| `user_hint_is_mandatory` | User hint is mandatory | — |

### Sudoku 入站和出站（`sudoku`） {#own-sudoku}

| 键 | 入站表单 | 出站表单 |
|---|---|---|
| `key` | Key | Key |
| `aead_method` | AEAD method | AEAD method |
| `table_type` | Table type | Table type |
| `padding_min` | Padding min | Padding min |
| `padding_max` | Padding max | Padding max |
| `enable_pure_downlink` | Pure downlink | Pure downlink |
| `handshake_timeout` | Handshake timeout (s) | — |
| `http_mask_mode` | HTTP mask mode | — |
| `path_root` | HTTP mask path root | — |
| `disable_http_mask` | Disable HTTP mask | — |
| `fallback` | Fallback (host:port) | — |
| `http_mask` | — | *仅 JSON* |
| `custom_table` | *仅 JSON* | *仅 JSON* |
| `custom_tables` | *仅 JSON* | *仅 JSON* |

- 出站的 `http_mask` 是由 `enabled`、`mode`、`host`、`path_root` 和 `multiplex` 组成的块。

### TrustTunnel 入站和出站（`trusttunnel`） {#own-trusttunnel}

| 键 | 入站表单 | 出站表单 |
|---|---|---|
| `username` | — | Username |
| `password` | — | Password |
| `network` | Network | *仅 JSON* |
| `quic` | — | QUIC |
| `congestion_controller` | Congestion controller | Congestion controller |
| `cwnd` | CWND | CWND |
| `health_check` | — | Health check |
| `multiplex` | — | *仅 JSON* |

- 出站的 `multiplex` 是由 `enabled`、`max_connections`、`min_streams` 和 `max_streams` 组成的块。

### SSH 入站（`ssh`） {#own-ssh}

| 键 | 表单中 |
|---|---|
| `host_key` | Host key (list) |
| `host_key_path` | Host key path (list) |
| `max_auth_tries` | Max auth tries |
| `server_version` | Server version banner |
| `fallback` | *仅 JSON* |

- `fallback` 是一台真实的 SSH 服务器，不属于面板用户的登录会被转交给它：它的 `server` 和 `server_port`（留空为 22）、拨号选项，以及 `ca`、`issue_ca`、`host_key`、`host_key_path`、`host_key_algorithms` 和 `client_version`。

### OpenConnect 服务器端点（`openconnect-server`） {#own-openconnect-server}

| 键 | 表单中 |
|---|---|
| `listen` | Listen address |
| `listen_port` | Listen port |
| `address` | Client IP pool (CIDR) |
| `tls.certificate` | TLS certificate (PEM text) |
| `tls.key` | TLS private key (PEM text) |
| `tls.alpn` | ALPN |
| `tls.min_version` | Min TLS version |
| `tls.max_version` | Max TLS version |
| `tls.cipher_suites` | TLS 1.2 cipher suites |
| `dns` | Pushed DNS servers |
| `default_domain` | Search domain |
| `routes` | Split-include routes |
| `mtu` | MTU |
| `dpd_interval` | DPD/keepalive (seconds) |
| `system` | *仅 JSON* |
| `name` | *仅 JSON* |

- `tls` 是所有 TLS 入站共有的 TLS 块；表单提供上面的键。

### WARP 端点（`masque-client`） {#own-warp}

不填 `server` 的 `masque-client` 是 Cloudflare WARP，使用下列键。填了服务器的则是连接该服务器的核心 MASQUE 客户端，改用它自己的键：`server`、`server_port`、`username`、`password`、`tls`、`path`、`version`、`headers`、`protocol`、`http2_connect_mode`、`disable_capsule_context_id`、`address` 以及拨号选项。节点 0.4.0 使用含义相反的旧名 `capsule_include_context_id`；面板两个名称都接受，并向每个节点发送它能识别的那一个。

| 键 | 表单中 |
|---|---|
| `profile.id` | Profile ID |
| `profile.auth_token` | Auth token |
| `profile.license` | WARP+ licence key |
| `profile.recreate` | Recreate profile |
| `profile.detour` | Profile detour (outbound) |
| `name` | Interface name |
| `use_http2` | HTTP/2 mode |
| `use_ipv6` | Use IPv6 |
| `tls.insecure` | Allow insecure TLS |
| `system` | *仅 JSON* |
| `udp_timeout` | *仅 JSON* |
| `udp_keepalive_period` | *仅 JSON* |
| `udp_initial_packet_size` | *仅 JSON* |
| `tls.cipher_suites` | *仅 JSON* |
| `tls.curve_preferences` | *仅 JSON* |
| `tls.fragment` | *仅 JSON* |
| `tls.fragment_fallback_delay` | *仅 JSON* |
| `tls.kernel_tx` | *仅 JSON* |
| `tls.kernel_rx` | *仅 JSON* |

- `tls.fragment` 是一种方式：`segment`、`disorder` 或 `record`。旧的 `fragment: true` 和 `record_fragment: true` 会被接受，并按该方式保存。
- `allowed_ips`、`congestion_controller`、`cwnd` 和 `reconnect_delay`（v0.4.0 之前的出站所接受的键）会被接受，但不起作用。
- 在 v0.3 及以前，WARP 是带有同样这些键的 `masque` 出站。面板现在会在 `/api/outbounds` 上拒绝 `masque` 类型，并已把已保存的出站以 `masque-client` 类型移到 `/api/endpoints`。

### NX 为其他协议添加的键 {#own-keys-on-other-protocols}

| 键 | 类型 | 表单中 |
|---|---|---|
| `listen_ports` | `hysteria`、`hysteria2` 入站 | Port hopping ranges |
| `decryption` | `vless` 入站 | VLESS Encryption → Server string（[[protocols/vless-encryption]]） |
| `encryption` | `vless` 出站 | VLESS Encryption |

## 路由 {#routes}

<NxApi />
