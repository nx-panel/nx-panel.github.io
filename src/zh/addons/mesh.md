---
title: "NX Mesh"
description: "用 NX Mesh 插件把节点接入您自己的 tailnet：内置 Headscale，节点之间直连、无中继，一个节点可以经另一个节点把流量送出去。"
order: 11
tags: [addons, node, routing]
---

# NX Mesh

NX Mesh 是官方开源[[~addon|插件]]，为您的[[~node|节点]]运行 Headscale（Tailscale 的控制服务器）。面板的 `tailscale` 端点把所有节点接入您自己的 tailnet，节点之间**直连、无中继**。之后一个节点可以通过 tailnet 地址访问另一个节点：一个节点上的 outbound 经 tailnet 连到另一个节点上的 inbound。

本页介绍 NX Mesh 需要什么、如何安装、它在面板中做什么，以及如何让一个节点的流量经另一个节点出去。

::: info 免费且开源
NX Mesh 在任何许可证下都免费，源代码公开。两个节点之间基于 UDP 的 WireGuard 能否通过，取决于它们之间的网络；NX Mesh 不做判断。
:::

## 需要什么

- 面板 0.3.0 或更高版本；更旧的面板不会安装 NX Mesh。节点 0.3.0 或更高版本会向面板的 **Tailnet** 抽屉报告其 tailnet。旧版本节点也能加入，只是面板不显示它的信息。
- 一个节点可达的 TCP 端口（默认 `8098`），以及开启 STUN 时的一个 UDP 端口（默认 `3478`）。
- 节点信任的证书：**https: panel**（面板证书库中的证书）、**acme** 或 **acme-http**。节点上的 Tailscale 会拒绝自签名证书。

## 安装

在面板中：**插件 → 浏览 → NX Mesh → 安装**。所有安装方式见 [[directory]]。

| 问题 | 设置内容 |
| --- | --- |
| 控制服务器地址 | 节点访问 NX Mesh 的地址：协议、主机和端口，不含路径，例如 `https://mesh.example.com:8098`。它会成为端点的 control URL。 |
| HTTPS 证书 | `panel`、`acme`、`acme-http` 或 `off`（在您自己的代理后使用明文 HTTP）。 |
| 端口 | 默认 `8098`。 |
| STUN 端口（UDP） | 默认 `3478`；`0` 关闭 STUN。节点按控制服务器地址的主机名访问 STUN，因此该名称必须指向本服务器本身；在 CDN 或其他服务器的代理之后，请关闭 STUN。 |
| 管理路径 | NX Mesh 的管理后台在此路径下；根路径只应答 Tailscale 客户端请求的路径。 |
| 第一个管理员 | 名称和 10 个字符到 72 字节的密码。密码在首次启动时读取，在保留了旧数据的重新安装时会再读取一次：同名管理员获得此密码（没有则创建），所有登录都会结束；之后不再使用，您可以从安装的 `.env` 中删除它。 |
| 受信任的反向代理 | 仅在您自己的代理后使用：NX Mesh 信任其 `X-Forwarded-For` 的地址。留空表示不信任任何地址。 |
| 监听地址 | 本服务器上用于绑定 TCP 端口的一个地址，例如代理后的 `127.0.0.1`；留空表示所有网卡。无论如何 STUN 都在所有网卡上应答：代理不转发 UDP。 |

NX Mesh 向面板申请三项权限：读写端点池（只写它自己的 tailscale 端点）和读取节点（把已删除的节点移出 tailnet）。

## 无中继，以及 STUN

NX Mesh 不提供 DERP 中继。两个节点要么通过 UDP 上的 WireGuard 直连，要么根本不连。

位于 1:1 NAT 之后的节点（AWS、Google Cloud、Azure、Oracle Cloud 等）的网卡上没有公网地址，所以无法告诉其他节点去哪里找它。开启 STUN 后，NX Mesh 会告诉它：STUN 只回答"这是你的地址"，不转发任何流量。关闭 STUN 时，网卡上有公网地址的节点仍能连接，但两个都在 1:1 NAT 之后的节点永远找不到彼此。

<NxMesh scene="stun" />

节点日志会把 STUN 条目称为它的主中继，并说它没有中继节点。这是正常的：没有任何流量经过它。

## 它在面板中做什么

注册后，NX Mesh 会在池中创建一个名为 `nx-mesh` 的 tailscale 端点，带有它的 control URL 和节点群密钥。

<NxMesh scene="join" />

- **把它加入**其节点应加入 tailnet 的**模板**。每个节点以自己的名称加入，因为端点不设置 hostname。
- NX Mesh 保持端点的 **control URL 和密钥** 为最新，其他字段由您决定。如果您删除了端点，除非在 NX Mesh 中点击 **重新创建 endpoint**，否则不会再次创建。
- 在面板中删除的节点，离线十分钟后会从 tailnet 中移除。

## 节点群密钥

密钥可重复使用，带有 `tag:nx-node` 标签，永不自行过期或更换。在 NX Mesh 中 **生成新密钥** 会替换它，端点也随之更新。之后每个节点会作为新设备、以新的 tailnet 地址重新登录，所以写到旧地址的 outbound 都会失效。当节点已有更新的设备、且旧设备离线满十分钟时，旧设备会被移除；在 **设备** 页面可以立即删除。

## 策略

**策略** 页面就是 Headscale 的策略。默认允许每个节点在所有端口访问其他每个节点，tailnet 上不放其他任何东西。Headscale 拒绝的策略不会被保存。

## 经另一个节点出去

<NxMesh scene="through" />

1. 在 **节点** 页面，打开第二个节点行菜单 → **Tailnet**，复制它的 tailnet 地址（`100.64.…`）。
2. 确认第二个节点运行着第一个节点可用的 [[~inbound]]，例如其模板中的 VLESS 或 Shadowsocks inbound。
3. 在第一个节点的模板中添加一个指向该地址和 inbound 的 [[~outbound]]，并把它的 **Detour** 设为端点标签 `nx-mesh`。
4. 把应经第二个节点出去的流量路由到该 outbound。

**Tailnet** 抽屉会显示每个对端的连接是**直连**、经中继，还是尚未建立，并在节点没有报告任何公网地址时给出警告。

## 管理页面

| 页面 | 显示内容 |
| --- | --- |
| 概览 | 控制服务器、STUN、与面板的连接和端点、**立即与面板同步**、节点群密钥以及 **生成新密钥**。当面板拒绝 NX Mesh 的令牌时，NX Mesh 要么在面板中被暂停（在面板中恢复即可），要么在无法通知的情况下被删除：此时 **忘记此面板** 会丢弃注册并重新显示认领码。 |
| 设备 | tailnet 上的每个节点：tailnet 地址和报告的地址、是否在线、最后在线时间，以及 **移除**。 |
| 策略 | Headscale 的策略，保存前会检查。 |
| 账户 | 您的密码。在服务器上运行 `mesh admin reset-password` 可以找回访问：它会询问新密码，并重置唯一的管理员或 `-user` 指定的管理员。docker 中：`docker exec -it nx-mesh mesh admin reset-password`；脚本安装：`cd /opt/nx-addons/mesh && sudo -u nx-mesh bin/mesh admin reset-password -data data`。 |
