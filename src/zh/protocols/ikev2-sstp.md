---
title: "IKEv2、SSTP 和 MASQUE"
description: "为 Windows、macOS、iOS 和 Android 内置的 VPN 客户端提供 IKEv2，为无需安装应用的 Windows 提供 SSTP，为 sing-box 应用和基于 Xray 的应用提供 MASQUE。"
order: 12.5
tags: [protocols, certificates]
---

# IKEv2、SSTP 和 MASQUE

另外三种供用户连接的服务器，每一种都是在 [[use/endpoints]] 上创建的[[~endpoint|端点]]，每个账户单独登录。它们需要面板和节点 v0.4.0；更旧版本的节点不会收到它们。

| 端点 | 用户用什么连接 | 运行在 | 面板生成的文件 |
| --- | --- | --- | --- |
| `ikev2-server` | Windows、macOS 和 iOS 内置的 VPN 客户端；Android 上的 strongSwan；sing-box 应用 1.15 及以上 | UDP 500 和 4500，可选 TCP | `.mobileconfig`、`.sswan`、`.ps1` |
| `sstp-server` | 无需应用的 Windows；sing-box 应用 1.15 及以上 | TCP，443 上的 TLS | `.ps1` |
| `masque-server` | sing-box 应用 1.15 及以上；通过 HTTP/3 时还有基于 Xray 的应用（如 v2rayNG 2.4 及以上）和 Throne | UDP（HTTP/3）或 TCP（HTTP/1.1），带 TLS | 无：订阅条目或分享链接 |

::: warning 容易被识别
IKEv2 就是 IPsec，过滤器一眼就能认出，许多网络会封锁它。SSTP 藏在 443 端口的 TLS 里，但它的握手广为人知。请把它们用于只允许办公 VPN 的网络和无法安装应用的设备，并与 [[protocols]] 中的协议一起提供，而不是替代它们。
:::

## 账户 {#accounts}

每个用户用自己的账户名和密码登录，与 OpenVPN 上的相同（[[protocols/openvpn]]）。添加、删除、关闭用户或更改密码时，无需重启服务器即可到达节点：其他人保持连接，访问已结束的用户立即断开。没有任何用户的端点不会启动。

## 证书 {#certificate}

三者都提供证书，选择方式与 OpenVPN 服务器相同：在 **TLS 证书** 中选择节点证书、[[use/certificates]] 中已存储的证书，或端点自带的证书。都不选时使用节点的默认证书。

系统内置的客户端会检查证书是否包含它们所连接的地址。面板会为节点的每个链接地址生成文件（[[nodes#link-addresses]]），因此证书必须包含每一个地址。最简单的是来自 ACME 的域名证书，设备上无需任何操作。使用自签名证书时，面板生成的文件会把它作为受信任证书安装到设备上：

- 在 iOS 上，安装描述文件后，用户需要在 Settings → General → About → Certificate Trust Settings 中为它开启完全信任。
- 在 Windows 上，脚本会把它加入计算机的受信任根证书，所以要以管理员身份运行。

## IKEv2 {#ikev2}

**端点 → 添加**，类型 `ikev2-server`。

| 字段 | |
| --- | --- |
| **Client IP pool (CIDR)** | 用户地址来自的地址池，例如 `10.21.0.1/16` |
| **Pushed DNS servers** | 告知客户端使用的 DNS 服务器 |
| **Server identity**（高级） | 服务器出示的名称，必须包含在其证书中。留空：客户端所连接的地址，此时证书必须包含该地址 |
| **IKE port**、**NAT traversal port**（高级） | 500 和 4500。请保持不变：内置客户端只连接这两个端口，无法改用其他端口 |
| **IKE over TCP**（高级） | 同时接受基于 TCP 的 IKE，用于丢弃 UDP 的网络。sing-box 应用和 strongSwan 会使用；内置客户端不会 |
| **Advertised routes**、**MTU**、**UDP timeout**、**Dead peer detection interval**（高级） | 微调；留空为节点默认值 |

用户通过 EAP-MSCHAPv2 登录。端口不是 500 和 4500 时，面板不生成文件，只有 sing-box 应用能连接该服务器。

面板为每个用户按端点和节点的每个链接地址生成三个文件（[[use/endpoints#app-config-files]]）：

- **Apple**（`.mobileconfig`）：在 iPhone、iPad 或 Mac 上打开并安装：iOS 在 Settings → General → VPN & Device Management，macOS 在 System Settings → Privacy & Security → Profiles。文件包含登录信息，连接可直接使用。
- **Android**（`.sswan`）：在 Google Play 的 strongSwan VPN Client 中导入。strongSwan 2.5.3 及以上从文件中读取密码；更旧的版本会询问一次。
- **Windows**（`.ps1`）：在 PowerShell 中以管理员身份运行：`powershell -ExecutionPolicy Bypass -File '.\name.ps1'`。它会添加连接，设置服务器接受的加密算法（Windows 默认提议的已过时），并连接一次；Windows 会保存登录信息。

## SSTP {#sstp}

**端点 → 添加**，类型 `sstp-server`。字段有 **Listen port**（443）、**Client IP pool (CIDR)** 和 **Pushed DNS servers**，高级字段有 **Sign-in methods**、**MPPE encryption inside TLS**、**Search domains**、**Advertised routes** 和 **MTU**。

Windows 自带 SSTP 客户端。面板为每个用户按端点和节点的每个链接地址生成一个 `.ps1`；与 IKEv2 一样在 PowerShell 中以管理员身份运行。它使用 MS-CHAPv2 添加连接并连接一次。若要手动设置：

1. Settings → Network & internet → VPN → **Add VPN**。
2. VPN provider 选 **Windows (built-in)**；Server name or address 填节点地址，端口不是 443 时加上 `:port`。
3. VPN type 选 **Secure Socket Tunneling Protocol (SSTP)**；Type of sign-in info 选 **User name and password**：用户的账户名和密码。

macOS、iOS 和 Android 没有自带的 SSTP 客户端。sing-box 应用 1.15 及以上会得到一个条目。

## 对外连接 {#connecting-out}

节点也可以连接到 IKEv2/IPsec 网关或 SSTP 服务器，并让流量经由它发出：**端点 → 添加**，类型选 `ikev2-client` 或 `sstp-client`，然后像出站一样在路由中使用它的标签。另一端可以是另一个节点的 `ikev2-server` 或 `sstp-server`，也可以是你的节点群之外的网关。

- `ikev2-client`：**Server**、**Server identity**（其证书中的名称；留空即服务器地址）、**Server CA certificate**（留空：证书必须链到公共根证书），以及用于 EAP 的 **Username** 和 **Password**。高级字段中：用 **Pre-shared key**，或 **Client certificate** 和 **Client key** 代替密码；**Transport**（UDP，或在丢弃 UDP 的网络中用 TCP）以及端口。
- `sstp-client`：**Server**、**Server port**（443）、**Username**、**Password**、**TLS server name** 和 **Server CA certificate**。

两者都需要 v0.4.0 或更高版本的节点。旧节点会收到一个同标签的 block 代替它们，因此引用该标签的规则仍然有效，流量也不会从别处流出。

## MASQUE {#masque}

`masque-server` 把隧道放在 HTTP/3 或基于 TCP 的 HTTP/1.1 中传输，因此在网络上看起来像通过 TLS 访问网站。字段有 **Listen port** 和 **Client IP pool (CIDR)**，高级字段有 **HTTP versions**（1 和 2 基于 TCP，3 基于 QUIC；留空为三者全部）、**URI template path**、**Advertised routes**、**MTU** 和 **UDP timeout**。没有客户端能通过 HTTP/2 连接，因此面板会拒绝仅含版本 2 的服务器：请加上 1 或 3。

sing-box 应用 1.15 及以上通过这两种版本都能读取它。基于 Xray 的应用需要其 26.9.30 或以上版本，以及提供 HTTP/3 的服务器：它们从 Xray JSON 配置和 `masque://` 链接中得到它。这种链接没有标准；面板按 v2rayNG（2.4 及以上）和 Throne 能读取的形式生成。不认识它的应用会跳过这一行或对它报错，因此请先用您的应用试一下。只提供版本 1 的服务器、名称中含冒号的账户，以及路径中含有 `{target}` 和 `{ipproto}` 以外变量的服务器，对这些应用没有条目。

## 应用 {#apps}

在 sing-box 应用中，这三者的订阅条目只发给声明版本为 1.15 或以上的应用（[[use/subscriptions#app-versions]]）；较旧应用的配置会略过它们并保留其余内容。基于 Xray 的应用和分享链接包含 [MASQUE](#masque)，但不包含 IKEv2 和 SSTP。Clash 应用不会得到其中任何一个的条目。

## 相关页面 {#related}

- [[use/endpoints]]：创建端点和应用配置文件。
- [[protocols/openvpn]]：其他每个账户单独登录的服务器。
- [[use/certificates]]：这些服务器出示的证书。
