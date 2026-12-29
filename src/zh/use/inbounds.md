---
title: "入站"
description: "创建用户连接的入口：协议、端口、传输和 TLS，用户链接中包含的内容，以及入站如何到达节点。"
order: 10
group: core
tags: [protocols, tls]
---

# 入站

[[~inbound|入站]]是用户的一个入口：一个端口上的一种协议，连同其传输和 TLS。入站放在**核心配置 → 入站**下的共享池中，通过[[templates|模板]]到达节点。本页介绍如何创建和编辑入站。各协议的适用场景及其专属选项见 [[protocols/index]]。

<NxShot page="inbounds" alt="入站页面：顶部统计条统计模板中、未使用、TLS、无 TLS 和 REALITY 的入站，下方是标签、类型和监听地址的列表" />

## 入站池 {#the-pool}

列表显示每个入站的标签、类型、监听地址和备注。上方的统计条统计**模板中**和**未使用**的入站，以及使用 **TLS**、**REALITY** 或**无 TLS** 的入站。点击某个计数即可按其筛选列表。

入站在被某个模板包含、且有节点运行该模板之前不起任何作用。同一个入站可以出现在多个模板中。修改一次，所有提供该入站的节点都会得到这项修改。

## 从预设创建 {#creating-one-from-a-preset}

**从预设添加**会打开一组现成的组合，协议、传输和 TLS 都已选好：

| 预设 | 适用场景 |
| --- | --- |
| **VLESS + REALITY** | 通常的第一个入站。不需要域名或证书。 |
| **VLESS + WebSocket + TLS** | 要放在 CDN 后面的入站。 |
| **VLESS + gRPC + TLS** | CDN 能承载的另一种组合，基于 HTTP/2。 |
| **Trojan + WebSocket + TLS** | 使用 Trojan 的 WebSocket 组合。 |
| **Hysteria2** | 基于 UDP 的 QUIC，适合丢包较多的连接。需要 UDP 能到达节点。 |

选择预设**不会创建任何东西**。它只是填好普通表单；你检查后点击**保存**。端口、标签和路径按每次安装随机生成；对于 REALITY，面板会在保存时生成密钥对和 short ID。之后它就是一个普通入站：不会记录它是由哪个预设生成的。

你可以在预设目录中放入文件来添加自己的预设。见 [[routing#your-own-presets]]。

<NxShot page="inbound-new" alt="新建入站表单，打开在 Basic 标签页，显示标签、类型、备注、监听地址和端口字段，以及 Protocol、Transport、TLS、域名前置和 Advanced (JSON) 标签页" />

## 手动创建 {#creating-one-by-hand}

点击**添加**。表单为入站的每个部分设一个标签页；不适用于所选类型的标签页会被隐藏。

| 标签页 | 设置内容 |
| --- | --- |
| **Basic** | **Tag**、**Type**、**Remark**、**订阅中的顺序**、**Listen** 地址和 **Port**，以及链接地址覆盖 |
| **Protocol** | 协议自身的选项 |
| **Transport** | 用于 VLESS、VMess 和 Trojan：普通 TCP、WebSocket、gRPC、HTTP、HTTPUpgrade、QUIC、XHTTP 或 mKCP，以及其路径和选项 |
| **TLS** | 无、TLS 或 REALITY，证书，以及客户端设置 |
| **Multiplex** | 服务端多路复用，用于支持它的协议 |
| **域名前置** | 此入站上的 CDN 前置。见 [[fronting]] |
| **Advanced (JSON)** | 以 JSON 表示的整个入站，用于表单中没有的选项 |

**Tag** 是入站在所有地方的名称：路由规则、ingress 路由和流量历史都引用它。创建后不能修改。显示名称请使用 **Remark**。

## 监听选项 {#listen-options}

在 **Basic** 标签页中协议自身字段的下方，**监听选项**包含监听套接字的设置：TCP fast open、多路径 TCP、UDP 分片和 UDP 会话超时、TCP keep-alive、绑定接口和 routing mark。全部可选。

**Detour (inbound)** 把入站接受的每个连接交给同一节点上的另一个入站。[[protocols/more#shadowtls|ShadowTLS]] 入站需要它，并且在那里是必填项。目标必须是能够接收转交连接的入站（例如不能是 Hysteria2、TUIC、Mieru 或 ingress），自身不能再有 detour，并且必须在每个选择了指向它的入站的模板中被选中。

## TLS {#tls}

**TLS** 标签页有三个选项：**无**、**TLS** 或 **REALITY**。有些协议必须使用 TLS，不提供**无**。

**TLS** 会提供一张证书。在 **TLS 证书**中选择证书来源：

| 选项 | 含义 |
| --- | --- |
| **节点证书** | 节点自己持有的证书，在节点所在行中管理。每个节点提供自己的证书。 |
| 已存储的证书 | [[use/certificates]] 证书库中的任意证书，按名称选择。每个节点都提供同一张证书。 |
| **自带证书（来自配置）** | 入站自己字段中的内容：粘贴的 PEM 或节点上的文件路径。 |

使用节点证书或已存储的证书时，面板会把证书和私钥放进它发送的配置中，续期后的证书也会自动到达使用它的每个节点。如果入站最终没有任何证书，且节点设置了**兜底证书**，则使用该证书。

**REALITY** 不需要证书。面板在保存时生成密钥对和一组 short ID；**生成新的密钥对 + short ID** 会替换它们。每条链接随机选用一个 short ID。VLESS、VMess、Trojan、HTTP 和 AnyTLS 可以使用 REALITY。见 [[protocols/vless-reality]]。

## 链接中包含什么 {#client-settings}

有些设置只用于用户的应用，永远不会发送到节点。它们决定面板在链接和订阅配置中写入什么。

在 **Basic** 标签页中：

- **链接地址（覆盖）**和**链接端口**：在链接中代替节点自己的地址和入站端口。在端口转发后面时使用。如果节点有多个公网地址，请改用节点的链接地址（见 [[nodes]]）。

- **订阅中的顺序**：该入站的条目在每个用户订阅中的位置。数字越小越靠前，允许负数。数字相同的入站保持原有顺序：按节点，然后是前置。它作用于承载该入站的所有节点和前置，在下次更新订阅时生效。只要有一个入站设置了数字，列表就会显示**订阅中的顺序**一列。

- **Xray 客户端掩码**（vless、vmess、trojan 和 hysteria2）：只有 v2rayN、v2rayNG 等 Xray 应用会收到的设置，通过 Xray 订阅以及 vless、trojan、hysteria2 分享链接送达。vmess 链接没有放它们的位置，sing-box 和 Clash 应用也没有这类设置。
  - 在 vless、vmess 和 trojan 上，**fragment** 会拆分 TLS ClientHello，使服务器名称无法从单个数据包中读出。**Packets** 为 `tlshello` 或数据包编号范围（如 `1-3`）；**Piece length** 以字节计，**Delay between pieces** 以毫秒计，**Maximum pieces** 限制拆分的片数。每项可填一个数字或 `10-20` 这样的范围。留空时取 `tlshello`、`100-200` 和 `10-20`。如果这里没有设置 fragment，在 TLS 标签页打开 **Fragment ClientHello** 也会向 Xray 应用发送这些默认值。
  - 在 hysteria2 上，**Noise packets** 会在连接前发送，每行一个：`rand 10-20`（随机字节，最多 1452）、`str text`、`hex 0a0b`、`base64 AAEC` 或 `exp`，每项后面可加一个以毫秒计的延迟，如 `rand 10-20 10-16`。`exp` 数据包每次发送时都会由标签重新生成：`<b 0xc0ff>` 字节、`<r 16-32>` 随机字节、`<rc 8>` 字母、`<rd 4>` 数字、`<t>` 时间、`<c>` 计数器和 `<n>` nonce，如 `exp <b 0xc0><r 16-32><t> 5`，需要 Xray 客户端 26.9.30 或更新版本。**Noise again after silence**（秒，如 `10-20`）会在一段这样长的停顿之后的数据包前再次发送 noise。分享链接也会携带 noise，并连同入站的端口跳跃一起携带。WireGuard 端点也接受同样的 noise（[[use/endpoints#app-noise]]）。

  节点和面板也可以为其下的所有入站设置同样的掩码（[[use/subscriptions#app-masks]]）。此处的设置优先：留空的 fragment 字段先取节点的，再取面板的；**No fragment from above** 或 **No noise from above** 则两者都不继承。

  含有 Xray 客户端会拒绝的值时，保存会被拒绝，因为 Xray 客户端会因为一个这样的值拒绝整个订阅。

在 **TLS** 标签页的**客户端设置（链接与订阅）**中：

- **Server name (SNI)**、**ALPN**、**uTLS fingerprint** 和 **Allow insecure**：用于应用一侧的 TLS 连接。
- **Public key SHA-256 pin**：根据自签名证书计算，并自动写入订阅，让应用只信任这一张证书。
- **Verify peer cert by name**：一个或多个名称（用逗号分隔），Xray 应用用它们代替 SNI 来验证服务器证书。有了它，链接可以发送不同的 SNI，仍能验证公共证书机构签发的证书（例如 ACME 证书），且没有每次续期都会改变的指纹。它在链接中写作 `vcn`，在 Xray 订阅中写作 `verifyPeerCertByName`；sing-box 和 Clash 没有这个选项。面板不检查这些名称：如果证书上没有它们，Xray 应用会拒绝连接。
- 握手分片选项，只有支持这些选项的应用才会收到。
- 使用 REALITY 时：**uTLS fingerprint** 和可选的公钥覆盖。

这些值会与证书上和节点上设置的值合并。入站自身的值优先，其次是节点的，再次是已存储证书的。这里的修改在用户下次拉取订阅时生效；不会向节点发送任何内容。

## 用户 {#users}

你不需要在入站上列出用户。属于包含该入站的模板的每个用户，都会在该模板的每个节点上以自己的凭据在此入站上开通。见 [[templates#which-users-reach-a-template]] 和 [[users]]。

## 可达性 {#reachability}

**监听**列说明用户如何访问每个入站：

| 显示 | 含义 |
| --- | --- |
| 地址和端口 | 入站有自己的端口，通过它访问。 |
| **经由** *标签* | 入站没有自己的端口；由某个 [[protocols/ingress\|ingress]] 路由到它，或由另一个入站 detour 到它。 |
| **不可达** | 没有端口，没有 ingress 路由，也没有入站 detour 到它。节点将其绑定到回环地址，在你为它设置端口或把它加入某个 ingress 之前，它不会出现在订阅中。 |

绑定在 `127.0.0.1` 这类回环地址上的端口视为没有端口：任何用户都无法访问。

设置了链接地址时，它显示在监听地址下方。

## 编辑和复制 {#editing-and-duplicating}

修改会在提供该入站的每个节点上生效。大多数修改在应用时不会影响其他入站。有些协议选项也会写入用户的链接：修改这些选项后，用户必须刷新订阅才能重新连接。各协议页面会说明是哪些选项。

**创建副本**会打开一个按该入站填好的表单，并带有新的标签和端口。按需修改；保存之前不会创建任何内容。批量操作作用于每个勾选的行，对多行创建副本时会立即创建。

## 删除入站 {#deleting-an-inbound}

删除会把入站从所有提供它的模板和节点中移除。只要在选择了该入站的模板中还有其他内容通过标签引用它，例如某条 ingress 路由、另一个入站的 detour 或路由规则，面板就会拒绝删除，并列出这些引用。先移除这些引用或将其指向别处，再删除。

## 相关页面 {#related}

- [[protocols/index]]：各协议及其选项。
- [[templates]]：入站如何到达节点和用户。
- [[use/certificates]]：证书库。
- [[fronting]]：在入站前面放置 CDN。
- [[how/subscriptions]]：链接是如何生成的。
