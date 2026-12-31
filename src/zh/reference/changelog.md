---
title: "更新日志"
description: "面板、节点和官方插件每个版本的变化，以及更新时需要做什么。"
order: 7
tags: [reference]
---

# 更新日志

面板和节点有各自的版本号。**先更新面板，再更新节点**（[[start/update]]）。下载和完整说明在[面板](https://github.com/nx-panel/panel/releases)和[节点](https://github.com/nx-panel/node/releases)的发布页面上。

## 面板 {#panel}

### 下一版本 — 尚未发布 {#panel-next}

- **此次更新后，已授权的面板必须连接许可证服务一次。** 在 `license.nx-panel.org` 应答之前，签发、续订或变更超过 14 天的许可证不生效，面板以免费版运行。如果可以访问该服务，这一步会在面板启动时完成。如果服务器位于防火墙之后，请在更新之前放行到该地址的出站 HTTPS（[[use/licence#first-check-in]]）。
- **许可证页面会说明正在等待。** **最近一次经验证的校验** 会显示面板尚未得到首次应答；此时面板每分钟询问一次，而不是每六小时一次。
- **迁移前释放许可证。** 在旧服务器的 **许可证** 页面点击 **释放许可证**，新服务器即可立即接管，无需等待 72 小时的沉默，每年最多两次（[[use/licence#moving-to-a-new-server]]）。在同一服务器上收回已释放的许可证不计入这两次。
- **启用端口跳跃的 Hysteria2 现在完整提供给 Xray 应用。** Xray JSON 配置现在包含这类入站，需要 26.9.9 或更高版本的 Xray 客户端：更旧的客户端会拒绝整个配置，请让其用户改用分享链接。带噪声包的链接现在也支持端口跳跃（[[protocols/hysteria2]]）。
- **上传路径。** **核心配置 → 上传路径** 让 XHTTP 入站的上传经过靠近用户的中继，下载则直接来自出口节点。中继可以是节点（经或不经隧道），也可以是任何转发端口的服务器。面板会自动设置中继节点，并在订阅中为 Xray 客户端加入条目。见 [[use/upload-paths]]。
- **规则指定了不存在的账户时给出警告。** 如果模板的路由规则或 DNS 规则指定了不存在的账户，模板会显示 **请检查** 并列出这些名称。**Auth user** 字段现在是带搜索框的账户列表，**Client** 和 **Preferred by** 也改为列表（[[use/routing#what-a-rule-can-match]]）。
- **到期或流量用尽的账户不再显示为已停用。** 面板关闭它之后，状态仍为**已过期**或**流量已用尽**。**已停用**表示被人手动关闭，或其代理商的额度已用尽（[[use/users]]）。在 API 中，`status=expired` 和 `status=limited` 现在也返回面板因此关闭的账户，`status=disabled` 不再返回它们：请检查按状态筛选的脚本，尤其是会删除账户的脚本。

### v0.4.2 — 2026 年 12 月 28 日 {#panel-v0-4-2}

请先备份，先更新面板，再更新节点。v0.4.1 的节点可以继续与它配合使用。Shop v0.5.1 和 Notifier v0.4.7 需要此版本的面板。

- **自动删除早已过期的用户。** 用户页面 **⋯** 菜单中的**自动删除…**是一条规则，每天一次删除所选分组中过期超过 90 天（或你设定的天数）的账户。在你开启之前它是关闭的，并且不涉及代理商的用户，除非你把他们包括进来。每位客户都会先收到通知，默认提前 3 天，续费会取消删除。通知由 Shop v0.5.1 和 Notifier v0.4.7 转达：请先更新面板，再更新插件（[[use/user-operations#automatic-delete]]）。
- **最后再开启规则。** 面板只产生通知。如果没有任何扩展或 Webhook 会收到它，表单会提示这一点，而账户仍会被删除。请先更新面板，再更新 Shop 或通知器，在**扩展**页面批准其更新，然后再开启规则。只有主管理员可以保存规则，API 令牌需要同时具有 `users:write` 和 `settings:write`。
- **删除之前的事件。** `user.deleting_soon` 带有删除日期（[[reference/events]]）。通知被撤回后，事件会带着新日期和完整的通知期再次产生：规则被关闭后又开启、账户离开规则范围后又回来、恢复了备份，或者两次每日运行之间隔了大约两天或更久。你自己的插件如果请求该事件，就需要此版本的面板：较旧的面板会拒绝包含未知事件的清单。
- **按分组删除过期用户。** **删除过期用户…**对话框可以限定为某些分组（[[use/user-operations#delete-and-delete-expired-users]]）。
- **用户筛选支持多个分组。** 列表、对当前筛选的操作以及 CSV 都适用。在 API 中重复 `group` 即可；只给一个时含义不变（[[use/users#search-filters-and-sort]]）。
- **许可证联系表单显示为对话。** 你的消息在一侧，供应商的消息在另一侧，日期只在当天的消息上方显示一次。表单下方的说明指出，文字也会通过 Telegram 到达供应商，所以不要在其中写密码或密钥（[[use/licence#contact]]）。
- **创建副本会先打开表单。** 对入站、出站和端点，会打开一个已填好、带有新标签的表单，保存之前不会创建任何内容。对多个勾选的行创建副本时，仍会立即创建。
- **选择时显示备注。** 模板、路由规则、ingress 路由和用户筛选会在标签旁显示备注，选择器可同时搜索两者。出站和端点现在也有 **Remark**，三个页面的搜索框都能搜到它。
- **Remark 中可以使用链接名称变量**，例如 `{NODE_REMARK}`，会按每个条目分别填入。填写了 Remark 的端点现在会以它显示在客户的应用中；未填写时仍显示标签（[[use/subscriptions#naming-the-entries]]）。
- **规则表单中的隧道。** 路由规则的**出站**列表包含你的隧道，不必再手动输入其标签（[[use/tunnels#where-the-relays-traffic-goes]]）。
- **显示地址。** 仪表盘以及节点、前置和证书页面上的眼睛按钮可一次显示所有模糊的地址。浏览器会记住你的选择。
- **仪表盘上的公网 IP。** **服务器系统**向主管理员显示服务器的 IPv4 和 IPv6，节点表格新增 **IP** 列。自身没有公网 IPv4 的服务器（位于 NAT 之后或容器中）会向公共的“我的 IP”服务查询，得到结果后每天最多一次（[[use/dashboard]]）。
- **NordVPN 服务器类型。** 导入列表会标明每台服务器的类型，并默认不列出 **Dedicated IP** 服务器，因为它们只对购买了该地址的账户有效；需要时可自行打开（[[use/endpoints#import]]）。
- 你关闭的隧道在**状态**列中显示为**已停用**。以前它显示**没有连接**，看起来像故障。页面不再测量这样的隧道（[[use/tunnels#health]]）。
- 节点只拒绝某个出站或某条隧道的对端时，面板不再每分钟重新同步所有节点。
- 许可证变更后，面板会把新的限额发送给所有节点。如果面板在完成之前重启，现在会在重启后继续完成。
- UUID 全为零的用户现在会得到由账户名称生成的 MTProxy 密钥，链接中和节点上的一致。MTProxy 无法使用全零的密钥。
- `nx-panel config set user_auto_delete` 无需重启，一小时内生效（[[reference/cli]]）。
- **使用 `sslmode=verify-ca` 通过 TLS 连接 PostgreSQL。** 未指定根证书时，服务器证书现在还必须与其主机名匹配，这是数据库驱动中的一项安全修复。如果更新后面板无法连接，请用 `sslrootcert` 指定服务器的根证书。其他连接不受影响。

### v0.4.1 — 2026 年 12 月 25 日 {#panel-v0-4-1}

通过更新按钮安装（[[use/panel-update]]）。请先备份，先更新面板，再更新节点。v0.4.0 的节点可继续配合使用。

- **MASQUE 服务器现在也能用于基于 Xray 的应用。** 此前只有 sing-box 应用会得到 `masque-server` 的条目。现在，提供 HTTP/3 的服务器也出现在 Xray JSON 配置中，`masque://` 链接会随其他分享链接一起下发，并显示在订阅页面上。应用需要 Xray 26.9.30 或以上，例如 v2rayNG 2.4；Throne 也能读取该链接。这种链接没有标准，因此请先用您的应用试一下（[[protocols/ikev2-sstp#masque]]）。
- **重新开始的续费可以从首次使用起算。** `POST /api/v1/users/renew/{id}` 在 `fresh` 之外支持 `onFirstUse`：`true` 让新周期从账户的下次连接开始，`false` 则从现在开始，并清除以前套餐留下的时长。使用 `true` 时，时长须以 `days` 给出：`months` 会被拒绝，因为日历月没有固定长度。从未使用过的账户仍像以前一样延长。
- **套餐可以限制配置。** 套餐表单中也有**限制配置**，由该套餐创建的每个账户都从该限制开始，批量创建和只销售套餐的代理也一样（[[use/plans]]）。已创建的账户不变。在 API 中它是套餐的 `configFilter`，优先于指定该套餐的创建请求正文中的值。
- **就许可证联系供应商，并加入买家群组。** **许可证** 页面新增 **许可证问题联系**：主管理员在这里就激活、付款、迁移或克隆判定留言，并在同一页面阅读答复。此表单仅用于许可证问题；面板故障或功能建议请到 GitHub 提交 issue。许可证密钥、本安装的 ID、服务器的硬件 ID 和面板版本会随留言一起发送。同一页面上的 **买家 Telegram 群组** 提供进入私密群组的邀请链接：购买许可证时填写的 Telegram 账号可立即加入，其他人需等待供应商批准（[[use/licence#contact]]、[[use/licence#buyers-group]]）。
- **Tailnet。** **Tailnet** 抽屉会说明 v0.4.1 节点每种状态的含义，并隐藏此类节点不再报告的最近一次握手（[[addons/mesh]]）。
- 在没有使用 WireGuard 的环境中，读取账户的链接不再为其生成 WireGuard 密钥。

### v0.4.0 — 2026 年 12 月 23 日 {#panel-v0-4-0}

通过更新按钮安装（[[use/panel-update]]），与节点 v0.4.0 一同发布。请先备份，先更新面板，再更新节点。仍在 v0.3 的节点在此版本中继续工作：面板会按它能读懂的形式发送配置。如需退回 v0.3，请恢复该备份：旧面板读不懂已移动的 WARP 条目。

- **代理商不再能获取模板的内容。** 此前 `GET /api/v1/templates` 会把代理商可用的每个模板的完整配置返回给代理商或绑定到它的令牌，其中包括入站的私钥和出站的密码。现在它只得到模板的名称和备注。拥有 `templates:read` 而没有 `pool:read` 的令牌只得到各条目的标签和类型。设置中，代理商只能读取其客户链接所需的两项。如果有代理商本不该看到这些密钥，请在更新后更换其模板的 REALITY 密钥和出站凭据；之后其用户需要刷新订阅。
- **Cloudflare WARP 成为端点。** 面板首次启动时会把每个 WARP 出站（类型 `masque`）以 `masque-client` 类型移入端点池，标签、设置和模板保持不变，因此引用它的路由规则继续有效，每个节点也保留自己的 WARP 设备。从此出站 API 会拒绝 `masque` 类型（[[endpoints#warp]]、[[reference/api#own-warp]]）。
- **TLS 分片改为单一选项。** 出站的 **Fragment ClientHello** 和路由规则的 **TLS fragment** 可选 `segment`、`disorder`（新增）或 `record`。已保存的开关会改写为该选项；对 v0.4.0 之前的节点仍发送开关，`disorder` 作为 `segment`（[[outbounds]]）。
- **供用户连接的新服务器：** `ikev2-server` 用于 Windows、macOS、iOS 和 Android 内置的 VPN 客户端，每个用户有一个 Apple 描述文件、一个 strongSwan 配置和一个 Windows 脚本；`sstp-server` 用于无需应用的 Windows，附 Windows 脚本；`masque-server` 用于 sing-box 应用 1.15 及以上。它们的用户变化无需断开其他人即可到达节点（[[protocols/ikev2-sstp]]）。
- **IKEv2 和 SSTP 对外连接：** `ikev2-client` 和 `sstp-client` 端点将节点连接到 IKEv2/IPsec 网关或 SSTP 服务器，可手动填写，也可从 `.sswan`、`.mobileconfig` 或 `.ps1` 导入；v0.4.0 之前的节点会收到同标签的 block（[[protocols/ikev2-sstp#connecting-out]]）。
- **按角色提供端点标签：** 路由只在出站中提供客户端端点，只在入站中提供服务器端点；WireGuard 和 Tailscale 两者都有（[[endpoints#serving-users-or-connecting-out]]）。
- **端点覆盖节点的每个地址：** 端点的订阅条目和应用配置文件会像链接一样为节点的每个链接地址各生成一份；第一个地址上的副本保留原名（[[endpoints#app-config-files]]）。
- **订阅页面按协议和系统组织：** 配置文件按协议分块，只有 WireGuard 附带二维码（其应用会扫描）；应用列表和 IKEv2 文件默认打开用户自己的系统。主题新增 `.AppGroups` 和 `.Platform`（[[addons/sub-themes]]）。
- **HTTP 代理上的 HTTP/2 和 HTTP/3：** `http` 入站可以提供它们，`http` 出站可以使用它们，并带有微调字段（[[protocols/more#socks-http-and-mixed]]、[[outbounds]]）。
- **按版本区分的 sing-box 应用：** 1.15 及以上的应用得到更新的形式和新服务器的条目；较旧的应用保留它们能读取的内容（[[use/subscriptions#app-versions]]）。
- tun 入站不再有节点已不再读取的 **Stack** 字段。
  sing-box 应用的基础文档（**订阅默认配置**，[[use/subscriptions]]）中 tun 入站的 `stack` 也被去掉，
  无论是面板自带的默认文档还是你保存的文档；应用会使用它们自己选择的栈。
- 模板中另有三个仅客户端的条件会被拒绝：DNS 服务器地址、DNS 搜索域和网关 MAC 地址。
- 如果 naive 入站的证书有效期超过 naive 客户端接受的上限（目前 200 天，2027 年 3 月起为 100 天），节点会在警告中列出该入站，并说明应改用什么证书（[[protocols/naive]]）。
- **Xray 应用中的 Mux 可以使用了。** 订阅页面不再提醒用户关闭 **Mux**：从节点 v0.4.0 起，它在 Xray 应用能连接的所有代理协议上都可用；WireGuard 条目开启它会在应用内失败。仍在 v0.3 的节点只在 VLESS 和 VMess 上接受它（[[use/subscriptions#mux-in-xray-apps]]）。
- **续费可以从今天开始。** `POST /api/v1/users/renew/{id}` 支持 `fresh`，并可用 `volume` 设定新的流量上限：周期从此刻算起，用量重新计算，`user.renewed` 只发送一次，携带最终的日期和流量。NX Shop v0.5.0 的“重新开始”续订使用它（[[addons/shop#renewal-behaviour]]）。
- **CPU 告警，以及面板自身服务器的告警。** 节点 CPU 超过阈值达到您设置的分钟数时产生 `node.cpu_high`；面板所在服务器则有 `panel.disk_high`、`panel.memory_high` 和 `panel.cpu_high`，各有对应的 `*_recovered`。节点的 CPU 数据需要节点 v0.4.0（[[use/webhooks#host-alerts]]）。
- **用户名称和凭据中不接受控制字符。** 创建或编辑用户时，如果名称或 `config` 的文本值含有换行或其他控制字符，API 返回 400：两者都会写入 VPN 应用导入的文件。已经保存了这类值的用户会保留，其他字段仍可编辑。
- Hysteria 链接现在带有入站的 ALPN。此前 Hysteria 1 应用无法通过链接连接设置为 `h3` 的入站。
- 路由或 DNS 规则若带有其他动作的选项（例如带出站的 `reject` 规则），保存时会被拒绝；已保存的规则发送给节点时会去掉该选项。模板必须有名称。
- AI 客户端修改配置时，会被告知面板实际保存了什么，即使与它发送的不同（[[use/ai-clients]]）。

### v0.3.2 — 2026 年 12 月 16 日 {#panel-v0-3-2}

通过更新按钮安装（[[use/panel-update]]）。节点保持 v0.3.1。

- 在要求 Host 与握手名称一致的地址上，浏览器为同一证书中的另一名称复用连接时会收到 421 Misdirected Request 并重新连接，而不是 404：面板地址后面的附加组件（如 Shop）不再在另一标签页打开面板或同一证书下的其他附加组件后于 Chrome 中消失（[[use/ingress]]）。

### v0.3.1 — 2026 年 12 月 15 日 {#panel-v0-3-1}

通过更新按钮安装（[[use/panel-update]]）。请先备份，然后更新面板，并紧接着更新所有节点：Reality Check
的应答在两者之间发生了变化。v0.3.0 节点没有 Reality Check，面板会提示它版本过旧。在本版本之前从源码构建的
节点仍按旧方式应答，经由它的扫描可能丢弃不在列表中的已发现站点；下次扫描时它们会回来。列表中的站点和
Host pool 中的站点永远不会被改动。

- **Reality Check：** 每个节点附近的 REALITY 目标，由节点自己发现并检查，再从你的其他节点通过真实的
  REALITY 连接测试。节点可以有自己的目标，入站可以跟随它；host 为空的入站可以使用节点的 Host pool。
  需要节点 v0.3.1（[[protocols/vless-reality#reality-check]]）。
- **启动时的报告：** 面板每次启动都会向 nx-panel.org 发送一份报告，无论更新检查是开还是关。报告包含面板的
  版本和平台、其二进制文件的校验和与安装路径，以及是否持有许可证。nx-panel.org 还会记录报告来自的地址及该
  地址所在的国家。每日检查不再发送任何关于面板的信息。这些写在许可证第 4 条以及安装和更新页面中
  （[[start/install-panel#what-nx-panel-org-records]]、[[start/update#what-nx-panel-org-records]]）。
- **已关闭的账户：** 在其节点上保留一周并被拒绝，因此其应用的重试被计为"被拒绝"，而不是握手失败。
  需要节点 v0.3.1（[[use/users#disabling-and-enabling]]）。
- **即时通讯预览：** 在即时通讯软件中发送、为生成预览而被拉取的链接会得到订阅页面，不再算作安装
  （[[use/subscriptions#the-subscription-page]]）；设备列表显示每台设备的应用
  （[[use/users#devices-and-addresses]]）。
- **续期：** 在用户行菜单中一步增加天数或日历月份和流量并清零用量（#18）；**续期与赠送**也可以清零用量
  （[[use/users#renewing-an-account]]、[[use/user-operations#extend-and-gift]]）。
- **日期：** 行菜单中的对话框，显示账户的时间线；导入的账户保留其创建日期，**最早创建**和**最新创建**按它排序
  （[[use/users#live-connections]]、[[use/users#search-filters-and-sort]]）。
- **Xray 客户端：** Xray 订阅以 Xray 客户端现在需要的扁平形式写出站，WireGuard 条目带上 noise，支持
  `exp` 数据包和静默后重发（[[use/endpoints#app-noise]]）。
- **插件：** 面板安装的插件有 **更改设置**（[[use/addons#changing-its-settings]]）。
- 每个表格在浏览器中记住每页行数（[[use/index#how-list-pages-work]]）；波斯文使用面板自带的 Vazirmatn
  字体（[[addons/sub-themes#what-a-theme-is]]）；高对比度覆盖所有组件
  （[[use/index#theme-colour-and-density]]）；Escape 只关闭最上层的对话框，用户对话框在请求进行中也能关闭
  （[[use/index#how-dialogs-behave]]）；数量字段发送所输入的值，例如 1.5 GB；dns-01 传播在区域自己的
  域名服务器上检查（[[use/certificates#acme-challenges]]）；关闭 multipath TCP；依赖已更新，Go 1.27.5。

### v0.3.0 — 2026 年 12 月 4 日 {#panel-v0-3-0}

通过更新按钮安装（[[use/panel-update]]）。请先备份，并先更新面板再更新节点：本面板可与 v0.2.1
节点配合使用，v0.3.0 节点会报告其 tailnet。如果某个模板的路由规则设置了 `fallback_delay`，请在
更新面板后立即更新该模板的节点：本面板以 `300ms` 这样的时长发送它，v0.2.1 节点会拒绝。NX Mesh
需要本面板。

- **AI 客户端：** 助手（claude.ai 或其应用中的 Claude、ChatGPT、Claude Code、Cursor、VS Code）
  可以通过 MCP 读取并操作面板，身份就是它所连接的账户，权限不超过该账户。在主管理员于
  **Services → AI clients** 中开启之前它是关闭的；批量操作和配置更改会先预览，配置更改可在一小时内
  撤销（[[use/ai-clients]]）。
- **每个节点的 tailnet：** 节点行菜单 → **Tailnet** 显示其 tailnet 地址以及到每个对等节点的路径；
  未设置 hostname 的 Tailscale 端点以各节点的名称加入。NX Mesh 插件运行控制服务器
  （[[use/endpoints#tailscale]]、[[addons/mesh]]）。
- **Xray 客户端掩码：** Xray 客户端收到的 fragment 和 noise，可按入站、按节点和为整个面板设置，并以
  `fm` 写入分享链接（[[use/subscriptions#app-masks]]）。
- **域前置：** 不再限制域前置的数量，也不限制一个入站可带的数量（[[use/fronting]]）。
- **代理商：** 表单提供每个订阅路由所响应的域名，或者只提供绑定到该代理商的路由的域名
  （[[use/resellers#a-subscription-domain-per-reseller]]）。
- **AnyTLS：** 填充方案有 **默认** / **随机** / **自定义** 开关（[[protocols/more#anytls]]）。
- 路由规则的 fallback delay 改为时长；通过 API 保存时遵循编辑器的规则；编辑套餐不再丢失其设备限制和
  重置周期；API 参考列出 NX 自有协议的键（[[reference/api#own-protocols]]）。

### v0.2.1 — 2026 年 11 月 25 日 {#panel-v0-2-1}

通过更新按钮安装（[[use/panel-update]]）。请先备份，并先更新面板再更新节点：本面板可与
v0.2.0 节点配合使用，v0.2.1 节点的路径计数更准确。NX Insight v0.0.2 需要本面板。

- **许可证检查：** 面板会读取许可证服务的回答内容，而不只是看有没有回答，因此被拒绝的贡献者
  密钥在下一次检查前一直视为已拒绝，而不是显示为已发送。密钥随每次许可证检查发送，许可证被拒绝
  的面板还会发送免费签到（[[use/licence#contributor-key]]）。
- **前置（Front）：** 开启 **Allow insecure** 时，vless 和 trojan 链接带有
  `allowInsecure=1`，当前的 Xray 客户端应用会拒绝连接；表单、前置所在行及保存时现在都会警告，
  并列出受影响的入站（[[use/fronting]]）。
- **扩展页面：** **编辑** 和 **打开** 留在每一行上，其余操作在行菜单中；已签名插件的 **编辑**
  包含其入口链接（[[use/addons#the-registered-list]]）。
- 路径读取通过一分钟的缓存读取模板的形态；依赖已更新。

### v0.2.0 — 2026 年 11 月 23 日 {#panel-v0-2-0}

通过更新按钮安装（[[use/panel-update]]）。请先备份，并先更新面板再更新节点：本面板可与
v0.1.2 节点配合使用，它们只是缺少下面的路径计数；v0.2.0 节点也能与旧面板配合使用。在安装
读取路径数据的插件之前，一切照旧。

- **面向插件的路径遥测：** v0.2.0 节点可以按入站和客户端网络统计客户端连接的结果——被接受、
  已认证、失败及原因、或在开始后不久被切断；在 Linux 上还有往返时间和重传——以及隧道链路、
  WireGuard 对端、OpenConnect 和 OpenVPN 客户端。在插件持有带新 `telemetry:read` 范围的
  令牌之前一直关闭，面板从不存储客户端地址或网络（[[use/tokens#scopes]]）。在 Linux 上实测：
  没有可测量的变慢。
- **最佳链接优先：** 持有 `telemetry:write` 的插件可以按用户所在网络为每个订阅的链接排序，
  让在那里可用的链接排在最前。
- **贡献者密钥：** 与 NX 共享路径数据的插件会注册一个密钥；**License** 页面会显示它，未注册
  时不发送任何内容（[[use/licence#contributor-key]]）。
- 通过 API 使用已被占用的用户名或管理员名时返回 409 和面板自己的说明；已登录的管理员打开
  登录页会进入仪表盘；依赖已更新。

### v0.1.2 — 2026 年 11 月 12 日 {#panel-v0-1-2}

可以用更新按钮安装（[[use/panel-update]]）。请先做备份，并先更新面板再更新节点：这个面板可以与 v0.1.1 的节点一起工作，节点 v0.1.2 恢复了 OpenConnect 的 DTLS，并带来 WARP+ 许可证密钥。更早的节点会拒绝带有密钥的 WARP 出站，因此请在设置密钥之前先更新节点。**通过 HTTPS 访问时，更新后所有人都需要再登录一次**，因为登录 cookie 变了（[[how/security#sessions]]）。

- **已签名的版本：** 从这个版本起，更新按钮只安装经 NX 签名的版本，并在备份之前检查签名。已发布但尚未签名的版本会显示为可用，但会被拒绝（*not signed yet*），面板保持原样（[[use/panel-update#only-signed-releases]]）。
- **每日版本检查会先询问 nx-panel.org**，发送面板的版本、架构、其程序文件的校验和以及是否持有许可证；地址在 12 个月后删除。没有响应时改为询问 GitHub，且不发送这些信息（[[start/update#what-nx-panel-org-records]]）。
- **导入出站和端点：** 粘贴分享链接得到出站；上传 WireGuard 的 `.conf` 或 `.ovpn` 得到端点；或者登录 NordVPN 或 PIA，从其实时列表中选择服务器，得到 WireGuard 端点。保存之前会先显示每一行，凭据不会保存（[[use/outbounds#import]]、[[use/endpoints#import]]）。
- **ShadowTLS** 通过入站 **Listen options** 中设置的 detour 提供服务（[[protocols/more#shadowtls]]）；**Shadowsocks 2022** 的密钥与其加密方法匹配，长度不对的密钥会被拒绝（[[protocols/shadowsocks]]）；**MTProxy** 每个入站都有自己的 FakeTLS 网站，用户会得到 Telegram 链接（[[protocols/more#mtproxy]]）。
- **批量为用户添加或移除模板**，可以从选择菜单操作，也可以作用于当前筛选（[[use/user-operations#add-or-remove-a-template]]）。
- **入站在订阅中的位置** 由其 Basic 标签页上的顺序号决定（[[use/inbounds#client-settings]]）。
- **按月查看用量并导出 CSV**，适用于节点上各用户的用量和用户在各节点上的用量；超过 30 天的用户流量按天保存（[[use/nodes#stats-health-history-and-uptime]]）。
- **配置文件保留扩展名**：Safari 和 Android 上的 Chrome 曾把 `.conf` 或 `.ovpn` 保存为 `.conf.txt` 或 `.ovpn.txt`（[[addons/sub-themes]]）。
- **WARP：** WARP 出站上的 **WARP+ 许可证密钥**（需要节点 v0.1.2）；若模板的 WARP 出站在两个或更多节点上指定同一个配置文件，会显示警告；WARP 密钥字段不再有生成按钮（[[use/endpoints#warp]]）。
- **OpenVPN：** sing-box 订阅会像 `.ovpn` 一样固定服务器证书的名称；没有名称的证书按指纹固定，因此证书续期后用户需要重新下载文件（[[protocols/openvpn]]）。
- **默认更安全：** 面板拒绝来自其他 origin 页面的写入请求；通过 HTTPS 时，登录 cookie 为 `Secure`，绑定到所在路由的路径，并且是 `SameSite=Strict`；修改路由的前缀会让该路由上的所有人都需要重新登录（[[how/security#sessions]]）。配置中的任何内容都不能在节点上启动程序：OpenConnect 的包装程序路径、Tor 的可执行文件路径、额外参数和插件，以及 Tailscale 的 SSH 服务器，在保存时都会被拒绝（[[use/endpoints#connecting-out]]）。把同一个标签选择两次的模板会被拒绝，去掉其路由仍在引用的条目的更新也会被拒绝（[[use/templates#checked-on-save]]）。
- 以周日为起点的每周重置会保持在周日。此前以周日为起点创建的账户和套餐被保存成了周一；请检查它们（[[use/users#reset-cycles]]）。
- 历史较长的面板会重新压缩节点健康历史；经由从不响应的服务器检查出站时，会显示 *timed out*。
- 使用 Go 1.27.4 构建，修复了其 HTTP 库中的一个安全问题。

### v0.1.1 — 2026 年 11 月 5 日 {#panel-v0-1-1}

可以用更新按钮安装（[[use/panel-update]]）。请先做备份，并先更新面板再更新节点：这个面板可以与 v0.1.0 的节点一起工作，只有节点上的新证书功能需要节点 v0.1.1。

- **OpenVPN：** `.ovpn` 文件现在能在 OpenVPN Connect 中通过验证，无论是 Let's Encrypt 证书还是面板的自签名证书。**用户需要重新下载文件**（[[protocols/openvpn]]）。
- **隧道地址：** 隧道的每个源端都可以自己选择要连接的地址，按故障转移顺序排列，也可以包括节点的管理地址；隧道页面上的 **节点的隧道地址** 按节点设置它们。修改节点地址会立即同步它的隧道（[[use/tunnels#which-addresses-are-dialed]]）。
- **隧道状态** 以图示显示中继、各源端以及它们之间的地址，按每一端的报告着色；隧道的流量图只显示它自己的两端（[[use/tunnels]]）。
- 证书或入站客户端设置中的 **Verify peer cert by name**：Xray 应用用这些名称而不是 SNI 来验证服务器证书，因此链接可以发送其他 SNI，同时仍无需指纹即可验证 ACME 证书。它在链接中以 `vcn` 传递；sing-box 和 Clash 应用没有这个选项（[[use/inbounds#client-settings]]）。
- **证书：** dns-01 新增 ArvanCloud、Selectel、腾讯云（DNSPod）和华为云。向证书机构申请前会先检查域名，通过 http-01 或 tls-alpn-01 申请通配符会被立即拒绝。节点的 ingress 入站会在自己的端口上响应 tls-alpn-01，因此签发证书时入站照常服务（[[use/certificates#checked-before-the-authority-is-asked]]）。
- **Hysteria2 gecko 混淆：** **Obfs type** 在 *salamander* 之外提供 *gecko*，它还会把开头的握手拆成大小随机、带填充的分片。只有较新的应用支持它，因此请在 salamander 入站旁边添加一个 gecko 入站。Xray 订阅现在包含带混淆的 Hysteria2 条目（[[protocols/hysteria2#obfuscation]]）。
- **主题库：** **设置 → 订阅 → 主题库** 可以从公共主题库安装、更新和删除订阅页主题。在 Docker 中，`./sub-themes` 必须以可写方式挂载（[[use/subscriptions#theme-catalogue]]）。
- **代理商：** 已用掉的流量保持已用。删除账户或把它交给其他所有者，不再把流量还给代理商；升级会保留每个代理商当前的数字（[[use/resellers#traffic-allowance]]）。
- **WireGuard：** 当端点的地址范围容不下某个账户时，节点的警告会说明；新建的 WireGuard、OpenVPN 和 OpenConnect 端点从 /16 开始（[[protocols/wireguard]]）。
- **免费版** 支持 50 个用户和 2 个节点（[[use/licence#the-free-tier]]）。
- 指向自签名证书的 Hysteria2 或 Hysteria 链接在指纹旁带上 `insecure=1`，使官方 Hysteria 应用能够连接；指纹仍会被检查（[[use/certificates#pins-in-links]]）。
- 面板未能解释的错误现在会说明是完全没有回应，还是回应并非来自面板本身。

### v0.1.0 — 2026 年 10 月 30 日 {#panel-v0-1-0}

改用 NX 名称。**更新按钮无法安装这个版本**：它会故意失败，不改动任何东西。请以 root 身份在面板服务器上运行一次新的安装脚本；它会迁移现有安装，保留管理员、用户、节点、模板和设置，任何一步失败都会恢复旧安装（[[start/move-to-nx]]）。

- **更新之前：** 先做一份备份并保存好，因为旧版本的备份归档无法恢复到这个版本。不要在它之上回退到旧版本。先更新面板，再更新节点。
- **迁移：** 面板位于 `/opt/nx-panel` 和 `/var/opt/nx-panel`，以 `nx-panel` 用户运行；环境变量改为 `NX_*`；所有人会被登出一次。在你从节点和扩展页面更新它们之前，节点和插件会显示 *需要迁移*。用户需要重新下载 OpenVPN 配置文件或订阅；隧道会自动重连；授权会保留。
- **地址：** **设置 → 地址** 取代了常规页面上的地址设置。面板可以监听多个端口，每个端口有自己的 TLS，并按主机和路径决定提供什么：管理面板、订阅、API、静态网站、重定向、固定回答，或它后面的其他程序。更改立即生效，两分钟内未确认会自动撤回（[[use/ingress]]）。
- **节点不再有自己的配置。** 节点不再带有自己的出站、端点或路由；需要不同配置的服务器使用自己的模板。升级会自动生成这些副本，所以每个节点提供的内容与之前相同（[[use/templates]]）。
- 用户上的 **限制配置**：账户只在匹配其规则的入站和端点上提供服务，规则按协议、标签、TLS 或传输方式匹配（[[use/users]]）。
- **节点页面：** **测试出站** 测量节点运行的每个出站，**流量图表** 打开节点随时间变化的流量。
- **界面：** 有序列表可以拖动或用键盘重新排序；每个字段的标签旁有提示；路由规则的入站从模板自己的入站中选择。

### v0.0.6 — 2026 年 10 月 25 日 {#panel-v0-0-6}

**先更新面板，再更新节点**：v0.0.6 的节点会拒绝带有使用 `direct` 动作的路由规则的配置。此版本面板可与 v0.0.3 到 v0.0.6 的节点配合使用。

- **移除了使用 `direct` 动作的路由规则。** 这个动作从来没有任何作用：使用它的规则会命中，然后路由继续走下一条规则。面板不再提供它，并在首次启动时删除已保存的此类规则，因此路由不会改变。要直接发送流量，请使用 **route** 动作并选择 `direct` 出站（[[use/routing]]）。
- 使用 Go 1.27.3 构建，修复了证书验证中的一个安全问题；界面库已更新。

### v0.0.5 — 2026 年 10 月 17 日 {#panel-v0-0-5}

面板和节点可以按任意顺序更新；此版本面板可与 v0.0.3 和 v0.0.4 的节点配合使用。

- **限定于所选模板的代理商。** 在管理员上开启 **仅限所选模板** 并选择 **允许的模板**：它的用户只会放在这些模板上，只能使用这些模板的节点。移除一个模板后，保存时即把用户从该模板移出，节点无需重启（[[use/resellers]]）。
- **OpenVPN 和 OpenConnect 端点：** 表单涵盖推送给客户端的路由、DNS 服务器和 ping 计时器，控制通道保护（`tls_auth`、`tls_crypt`、`tls_crypt_v2`，每个用户有自己的客户端密钥），OpenVPN 客户端的服务器列表，以及 OpenConnect 客户端的一次性密码密钥（[[use/endpoints]]）。
- 出站的 **Cloudflare WARP 预设**：每个节点首次启动时注册自己的 WARP 设备，无需输入任何内容，节点之间也不共用账户（[[use/outbounds]]）。
- **节点：** 警告不再列出面板之后已删除的条目；更改端口后安装会把节点移到新端口；安装按钮会先保存节点。
- Docker 镜像运行在 Alpine 3.24 上。

### v0.0.4 — 2026 年 10 月 14 日 {#panel-v0-0-4}

面板和节点可以按任意顺序更新。v0.0.4 的节点包含一个重要的崩溃修复，所以也请更新节点。订阅域名设置中的端口（`sub.example.com:2095`）在升级时会被移除；链接改用面板监听的端口。

- **用户和所有者：** 每个管理员和运营者都能看到所有用户；运营者拥有自己创建的用户，用户页面默认打开 **仅我的用户**。主管理员可以把用户交给其他运营者或代理商，逐个或按选择批量进行（[[use/users]]）。
- **节点：** 只有连续两次心跳丢失才会把节点标记为断开；节点安装命令可以配合面板的自签名证书使用；没有名称、地址中带协议或端口、或端口不在 1–65535 范围内的节点会被拒绝。
- **订阅：** 波斯语订阅页面以伊朗太阳历显示日期，并使用波斯数字。
- **界面：** 日期字段使用你所用语言的日历；更改面板的地址、端口、基础路径或 HTTPS 后，重启会把浏览器带到新地址；每个页面的帮助按钮会在本文档中打开对应页面；规则集新增 **从预设添加** 按钮。

### v0.0.3 — 2026 年 10 月 9 日 {#panel-v0-0-3}

先更新面板，再更新节点：v0.0.3 的节点需要这个版本的面板。此版本面板仍可与旧节点配合使用，但实时配置变更和干净的额度截断需要 v0.0.3 的节点。

- **变更无需重启即可到达节点。** 修改模板、路由、DNS 或规则集会应用到正在运行的节点上；只有必要时才会重启（[[how/config-sync]]）。
- **规则集来自面板。** 面板下载每个列表并发送给节点，因此一个无法访问的列表不会再让节点停止。
- **用警告代替失败。** 节点无法运行的条目会在节点上列出，其余部分继续工作；缺少某个入站所需凭据的账户会被排除在该入站之外，并给出警告。
- **你停用的节点会停止服务**，删除节点也会让它停止。
- **插件可以装在面板自己的服务器上**，无需 SSH，并使用面板签发的 HTTPS 证书（[[addons/directory]]）。
- **订阅** 能在当前基于 Xray 的应用和 sing-box 应用上加载并连接；只对客户端应用有意义的选项不再在服务端提供；出站支持 VLESS Encryption。
- **界面：** 仪表盘上的快速上手卡片；地址在指针移上去之前保持模糊；节点落后于最新节点版本时显示提示。

### v0.0.2 — 2026 年 10 月 5 日 {#panel-v0-0-2}

- **服务菜单：** 面向管理员的 Telegram 和电子邮件通知、投递日志、备份目的地（兼容 S3、SFTP、Telegram）和单点登录（Google、Microsoft、GitHub、GitLab、Keycloak、Authentik、Okta、Auth0，以及任何 OpenID Connect 或 OAuth 2.0 提供方）。Webhook 移到了服务下。
- **插件：** 浏览[插件目录](https://addons.nx-panel.org)，用认领码或通过 SSH 安装，暂停，查看健康状态，只在更新请求更多权限时才需要批准。
- **路由测试：** 询问节点某个连接会命中哪条规则、走哪个出站。
- **用户和代理商：** 管理员停用的账户会保持停用；过期的代理商不能再使用面板；新增读取、修补和续费单个用户的路由；新增用于链接的 `public_address` 设置。
- **界面：** 可以固定的菜单，第二个内置订阅页面主题（琥珀色）。
- **安全：** 面板不能再被其他网站嵌入框架。
- **已移除：** 规则集下载镜像及其设置（节点通过推送获取规则集，因此节点也要更新到 v0.0.2）、旧的 `/module/*` API，以及按插件划分的用户表和管理员表。

### v0.0.1 — 2026 年 9 月 27 日 {#panel-v0-0-1}

第一个稳定版本。从这个版本开始，面板可以在它的 **面板更新** 页面上自我更新（[[use/panel-update]]）。

## 节点 {#node}

### v0.4.2 — 2026 年 12 月 28 日 {#node-v0-4-2}

请先更新面板，再更新节点（[[start/update]]）。

- **MTProxy 修复。** 客户端在握手中途离开时，节点可能崩溃。用户同步可能卡住，已移除的用户仍可能继续得到服务。客户端读取缓慢时内存会增长。一个密钥无效的用户会让整个入站停止服务：现在只跳过该用户，并在警告中指出其名称。Telegram 在关闭连接前发送的最后一些数据现在会送达：客户端最多有 10 秒来接收。
- **MTProxy：`doppelganger_urls` 和 `auto_update` 现在真正生效。** 两者在你设置之前都是关闭的，而且此前都从未发出过任何请求。如果你设置过它们，更新后你的节点会第一次发出这些流量：它会抓取 **Doppelganger URLs** 中的页面，开启 `auto_update` 时还会从 `core.telegram.org` 读取 Telegram 的服务器地址列表。要停止，请清空 **Doppelganger URLs**，并在入站的 JSON 标签页中移除 `auto_update`（[[protocols/more#mtproxy]]）。
- **端口跳跃在 IPv4 上恢复正常。** 设置了端口范围的 Hysteria 或 Hysteria2 入站，在默认监听地址 `::` 上完全收不到通过 IPv4 连接的客户端，无论是主端口还是跳跃端口。
- **入站设置变更时，多路复用的客户端继续工作。** 用一条连接承载多个请求的客户端，无论是 sing-box 应用的多路复用、基于 Xray 的客户端所说的 Mux，还是 AnyTLS，此前在重新连接之前每个新请求都会被拒绝。现在它的新请求按入站当前的用户来放行。
- **被移除的用户会立即断开，即使同一次保存中入站的设置也变了。** 密码或 UUID 被更改的用户也一样。此前只有在仅用户发生变化时才会这样。其他人保持连接。仍在 WireGuard、OpenVPN、OpenConnect、IKEv2、SSTP 或 MASQUE 端点上的用户保留这些会话。在 Hysteria、Hysteria2 和 TUIC 上，入站变更仍像以前一样让所有客户端重新连接。
- **凭据不再写入日志。** Hysteria、TUIC、VLESS 和 OpenConnect 不再把密码、UUID 或 auth 字符串写入节点日志。
- 节点会上报自己的公网 IP，供面板的仪表盘显示。
- **路径遥测统计更多入站**，供 [[addons/insight|NX Insight]] 使用：Hysteria、Hysteria2、TUIC、MTProxy、TrustTunnel、naive、ShadowTLS、基于 TCP 的 Mieru，以及 socks、http 和 mixed 入站，现在会把每个客户端连接报告为已接受、已认证或失败。暂未统计：基于 UDP 的 Mieru，以及基于 HTTP/3 的 naive 和 http（[[addons/insight#what-it-needs]]）。

### v0.4.1 — 2026 年 12 月 25 日 {#node-v0-4-1}

更新的核心版本。请先把面板更新到 v0.4.1（[[start/update]]）。

- **MASQUE 客户端：** `masque-client` 的 context ID 选项换了新名称 `disable_capsule_context_id`；旧名称 `capsule_include_context_id` 仍可读取。
- **Docker 镜像可在 ARM（arm64）服务器上启动。** 此前发布的 arm64 镜像会立即以 `/app/nx-node: not found` 退出。amd64 镜像和脚本安装不受影响。
- **naive 出站可在 Docker 镜像中使用。** 镜像原先带的库无法被其基础系统加载，因此节点会跳过所有 naive 出站并给出警告。naive 入站和脚本安装不受影响。
- **WireGuard 和 Tailscale 使用新的引擎。** Tailscale 登录会保留：节点在 tailnet 中仍是同一设备，地址不变。没有中继的 tailnet（例如用 NX Mesh 创建的）在节点加入后显示为运行中，而以前会停留在启动中。节点不再报告与对端最近一次握手的时间（[[addons/mesh]]）。

### v0.4.0 — 2026 年 12 月 23 日 {#node-v0-4-0}

新的核心版本。请先把面板更新到 v0.4.0（[[start/update]]）。

- **HTTP、Mixed 和 Naive 入站从连接本身获取客户端地址。** 此前它们相信任何客户端都能填写的 `X-Forwarded-For` 头，因此账户可以用虚假地址绕过地址数限制。如果您的此类入站位于自己的代理或 CDN 之后，其所有用户现在都会按该代理的地址计算：更新前请检查他们的**地址数限制**（[[how/accounting#the-address-limit]]）。
- WireGuard、OpenVPN 和 OpenConnect 改用节点内更轻量的网络栈。
- WARP 成为使用核心自带 MASQUE 客户端的 `masque-client` 端点，填写服务器时即为普通 MASQUE 客户端；仍在 v0.3 的面板在此版本中仍可发送旧的 `masque` 出站。节点在更新后保留自己的 WARP 设备。
- 带混淆的 hysteria 和 hysteria2 入站（salamander、gecko、XPlus）在新的 QUIC 栈上保留混淆。
- 从端点出去的半关闭连接仍会在静默 30 秒后关闭。
- 提供 `ikev2-server`、`sstp-server` 和 `masque-server` 端点，其用户变化无需重启：其他人保持连接，被删除的用户立即断开。
- 通过 `ikev2-client` 和 `sstp-client` 端点对外连接。
- `http` 入站和出站支持 HTTP/2 和 HTTP/3。
- 开启 **Mux** 的 Xray 应用在 Trojan、Shadowsocks、SOCKS 和 HTTP 上也能连接，TCP 和 UDP 都可以，而不只是 VLESS 和 VMess。其中的每条连接都作为该用户自己的连接被路由、计量和限制；被移出入站的用户无法再通过仍在线的 Mux 连接打开任何新连接。
- **按嗅探到的域名或协议匹配的路由规则，现在对 WebSocket 和 gRPC 上的 Trojan 与 VMess 也生效。** 此前 `sniff` 规则在这些连接上读不到任何内容，因此屏蔽或改道某个域名、某种协议的规则会漏掉只带地址到达的连接。更新前请检查您的规则：使用这些传输的用户可能会第一次发现某个网站被屏蔽，或改走另一条线路（[[use/routing]]）。
- 使用 `sniff` 规则时，由服务器先发言的服务（如 SSH 和 SMTP）现在可以通过 TrustTunnel、多路复用的 Sudoku，以及 XHTTP 上的 Trojan 和 VMess 访问。
- **下载结束会立即传达给应用。** 此前当网站或服务器先关闭连接时，使用 Shadowsocks、VMess、WebSocket 或 XHTTP 上的 Trojan，以及 gRPC 上任何协议的应用，要等 30 秒或更久才能看到结束。`stream` 和 `poll` 模式的 Sudoku 也是如此，其客户端还会不停地向节点发出请求。
- **在 gRPC 上被切断的用户会真正断开。** 此前被删除、被停用或流量用尽的账户会保留已建立的 gRPC 连接并继续使用。
- 当对方已发送完毕时，限速不再中断上传；目标无法到达时，也会告知受限速用户的 SOCKS 应用。
- 开启 multiplex 的 Sudoku 出站可以传输 UDP。
- 向面板上报服务器的 CPU 占用，用于 CPU 告警（[[use/webhooks#host-alerts]]）。
- **`stream` 和 `poll` 模式的 Sudoku：** 较长的下载不再在 30 秒或 2 分钟后被切断，缓慢的目标不再使上传终止，代理的临时错误不再关闭隧道；mihomo 1.19.31 及以上可以连接，`multiplex` 可关闭或开启，但不能为 `auto`。其重放保护占用的内存有上限。
- mKCP 上的上传不再卡住；XHTTP 上以关闭连接结束的上传会完整到达；ALPN 为 `http/1.1` 的 XHTTP 出站会使用 TLS。

### v0.3.1 — 2026 年 12 月 15 日 {#node-v0-3-1}

**请先将面板更新到 v0.3.1**，然后紧接着更新所有节点：Reality Check 的应答在两者之间发生了变化，在本版本之前
从源码构建的节点可能使扫描丢弃不在列表中的已发现站点，直到下次扫描。节点更新到 v0.3.1 之前，已关闭的账户
仍像以前一样立即从该节点上移除。

- **Reality Check：** 节点发现其自身地址附近的站点，并从自己的网络检查每一个，不保存任何内容；其应答说明
  一次运行如何结束，因此中途中断的运行不会删除任何内容（[[protocols/vless-reality#reality-check]]）。
- **已关闭的账户：** 一周内被拒绝，并与握手失败分开计数（[[use/users#disabling-and-enabling]]、
  [[addons/insight]]）。
- **半关闭的连接** 在静默 30 秒后关闭，不再因对端从不完成关闭而堆积（#19）。
- **修复：** 拒绝在活动的 XHTTP 会话上的第二个 GET；发送 QUIC 分片的客户端不能再把连接拖在嗅探中；UDP
  会话的队列有上限；所有监听器关闭 multipath TCP；dns-01 传播在区域自己的域名服务器上检查
  （[[use/certificates#acme-challenges]]）。
- 依赖已更新，Go 1.27.5。

### v0.3.0 — 2026 年 12 月 4 日 {#node-v0-3-0}

**请先将面板更新到 v0.3.0**，再从节点页面逐个更新节点。v0.2.1 节点仍可与其配合使用，只是没有
tailnet 报告。如果某个模板的路由规则设置了 `fallback_delay`，请同时更新面板及其节点：v0.2.1
节点会拒绝新面板发送的时长值。

- **每个节点报告自己的 tailnet：** 对每个 Tailscale 端点，报告其地址以及每个对等节点的到达方式——
  直连或经由中继。面板在节点的 **Tailnet** 中显示这些信息，NX Mesh 据此让一个节点连接另一个节点
  （[[use/endpoints#tailscale]]、[[addons/mesh]]）。
- **入站修复：** Hysteria 的发送节奏和 Hysteria 2 的混淆数据包；HTTP、mixed、WebSocket、
  HTTPUpgrade 和 ShadowTLS 的请求头与握手限制；VMess 和 VLESS 的多路复用；Shadowsocks 的 UDP。
- **OpenVPN：** 重新协商、`tls-cipher` 和 `tls-groups` 名称、Netscape 证书类型以及静态密钥模式。
- **出站和 DNS：** REALITY 验证失败不再拖住拨号；基于 TCP 或 TLS 的 DNS 不再卡在已断开的连接上。
- 依赖已更新。

### v0.2.1 — 2026 年 11 月 25 日 {#node-v0-2-1}

**请先将面板更新到 v0.2.1**，再从节点页面逐个更新节点。v0.2.0 节点仍可与其配合使用。

- **路径计数更准确：** 每个连接最多计一次失败，计数关闭期间不计任何内容。OpenConnect 在签发
  cookie 时计入登录，并关闭被拒绝的隧道；OpenVPN 的 UDP 会话有单独的份额；WireGuard 不计入
  计数关闭期间发生的情况。
- 依赖已更新，其中包括 `mieru` v3.40.0。

### v0.2.0 — 2026 年 11 月 23 日 {#node-v0-2-0}

**请先将面板更新到 v0.2.0**，再从节点页面逐个更新节点。v0.1.2 节点仍可与其配合使用，只是
没有路径计数。

- **失败的握手看起来像真实服务器。** TLS 入站像普通 HTTPS 服务器那样关闭失败的握手，而不是
  重置；其他协议会一直读取直到探测方放弃，而不是在固定字节数后或第一个字节就关闭。基于 TLS 的
  XHTTP、HTTPUpgrade 和 TrustTunnel 在握手失败后不再挂起。已认证的连接行为不变。
- **路径计数**，在面板请求之前保持关闭：按入站和客户端网络统计的连接、重放的握手、隧道链路、
  WireGuard 对端、OpenConnect 客户端和 OpenVPN 会话；内存有上限，关闭时为零。节点从不根据
  计数采取行动。
- 依赖已更新，其中包括 `pion/dtls` v3.1.16；OpenConnect 的 DTLS 照常恢复。

### v0.1.2 — 2026 年 11 月 12 日 {#node-v0-1-2}

**请先把面板更新到 v0.1.2**，然后在 **节点** 页面逐个更新节点。v0.1.1 的节点仍可与它一起工作，但没有 OpenConnect 的 DTLS 和 WARP+ 许可证密钥。

- **OpenConnect 的 DTLS 重新可以连接。** DTLS 会话可以恢复，不打招呼就离开的客户端会在 30 秒后被发现，空闲的客户端会在 70 秒后被断开，握手失败会作为一条带用户名的警告记入日志（[[protocols/openvpn#openconnect]]）。
- **WARP+ 许可证密钥** 会绑定到节点自己的 WARP 设备上，不注册新设备；被拒绝的密钥会连同 Cloudflare 给出的原因记入日志，节点继续使用免费 WARP。通过 ID 和令牌指定现有配置文件的 WARP 出站现在可以注册（[[use/endpoints#warp-plus]]）。
- **配置中的任何内容都不能启动程序：** 带有 OpenConnect 包装程序路径、Tor 可执行文件路径、额外参数和插件，或 Tailscale SSH 服务器的配置会被节点拒绝，并指出是哪个选项。
- Tor 出站的数据目录和在核心设置中指定的日志文件保存在节点的 `cache/` 目录中（[[reference/files-and-ports#node-files]]）。
- 出站检查在节点上有完整的时间，因此从不响应的服务器会显示 *timed out*。
- 使用 Go 1.27.4 构建，修复了其 HTTP 库中的一个安全问题。

### v0.1.1 — 2026 年 11 月 5 日 {#node-v0-1-1}

**请先把面板更新到 v0.1.1。** v0.1.0 的节点仍可与它一起工作。

- **OpenConnect 客户端保持连接。** 每个数据包现在作为一条 TLS 记录发出；此前所有基于 libopenconnect 的客户端在连接后会立即断开会话。DTLS 暂时仍无法连接，因此流量走 TLS。
- ingress 入站会在它占用的端口上响应 tls-alpn-01 验证，因此节点签发和续期证书时入站照常服务。
- dns-01 新增 ArvanCloud、Selectel、腾讯云（DNSPod）和华为云。
- 修复了 tls-alpn-01 路径中的一个崩溃。

### v0.1.0 — 2026 年 10 月 30 日 {#node-v0-1-0}

改用 NX 名称。**先把面板更新到 v0.1.0**，然后在节点页面（节点显示 *需要迁移* 的地方）更新每个节点，或在节点上运行那里显示的安装命令（[[start/move-to-nx]]）。

- 节点位于 `/opt/nx-node` 和 `/var/opt/nx-node`，以 `nx-node` 用户运行（Docker 使用 `ghcr.io/nx-panel/node`）。安装脚本会迁移以旧名称安装的节点（脚本安装或 Docker），保留其地址和证书，任何一步失败都会恢复旧节点。
- 环境变量改为 `NX_*`（`NX_STATE_DIR`、`NX_NODE_LISTEN` 等）。
- 协议和功能与 v0.0.6 相同。

### v0.0.6 — 2026 年 10 月 25 日 {#node-v0-0-6}

**先把面板更新到 v0.0.6**：此版本节点会拒绝整份带有使用 `direct` 动作的路由规则的配置，而旧版面板仍可能发送这类规则。

- **urltest 出站可以工作了。** 节点选择最快的成员，并在某个成员失效时切换；以前这种类型的出站会让整份配置无法启动。
- **大数据包下 QUIC 和 UDP 会话保持连接**：Hysteria、Hysteria2 和 TUIC 会话，以及其他协议转发的 UDP，不再因数据包超出网络路径的大小而关闭。
- 已用当前基于 Xray 的应用和 sing-box 应用在所有协议和传输方式上测试。
- 使用 Go 1.27.3 构建，修复了证书验证中的一个安全问题。

### v0.0.5 — 2026 年 10 月 17 日 {#node-v0-0-5}

无需更新面板。在 Docker 中使用 Tailscale 端点时，请把 `/app/cache` 放在主机存储上，就像随附的 `docker-compose.yml` 那样。

- **MikroTik（RouterOS）客户端可以连接 OpenVPN 服务器。**
- **Tailscale 端点会保留自己的设备**，重启或换新容器后不变；一次性认证密钥用完后仍保持登录。
- **启动警告会自动清除**，只要面板添加、修复或删除了该条目。
- Docker 镜像运行在 Alpine 3.24 上。

### v0.0.4 — 2026 年 10 月 14 日 {#node-v0-0-4}

无需更新面板。**不要跳过这个版本**：当路由规则对流量进行嗅探（例如屏蔽种子的预设）时，一个精心构造的 QUIC 数据包可能让整个节点崩溃。

- 更多输入校验修复：HTTP 传输请求的大小上限、gRPC 帧长度检查、Trojan 多路复用的内存泄漏、多用户 Shadowsocks 的竞态条件。
- 修改出站时，使用它的 detour、选择器、URL 测试和 DNS 服务器会一并更新。
- 删除的入站真正停止服务：已连接的客户端会被断开。
- 在客户端连接时删除 OpenConnect 端点不再让节点卡住；被拒绝的配置不会留下任何在运行的部分。
- Hysteria、Hysteria 2 和 TUIC 的 UDP 修复。

### v0.0.3 — 2026 年 10 月 9 日 {#node-v0-0-3}

- 路由、DNS、日志和规则集的变更无需断开连接即可应用。
- 被拒绝的配置会让上一份配置继续运行；节点无法运行的条目以警告形式报告。
- 在 OpenVPN、OpenConnect、SOCKS、HTTP、mixed 和 naive 入站上添加或移除用户，不再影响其他用户的连接。
- 节点只在能连上面板时提供服务：在面板中停用后，它就停止；面板三分钟无法访问时，它会停止，直到连接恢复（[[how/node-lifecycle]]）。
- VLESS、VMess 和 Trojan 出站可以使用 XHTTP 和 mKCP；出站支持 VLESS Encryption。
- Shadowsocks、VMess、Trojan 和 gRPC 的传输速度更快。

### v0.0.2 — 2026 年 10 月 4 日 {#node-v0-0-2}

规则集由面板推送下发。请与面板 v0.0.2 或更高版本搭配使用。

### v0.0.1 — 2026 年 9 月 25 日 {#node-v0-0-1}

第一个稳定版本，与面板 v0.0.1 搭配。节点从面板安装和更新（[[start/add-node]]）。

## 插件和工具 {#addons-and-tools}

| 版本 | 日期 | 说明 |
|---|---|---|
| NX Mesh v0.1.1 | 2026 年 12 月 15 日 | 软件包更新，其中包括 Tailscale 1.106.5；管理后台有了自己的图标，并自带波斯文字体；关闭 multipath TCP；Go 1.27.5（[[addons/mesh]]） |
| NX Mesh v0.1.0 | 2026 年 12 月 3 日 | 首个版本，免费且开源；需要面板 v0.3.0，**Tailnet** 抽屉需要节点 v0.3.0（[[addons/mesh]]） |
| NX Insight v0.0.8 | 2026 年 12 月 28 日 | 主题可跟随系统，或固定为浅色或深色；配合面板 v0.4.2，入站旁显示备注；已从面板移除的入站默认隐藏，需要时可显示（[[addons/insight#overview]]）；软件包更新 |
| NX Insight v0.0.7 | 2026 年 12 月 23 日 | 订阅排序开关，以及不参与排序的节点和入站，位于 **设置 → 排序**（[[addons/insight#subscriptions-best-link-first]]） |
| NX Insight v0.0.6 | 2026 年 12 月 15 日 | 来自节点自身内部网络的客户端在概览中有单独的表格，且从不被评判；矩阵显示节点拒绝的连接，这需要面板和节点 v0.3.1（[[addons/insight#overview]]）；读取 NX 报告的新形式；自带波斯文字体；关闭 multipath TCP；软件包更新，Go 1.27.5 |
| NX Insight v0.0.5 | 2026 年 12 月 4 日 | 需要面板 v0.2.1。模式 B 只发送在 **NX 网络** 页面勾选的国家（伊朗、俄罗斯、中国中的若干个）；NX 的两个数据源——每小时各客户端网络和地区的状况，以及每天（仅限有许可证的面板）各协议形态的状况——显示在 AI 分析页面的 **NX** 选项卡中；对某网络自身流量不足的节点或 inbound，按每日数据源在订阅顺序中排位（[[addons/insight]]） |
| NX Insight v0.0.2 | 2026 年 11 月 25 日 | 需要面板 v0.2.1。**Mode B**，开启前保持关闭：每小时向 NX 发送批次并取回 NX 的报告（[[addons/insight]]）；新增 **设置** 页面，用于告警、AI 模型、metrics 令牌和账户 |
| NX Insight v0.0.1 | 2026 年 11 月 23 日 | 首个版本；需要面板和节点 v0.2.0（[[addons/insight]]） |
| NX Shop 下一版本 | 尚未发布 | 在机器人的付款页面点 **取消** 也会取消订单（[[addons/shop-payments#money-and-the-wallet]]）；被拒的凭证可重新审核，可填写拒绝原因，并可结束 30 天的等待（[[addons/shop-payments#reopen]]）；从钱包支付前先询问，默认关闭（[[addons/shop-payments#confirm-wallet]]）；机器人中的自动续订页面，显示钱包差额（[[addons/shop#auto-renew-in-the-bot]]）；未付款订单提醒一次，默认关闭（[[addons/shop#unpaid-reminder]]）；仅限首次购买的折扣码（[[addons/shop-promotions#discount-codes]]）；销售消息注明购买类型、服务和付款方式（[[addons/shop-support#group-reports]]）；凭证显示处理人的名称，群组中的凭证帖子按机器人的写法显示金额；仅在出售流量时，流量通知才提供额外流量；通知文案可用 `.Trial`（[[addons/shop#bot-texts]]）；测试与误录不计入报表（[[addons/shop#tests]]）；一个订单、一次付款购买多个服务，默认关闭（[[addons/shop#several-at-once]]）；请客户评分，默认关闭（[[addons/shop-support#ratings]]）；`nx-shop move` 可在 SQLite 与 PostgreSQL 之间迁移（[[addons/shop-backup#change-database]]） |
| NX Shop v0.5.1 | 2026 年 12 月 28 日 | 需要面板 v0.4.2：请先更新面板，并在其**扩展**页面批准更新。客户列表的筛选、排序和计数涵盖所有客户（[[addons/shop#customers-list]]）；可同时为多位客户设置银行卡凭证、关闭自动续订和发送消息（[[addons/shop#many-customers]]）；按客户和日期查找订单；导出客户、订单和报表的 CSV（[[addons/shop#csv]]）；可按店铺关闭客服工单（[[addons/shop-support#tickets-off]]）；在面板的自动删除移除过期账户之前，发送带续订按钮的消息，如果消息在服务已续订、删除或转移之后才到，则不发送（[[addons/shop#before-a-deletion]]）；**最近到期**列显示面板最近告知的每项服务的到期时间，或说明为何没有日期；CSV 导出会记入操作记录（[[addons/shop-staff#activity]]）；在 SQLite 上，搜索可找到任何文字的名称，不区分大小写；银行卡可按你设定的顺序使用，而不是轮流（[[addons/shop-payments#card-order]]）；所选的卡已满时，付款转到下一张卡；机器人的 `/admin` 中新增返回主菜单的按钮；软件包更新 |
| NX Shop v0.5.0 | 2026 年 12 月 25 日 | 每个人有自己的账户和角色（客服、销售或经理），在管理后台、机器人和群组中一致，并记录谁做了什么；退回旧版本之前请移除客服和销售（[[addons/shop-staff]]）；通过一次性链接把服务转让给其他客户，默认关闭，管理员也可直接转移（[[addons/shop-support#transfer]]）；商品可售数量的上限（[[addons/shop#stock]]）；给客户的帮助页面，可带图片和视频链接（[[addons/shop-support#help]]）；在 **安全** 页绑定 Telegram，绑定另一个 Telegram 账户会解除之前账户的绑定（[[addons/shop-telegram#pair-your-telegram]]）；卖家店铺中只有绑定到其管理员的 Telegram 账户仍是审核人，旧账户在升级时移除（[[addons/shop-storefronts#the-sellers-set-up]]）；通过 Shop 机器人发送的备份发给经理和在 Shop 中没有账户的 Telegram 账户，不发给客服和销售（[[addons/shop-staff#receipts-only]]）；客户页面上的自动续订，可由管理员关闭并通知客户；“重新开始”方式下在到期那一刻运行，不丢任何一天（[[addons/shop#auto-renew-timing]]）；续订通知不再计入“重新开始”丢弃的天数，配合面板 v0.4.0，面板发给管理员的消息也显示正确的日期和流量；对账单中显示钱包备注；按客户看到的方式为服务命名，导入的客户以其面板账户命名（[[addons/shop#account-names]]、[[addons/shop-import#from-this-panel]]）；卡组：客户可获得哪些卡（[[addons/shop-payments#card-groups]]）；银行卡凭证三种状态：按规则、始终信任或始终询问，客户页面显示计数，事后驳回的凭证会设为始终询问（[[addons/shop-payments#approved-by-themselves]]）；“重新开始”的周期按套餐起算：套餐从首次连接起计时的，从下次连接开始，需要面板 v0.4.1 或更高版本；剩余天数在任何面板上都会作废（[[addons/shop#fresh-start]]）；按套餐续费时也会设置该套餐的**限制配置**，需要面板 v0.4.1 或更高版本（[[addons/shop#renewing-from-a-plan]]）；用付费商品续订的试用会变为普通账户，采用付费名称和套餐分组，也可设为不可续订；已结束的试用会被删除，即使客户购买了其他服务（[[addons/shop#renewing-a-trial]]） |
| NX Shop v0.4.0 | 2026 年 12 月 18 日 | “新配置”旁边的新订阅链接（[[addons/shop-support#new-link]]）；续订方式——经典、叠加或重新开始——可为商店和每个商品设定（[[addons/shop#renewal-behaviour]]）；面板新账户的名称模板，并保存、显示和搜索客户的 Telegram 用户名（[[addons/shop#account-names]]）；客户按钮：仅在有流量产品时显示增加流量，可对客户关闭新配置和新链接，使用后保留试用按钮（[[addons/shop-support#customer-buttons]]）；信任客户的卡付款凭证（[[addons/shop-payments#approved-by-themselves]]）；按原价进行卡付款（[[addons/shop-payments#plain-amounts]]）；流量用完时自动续订（[[addons/shop#auto-renew-on-traffic]]） |
| NX Shop v0.3.1 | 2026 年 12 月 15 日 | 一个开关，让客户不用 Telegram 小程序、留在聊天中（[[addons/shop-portal#one-app-two-places]]）；你自己店铺的新账户交给面板的运营者或分销商（[[addons/shop-storefronts#making-a-storefront]]）；在 Shop 之前于面板上创建的账户：从面板联系信息导入（[[addons/shop-import#from-this-panel]]）、在客户页面手动关联，或由客户凭订阅链接自行添加（[[addons/shop#accounts-from-before-shop]]）；店铺的自有域名可放在受信任的代理之后，例如面板的地址（[[addons/shop-storefronts#own-domain-behind-the-panel]]）；修正接管面板账户时的手机号匹配：波斯文和阿拉伯文数字、国家代码之后的长途前缀 0 或 8，以及带多个代码的手机号验证（[[addons/shop-import#from-this-panel]]）；价格字段接受波斯文数字和负号；字段的长说明移到 ⓘ 后面；Go 1.27.5 |
| NX Shop v0.3.0 | 2026 年 12 月 14 日 | 店铺：代理以自己的 Telegram 机器人、名称、颜色、标志和价格销售你的商品，拥有自己的后台和网页应用（`/s/<slug>/app/` 或自有域名）；其客户要么付款到代理自己的银行卡和网关、从其预付钱包扣除批发价，要么付款到你的、利润进入其钱包（[[addons/shop-storefronts]]）。一个机器人只服务一个店铺：其他店铺已在用的令牌会被拒绝。在 Shop 注册到其他面板时创建的商品不再出售（[[addons/shop#a-product]]）。机器人、网页应用和群组中的客服工单；新配置与最后在线；群组的每日报告及销售和错误消息；手机号验证；防刷屏（[[addons/shop-support]]）。银行卡每日上限、凭证自动通过、付到您自己地址的波场 USDT、网关的 epay 协议（[[addons/shop-payments]]）。代理申请、结束日期和每月最低额（[[addons/shop-agents]]）。从 MirzaBot 导入（[[addons/shop-import]]）。后台的语言与主题菜单与面板一致：浅色、深色或高对比度，五种主色，紧凑布局，保存在浏览器中（[[addons/shop#the-admin]]） |
| NX Shop v0.2.1 | 2026 年 12 月 3 日 | 即使 Shop 的公开地址已以管理后台路径结尾，管理后台也能在 Telegram 内打开（[[addons/shop-telegram#admin]]）；在机器人聊天中发送 `/receipts` 会列出待审收据；已绑定的管理员在机器人菜单中有 **🛠 管理**；只审核收据的 Telegram 账户会收到如何绑定的说明；绑定消息会介绍 `/admin` 和 `/find` |
| NX Shop v0.2.0 | 2026 年 12 月 3 日 | 商品分类（[[addons/shop#categories]]）；套餐也可作为续费出售并带上其限制（[[addons/shop#renewing-from-a-plan]]）；取消、恢复和删除服务，可全额、按比例或指定金额退款，部分退款，商品归档，删除客户（[[addons/shop#cancel-and-delete]]）；Telegram 中的管理员：绑定到管理员账户、迷你应用形式的管理后台、`/admin` 和 `/find`（[[addons/shop-telegram]]）。之前连接的 Telegram 账户在重新连接前只能审核凭证 |
| NX Shop v0.1.4 | 2026 年 11 月 25 日 | 软件包更新；浏览器标签页使用自己的图标 |
| NX Shop v0.1.3 | 2026 年 11 月 12 日 | 软件包更新和安全修复 |
| NX Shop v0.1.2 | 2026 年 11 月 7 日 | 拒绝来自其他 origin 的写入请求；安装时询问受信任的代理和监听地址（[[addons/shop#install]]） |
| NX Shop v0.1.1 | 2026 年 10 月 30 日 | 从面板的 **扩展** 页面安装，或使用 `ghcr.io/nx-panel/shop:0.1.1`（[[addons/shop]]） |
| NX Shop v0.1.0 | 2026 年 10 月 30 日 | 改用 NX 名称：在 **扩展** 页面（显示 *需要迁移* 的地方）于其主机上更新 |
| NX Shop v0.0.3 | 2026 年 10 月 24 日 | 软件包更新和安全修复 |
| NX Shop v0.0.2 | 2026 年 10 月 9 日 | |
| NX Shop v0.0.1 | 2026 年 10 月 4 日 | 首个版本 |
| Notifier v0.4.7 | 2026 年 12 月 28 日 | 需要面板 v0.4.2：请先更新面板，并在其**扩展**页面批准更新。在面板的自动删除移除过期账户之前发送通知，日期为 `{delete_date}`；等待发送的通知，如果账户在此期间已续费，则被丢弃（[[addons/notifier#notices]]） |
| Notifier v0.4.6 | 2026 年 12 月 16 日 | 仪表盘不再显示面板版本（注册时记录，此后从未更新） |
| Notifier v0.4.5 | 2026 年 12 月 15 日 | 软件包更新；自带波斯文字体；关闭 multipath TCP；Go 1.27.5 |
| Notifier v0.4.4 | 2026 年 11 月 25 日 | 软件包更新；发送被取消时，基于 TLS 的 SMTP 连接建立会随之停止；浏览器标签页使用自己的图标 |
| Notifier v0.4.3 | 2026 年 11 月 12 日 | 软件包更新和安全修复 |
| Notifier v0.4.2 | 2026 年 11 月 7 日 | 拒绝来自其他 origin 的写入请求；安装时询问受信任的代理和监听地址（[[addons/notifier#install]]） |
| Notifier v0.4.1 | 2026 年 10 月 30 日 | `ghcr.io/nx-panel/notif:0.4.1`（[[addons/notifier]]） |
| Notifier v0.4.0 | 2026 年 10 月 30 日 | 改用 NX 名称：在 **扩展** 页面（显示 *需要迁移* 的地方）于其主机上更新 |
| Notifier v0.3.1 | 2026 年 10 月 24 日 | 软件包更新和安全修复 |
| Notifier v0.3.0 | 2026 年 10 月 9 日 | |
| Notifier v0.2.0 | 2026 年 10 月 4 日 | |
| Notifier v0.1.0 | 2026 年 10 月 4 日 | 首个版本 |
| nx-migrate v0.1.6 | 2026 年 12 月 25 日 | 3x-ui、x-ui 或 PasarGuard 的 MASQUE 服务器会变成 NX 端点并保留其用户；此前它被列为 NX 没有的内容（[[start/migrate]]）。用 `method`（`network` 的另一个名称）指定的传输现在按原样迁移，而不是变成普通 TCP；`rawSettings` 中的 HTTP 头被丢弃时会给出提示 |
| nx-migrate v0.1.5 | 2026 年 12 月 15 日 | 软件包更新和小修复（[[start/migrate]]） |
| nx-migrate v0.1.4 | 2026 年 12 月 11 日 | 用户按其在旧面板中的 id 顺序创建（Marzban：按其 API 列出的顺序），并保留在旧面板中的创建日期（除 Hiddify 以及不记录该日期的较旧版本 3x-ui 和 x-ui 外的所有面板）；Marzban 或 PasarGuard 中不带时区的日期不再导致用户列表读取中断；向导自带波斯语字体；Go 1.27.5 及安全修复（[[start/migrate]]） |
| nx-migrate v0.1.3 | 2026 年 11 月 25 日 | 软件包更新和 linter 发现的小修复（[[start/migrate]]） |
| nx-migrate v0.1.2 | 2026 年 11 月 22 日 | 适配面板 0.1.1 及以后。旧面板的订阅地址（3x-ui 在 2096 端口上的随机路径、s-ui 和 x-ui 的路径、Marzban 的前缀）可以在 NX 的地址中变成重定向，客户现有的链接继续可用；因为会更改 NX 自己的地址，不勾选就不会启用。NX 已有的账号或管理员会报告为已存在而不是失败；Go 1.27.4 和 SQLite 驱动更新（[[start/migrate]]） |
| nx-migrate v0.1.1 | 2026 年 11 月 5 日 | 适配面板 0.1.1。用户保留原有的入站（Hiddify、Marzneshin 和 Remnawave 以外的所有面板）；迁移 PasarGuard 的 WireGuard；迁移 Hysteria2 混淆、3x-ui 的每周续期和 Hiddify 的重置周期；只有在面板还没有用户时，迁移期间才默认关闭节点（[[start/migrate]]） |
| nx-migrate v0.1.0 | 2026 年 10 月 30 日 | 改用 NX 名称；软件包更新和安全修复（[[start/migrate]]） |
| nx-migrate v0.0.2 | 2026 年 10 月 9 日 | Windows、Linux 和 macOS 版本 |
| nx-migrate v0.0.1 | 2026 年 9 月 23 日 | 首个版本 |
