---
title: "端点"
description: "以每用户独立的账户和应用配置文件为用户提供 WireGuard、OpenVPN、OpenConnect、IKEv2、SSTP 和 MASQUE，或把节点连接到另一个网络。"
order: 12
group: core
tags: [protocols]
---

# 端点

[[~endpoint|端点]]是同时作为入口和出口的接口。WireGuard、OpenVPN、OpenConnect、IKEv2、SSTP 和 MASQUE 都是端点。用户用该协议的专用应用连接，IKEv2 和 SSTP 则用系统内置的 VPN 客户端；面板为每个用户提供一个可导入的配置文件。MASQUE 没有文件：sing-box 应用和基于 Xray 的应用从[[~subscription|订阅]]中读取它。端点位于**核心配置 → 端点**，和入站一样通过[[templates|模板]]到达节点。

<NxShot page="endpoints" alt="端点页面：端点标签和类型的列表，显示每个端点的监听地址和客户端地址池" />

## 为用户服务还是对外连接 {#serving-users-or-connecting-out}

端点承担两种工作之一，由监听端口决定：

- **有监听端口**时，它为你的用户提供服务。其模板的每个用户都会在上面拥有一个账户。
- **没有监听端口**时，它是客户端：节点向外连接到另一个网络，路由可以像使用[[~outbound|出站]]一样把流量送过去。列表会把这种端点标记为**仅客户端**。

| 类型 | 为用户服务 | 对外连接 |
| --- | --- | --- |
| `wireguard` | 是，有监听端口时 | 是，没有监听端口时 |
| `openvpn-server` | 是 | |
| `openconnect-server` | 是 | |
| `ikev2-server` | 是（[IKEv2、SSTP 和 MASQUE](#ikev2-sstp-masque)） | |
| `sstp-server` | 是 | |
| `masque-server` | 是 | |
| `openvpn-client` | | 是 |
| `openconnect` | | 是 |
| `ikev2-client` | | 是，连接到 IKEv2/IPsec 服务器（[[protocols/ikev2-sstp#connecting-out]]） |
| `sstp-client` | | 是，连接到 SSTP 服务器 |
| `tailscale` | | 加入 Tailscale 网络 |
| `masque-client` | | 不填服务器时为 Cloudflare WARP（[WARP](#warp)）；填了服务器时为连接到其他节点的 `masque-server` 或任意 MASQUE 服务器的 MASQUE 客户端 |

在路由要求填写标签的地方，客户端端点出现在出站之中（最终出站、规则的出站、detour），服务器端点出现在入站之中（规则的入站匹配）；WireGuard 和 Tailscale 两处都有。

**客户端地址**列显示用户隧道地址所取自的地址池。

## WireGuard {#wireguard}

为用户服务的 WireGuard 端点需要 **Address (CIDR list)**（用户地址所取自的地址池）和 **Listen port (set to serve panel users)**。服务器的 **Private key** 会自动生成。

你永远不需要处理用户密钥。对于每个能访问该端点的用户，面板会：

- 为该用户生成专属的密钥对；
- 根据账户 id 计算出地址池中的一个固定地址分配给该用户，因此它永不改变，也不会与其他用户冲突；
- 在模板的每个节点上把该用户添加为 peer。

由于地址跟随账户 id，地址池必须覆盖到你最大的账户 id，而不只是用户数量。id 超出地址池范围的账户在该端点上不会有 peer。使用 `10.8.0.1/24` 时，约 250 以内的账户 id 可以容纳；面板规模较大或运行已久时，请使用更大的地址池，例如 `10.8.0.1/16`。

添加或移除用户会在其节点上重建 WireGuard 端点，已连接的 WireGuard 客户端会在约二十秒内恢复。

只在分配给单个节点的模板中选择 WireGuard 服务端。选择它的模板上的每个账户都会成为它的 peer；表单中 **Listen port** 旁的提示也说明了这一点。

选项和客户端应用见 [[protocols/wireguard]]。

### Xray 应用的 noise {#app-noise}

v2rayN、v2rayNG 等 Xray 应用可以在 WireGuard 隧道的第一个数据包之前发送垃圾数据包，使流量不以过滤器能识别的 WireGuard 握手开头。节点会丢弃它们，因为它们不是 WireGuard 消息，所以服务端无需任何设置。

在端点 **Basic** 选项卡的 **Masks for Xray apps** 下设置。各行与入站相同（[[use/inbounds]]）：`rand`、`str`、`hex`、`base64` 和 `exp`，另有 **Noise again after silence**。WireGuard 每 25 秒发送一次 keepalive，所以 25 或更大的值永远不会触发。端点的 noise 优先于节点和面板的（[[use/subscriptions#app-masks]]）；**No noise from above** 不从它们继承任何内容。

只有 Xray 订阅携带这些 noise。`.conf` 文件、WireGuard 链接以及 sing-box 和 Clash 应用都没有放它的位置。

## OpenVPN 和 OpenConnect {#openvpn-and-openconnect}

`openvpn-server` 或 `openconnect-server` 端点通过账户名和密码验证每个用户。两者都提供 TLS，因此像 TLS 入站一样需要证书：在 **TLS 证书**中选择节点证书、[[use/certificates]] 中已存储的证书，或端点自带的证书。

只有当 **TLS 证书**选为端点自带的证书时才显示证书字段；其他 TLS 设置位于其下方。

在 OpenVPN 服务端上，**Address (CIDR list)** 是用户地址所取自的地址池。**推送给客户端**决定客户端是否把所有流量都经由它发送以及使用哪些解析器，开启**控制通道保护**后没有密钥的探测得不到响应；每个用户的文件都带有对应的密钥。在 OpenConnect 上，地址池是 **Client IP pool (CIDR)**，另有 **Pushed DNS servers** 和 **Split-include routes**。

**+ 添加设置**下的设置大多从节点在没有它们时本就使用的值开始，因此添加后在修改之前不会改变任何东西；例外见 [[protocols/openvpn]]。

完全没有用户的 `tls` 模式 OpenVPN 服务端或 OpenConnect 服务端不会启动：在其模板有用户之前，面板不会把它包含在发送的配置中。静态密钥模式的 OpenVPN 服务端没有用户，会按原样启动。

选项和客户端应用见 [[protocols/openvpn]]。

## IKEv2、SSTP 和 MASQUE {#ikev2-sstp-masque}

`ikev2-server` 服务于 Windows、macOS、iOS 和 Android 内置的 VPN 客户端，`sstp-server` 服务于无需应用的 Windows，`masque-server` 服务于 sing-box 应用 1.15 及以上和基于 Xray 的应用。它们像 OpenVPN 服务器一样让用户登录，以同样方式获取证书，用户的变化无需断开其他人即可到达它们。需要面板和节点 v0.4.0。字段、面板生成的文件以及用户如何设置，见 [[protocols/ikev2-sstp]]。

## 向外连接 {#connecting-out}

`openvpn-client` 端点列出它的**服务器**，按顺序（或随机）尝试，直到有一个响应；每个都有自己的端口和网络。拖动服务器的手柄即可调整顺序。在 `tls` 模式下，它需要用户名和密码、服务器的 CA 证书，以及在**控制通道保护**中填写服务器运营者提供的密钥。在 `static_key` 模式下，它需要静态密钥、加密算法和隧道地址。压缩只为不开启就无法连接的旧服务器提供，并带有警告：在加密隧道上它会泄露所传输的内容。

`openconnect` 端点可以用**一次性密码**（TOTP 或 RSA SecurID）回应第二因素认证，用**登录表单答案**回应额外的登录字段，因为节点上没有人可以输入它们。证书以文本粘贴；表单不引用节点上的任何文件。

节点也不会为端点运行任何程序。在 JSON 中指定 Cisco Secure Desktop、GlobalProtect HIP 或 Pulse TNCC 包装程序（带 `wrapper_path` 的 `csd`、`hip` 或 `tncc`）的端点在保存时会被拒绝；此前已保存的端点在发往节点时会去掉该路径。坚持要求此类检查的服务器无法从节点连接。

## Cloudflare WARP {#warp}

WARP 端点让流量经 Cloudflare 的网络出去，目标看到的是 Cloudflare 的地址而不是节点的地址。适用于拒绝你服务器地址的网站。在面板和节点 v0.4.0 之前，WARP 是一个出站（类型 `masque`）；更新面板会把每个 WARP 出站连同其标签、设置和模板一起移到这里（[[reference/changelog]]）。WARP 端点的类型是 `masque-client`，不填服务器；同一类型填写了 **Server** 时，就是连接该服务器的普通 MASQUE 客户端。

1. 打开**核心配置 → 端点**，点击**从预设添加**。
2. 选择 **Cloudflare WARP**。普通表单会打开，类型 `masque-client`、标签 `warp` 已填好。**Server** 和配置文件字段留空；唯一的例外是 WARP+ 密钥（[WARP+](#warp-plus)）。
3. 点击**保存**，在某个模板的**端点**中选中它，并自己编写把流量发往 `warp` 的路由规则。预设不会添加任何规则。

无需创建账号。每个节点首次启动时会自行向 Cloudflare 注册自己的 WARP 设备并保存下来，所以任何两个节点都不会共用一个账号。首次注册时节点需要能访问 Cloudflare 的 API；如果不能，把 **Profile detour** 设为一个能访问它的出站。**HTTP/2 mode** 通过 TCP 连接 Cloudflare，适用于封锁 QUIC 的网络。

手动填写的配置文件（其 ID 和令牌）指定的是同一台 WARP 设备，节点会注册到这台设备上。在由两个或更多已启用节点运行的模板中，这些节点会共用这台设备，而设备只保留最后一个节点的密钥：只有一个节点能保持隧道，其余节点无法再连接。面板会保存这样的模板，但会给出警告：它在模板页面的行会显示 **请检查**，编辑器中会指出是哪个端点（[[templates#checked-on-save]]）。请改为将配置文件留空并填写 WARP+ 密钥，或为每个节点使用单独的模板。WARP 密钥字段没有生成按钮：在这里随意生成的值永远不对。

### WARP+ {#warp-plus}

WARP+ 密钥让节点改用 Cloudflare 的付费 WARP。把它粘贴到端点表单的 **WARP+ licence key** 中并保存。每个节点会把密钥绑定到它已有的 WARP 设备上，不会注册新设备。

- 每个节点都是一台独立的设备，而一个密钥只覆盖少数几台设备（撰写本文时为五台）。超出后 Cloudflare 会拒绝该密钥，节点继续使用免费 WARP，原因写在节点日志中。
- 清空该字段不会让节点回到免费 WARP；**Recreate profile** 才会，并在每个节点上注册一台新设备。

## 导入端点 {#import}

**添加** 旁边的 **⋯** 按钮（**操作**）会打开导入菜单：

- **从配置文件导入**：WireGuard 的 `.conf`、OpenVPN 的 `.ovpn`、IKEv2 描述文件（strongSwan 的 `.sswan` 或 Apple 的 `.mobileconfig`），或创建 SSTP / IKEv2 连接的 Windows `.ps1` 脚本，会变成一个向外连接的端点。密钥和证书必须写在文件内。文件中没有用户名和密码时（需要登录的配置文件、没有密码的 `.sswan`），在同一个对话框中填写。使用证书登录的 IKEv2 描述文件不被接受。
- **从 NordVPN 导入**：Nord Account 中的访问令牌（NordVPN，然后 Manual setup），或 NordLynx 私钥本身。选择 **国家**，再从 NordVPN 的实时列表中选择服务器，列表显示城市、类型和负载；一次转换最多 200 台。默认不列出 **Dedicated IP** 服务器，因为每台只接受购买了其地址的账户。如果你购买过，请打开**显示 Dedicated IP 服务器**。
- **从 PIA 导入**：PIA 用户名和密码，再从 PIA 的实时地区列表中选择服务器。每转换一台服务器，都会在 PIA 注册一个新密钥。

NordVPN 和 PIA 的服务器会变成 WireGuard 端点。点击 **转换** 后，在保存任何内容之前会先显示每个端点及其可修改的标签；然后 **添加 n 个** 通过普通的保存流程逐个创建，因此保存时的所有检查照样适用。未能转换的内容列在 **未转换** 下。文件、令牌和密码只用于这一次请求，不会保存；每个端点自带自己的密钥。新建的端点还不在任何模板中：请将它们加入模板，并编写使用它们的路由规则。

### PureVPN {#purevpn}

这里没有单独的 PureVPN 菜单项，但它的 OpenVPN 文件可以直接导入：

1. 从 [PureVPN 支持网站](https://support.purevpn.com/purevpn/openvpn-files)下载文件并解压。`OpenVPN` 文件夹中每个地点有两个文件，分别用于 UDP 和 TCP；文件名以国家代码开头，例如 `nl2-auto-udp-qr.ovpn`。
2. 在 PureVPN 网站的 Member Area 中打开 **Subscriptions**，记下其中显示的 VPN 用户名和密码。它们不是你账户的邮箱和密码。
3. 在面板中选择**从配置文件导入**，选择一个 `.ovpn` 文件，并填写该用户名和密码。对每个需要的地点重复此步骤。
4. 将端点加入模板，并编写使用它的路由规则。

先使用 UDP 文件；如果节点所在网络屏蔽 UDP，再换用 TCP 文件。所有文件共用一个客户端证书，有效期至 2027 年 5 月 29 日：请在此之前从 PureVPN 下载新文件并重新导入。

PureVPN 的 WireGuard 文件则不同：PureVPN 为单台设备生成它，如果 30 分钟内没有用它连接，它就会过期。OpenVPN 文件没有这个限制，因此节点请使用它们。

## Tailscale {#tailscale}

`tailscale` 端点使用 **Auth key** 把节点加入 Tailscale 网络；使用 Headscale 服务器时，还需填写 **Control server URL (Headscale)**。它可以 **Advertise routes (CIDR list)**、**Advertise tags** 或 **Advertise as exit node**，也可以把另一台设备用作 **Exit node**。它不为面板用户提供服务；用它从节点访问私有网络，或经由私有网络把流量发送出去。保存端点时，Tailscale 的 SSH 服务器会被拒绝：配置中的任何内容都不会在节点上启动程序。

节点把该端点的登录状态保存在自己的缓存目录中。重新安装节点会保留缓存。如果缓存被清除，端点会用它的 auth key 作为新设备重新登录，所以请使用可重复使用的密钥（无论是否 ephemeral）；已经用过的一次性密钥需要换成新的。更换标签、auth key 或控制服务器同样会作为新设备重新登录。

要自己运行控制服务器，请使用 [[mesh|NX Mesh]] 插件：它会为您创建此端点。没有 **Hostname** 的 tailscale 端点以每个节点自己的名称加入。节点行菜单 → **Tailnet** 显示该节点的 tailnet 地址以及它如何到达每个对端。

## 应用配置文件 {#app-config-files}

WireGuard、OpenVPN、OpenConnect、IKEv2 和 SSTP 用户导入的是文件，而不是链接。面板为每个用户在每个端点、节点和节点地址上生成一个文件：

| 端点 | 文件 | 包含内容 |
| --- | --- | --- |
| WireGuard | `.conf` | 用户自己的私钥和地址，以及服务器的公钥和地址 |
| OpenVPN | `.ovpn` | 内嵌的服务器证书、用户名和密码，以及启用控制通道保护时的密钥（服务器共用的那一个密钥；使用 `tls_crypt_v2` 时为用户自己的密钥） |
| OpenConnect | `.txt` | 服务器地址以及用户名和密码 |
| IKEv2 | `.mobileconfig`（Apple）、`.sswan`（Android 上的 strongSwan）、`.ps1`（Windows） | 服务器地址、用户名和密码，以及需要信任的自签名证书；端口不是 500 和 4500 时不生成文件（[[protocols/ikev2-sstp#ikev2]]） |
| SSTP | `.ps1`（Windows） | 同上，用于 Windows 内置的 SSTP 客户端（[[protocols/ikev2-sstp#sstp]]） |

用户可以在两个地方找到这些文件：

- 在他们的[[~subscription-page|订阅页面]]上按协议分组，每个文件都有文本、复制按钮和下载按钮。WireGuard 文件还附有二维码，供 WireGuard 应用扫描；其他协议的应用不扫描二维码，所以它们的文件以表格列出。IKEv2 文件按系统选择，默认打开用户自己的系统。
- 你可以从用户所在行分发：**二维码 / 链接**会打开**客户端应用**，每个文件都有**保存文件**，WireGuard 文件还有二维码。

MikroTik 路由器也从这些文件中取值（[[protocols/mikrotik]]）。

配置文件只写入一个地址，因此节点的每个链接地址各有一个文件（[[nodes#link-addresses]]）。第一个地址上的文件保留原名；其他地址上的文件在名称后加上该地址的标签，或地址本身。用户已经保存的文件仍是其中写的地址；更改地址后，请给他们发送新文件。

## 只给一个节点的端点 {#per-node-endpoints}

端点会到达模板选择了它的那些节点。对于只有某一台服务器需要使用的、连接上游网络的 WireGuard 客户端，请给这个节点一个选择该端点的、它自己的模板。见 [[templates#a-template-of-its-own]]。

## 编辑和删除 {#editing-and-deleting}

对于供用户连接的端点，**Remark** 是他们在应用中看到的名称；留空则显示标签。其中可以使用变量（[[use/subscriptions#naming-the-entries]]）。模板和路由规则会在标签旁显示它。

修改会到达携带该端点的每个节点。**创建副本**会打开一个按该端点填好、带有新标签和监听端口的表单，保存时才创建。只要选择了某个端点的模板中还有路由规则或默认出站引用它，面板就会拒绝删除它，并列出这些引用。

## 相关页面 {#related}

- [[protocols/wireguard]]、[[protocols/openvpn]]、[[protocols/ikev2-sstp]]：协议详情。
- [[templates]]：端点如何到达节点和用户。
- [[use/certificates]]：OpenVPN、OpenConnect、IKEv2、SSTP 和 MASQUE 的证书。
- [[use/subscriptions]]：提供这些文件的订阅页面。
