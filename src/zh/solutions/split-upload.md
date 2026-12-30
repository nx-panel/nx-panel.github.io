---
title: "上传经中继，下载直连"
description: "让用户的上传经过附近的服务器，下载直接来自出口节点：可行的方案、链接写法，以及服务器更换时该怎么做。"
order: 2
tags: [routing, tunnels, protocols]
---

# 上传经中继，下载直连

[[protocols/xhttp|XHTTP]] 连接有上传和下载两半，应用可以把它们发往不同的地址。本方案让上传经过用户附近的**中继**，下载直接来自**出口节点**。这样中继只承载流量中较小的一半。

<NxSplit scene="path" />

## 需要什么 {#what-it-needs}

- 出口节点上有一个使用 `xhttp` 传输的 VLESS [[~inbound|入站]]，配 TLS 或 [[~reality|REALITY]]。
- 一台**不拆开**上传、原样转发的中继。
- 用户能直接访问出口节点的地址。如果访问不了，整个连接都会失败，而不只是下载。
- 一个 XHTTP 设置支持 `downloadSettings` 的 Xray 客户端。

::: tip 面板可以替你完成
从下一版本起，[[use/upload-paths]] 会设置中继并把条目加入订阅。下面的步骤是手动搭建同样的效果，适用于 v0.4.2 及更早版本。手动改过的链接不会随订阅刷新而更新，请保留普通条目作为第二条通路。
:::

## 选择中继 {#choosing-the-relay}

| 中继 | 可行 | 上面运行什么 |
| --- | --- | --- |
| 任何做端口转发的服务器 | 是 | 一条防火墙规则；不需要 NX |
| 有[[~tunnel\|隧道]]通往出口节点的节点 | 是 | 一个 `direct` 入站，经隧道送出 |
| 没有隧道的节点 | 是 | 一个 `direct` 入站，直接送出 |
| 用户连接到其**自己的** VLESS 入站的节点 | **否** | 会话在中继上打开，出口节点不认识它 |

最后一行是隧道的常规用法，对普通链接仍然适用，但无法把两半分开。两种用法可以在同一台中继上用不同端口并存。

## 搭建 {#building-it}

示例中，中继是 `198.51.100.10`，出口节点是 `203.0.113.20`。

### 1. 出口节点上的入站 {#_1-the-inbound-on-the-exit-node}

按 [[protocols/xhttp]] 创建入站，并放到出口节点的[[~template|模板]]上。除 `stream-one` 外，任何 **Mode** 都可以，因为该模式把两半放在同一个请求里。先确认普通链接能连上。

### 2. 中继 {#_2-the-relay}

**使用端口转发**，在中继上执行：

```bash
sysctl -w net.ipv4.ip_forward=1
iptables -t nat -A PREROUTING -p tcp --dport 8443 -j DNAT --to-destination 203.0.113.20:443
iptables -t nat -A POSTROUTING -p tcp -d 203.0.113.20 --dport 443 -j MASQUERADE
iptables -A FORWARD -p tcp -d 203.0.113.20 --dport 443 -j ACCEPT
iptables -A FORWARD -p tcp -s 203.0.113.20 --sport 443 -j ACCEPT
```

重启后这些规则会消失。请按你的发行版的方式保存。

**使用节点：**

1. 给中继一个[[use/templates#a-template-of-its-own|自己的模板]]。如果放在共用模板上，该模板的每个节点都会开放这个端口。
2. 添加一个 `direct` 类型的入站，使用空闲端口，这里是 `8443`。把 **Override address** 设为 `203.0.113.20`，**Override port** 设为 `443`。
3. 把它放到中继的模板上。
4. 如果中继只有一条隧道，它的流量本来就从该隧道送出。如果有多条隧道，或你有自己的路由规则，请添加一条规则，把这个入站送往隧道的标签。见 [[use/tunnels#where-the-relays-traffic-goes]]。

::: tip 隧道已连接但上传到不了
经过隧道时，出口节点会连接自己的公网地址。在某些服务商的 NAT 之后，服务器做不到这一点。此时把 **Override address** 设为 `127.0.0.1`，前提是该节点是隧道唯一的出口。
:::

在中继的防火墙中开放该端口。

### 3. 链接 {#_3-the-link}

取用户的普通链接，修改三处：

1. **地址和端口**：改为中继的 `198.51.100.10` 和 `8443`。
2. **Mode**：`packet-up` 或 `stream-up`。
3. **Extra**：添加指向出口节点的 `downloadSettings`。填在应用的 XHTTP extra 字段里，或经 URL 编码后放在链接的 `extra` 参数中。

使用 REALITY 时：

```json
{
  "downloadSettings": {
    "address": "203.0.113.20",
    "port": 443,
    "network": "xhttp",
    "security": "reality",
    "realitySettings": {
      "serverName": "www.example.com",
      "publicKey": "the link's pbk",
      "shortId": "the link's sid",
      "fingerprint": "chrome"
    },
    "xhttpSettings": { "path": "/x" }
  }
}
```

使用 TLS 时，写 `"security": "tls"`，并用下面这段代替 `realitySettings`：

```json
"tlsSettings": {
  "serverName": "exit.example.com",
  "alpn": ["h2"]
}
```

所有值都从该用户自己的链接中复制。如果链接里已有 `extra`，请保留其内容，并把其中的填充和会话字段也写进内层的 `xhttpSettings`。

### 4. 检查 {#_4-check-it}

连接后进行一次大文件下载。如果中继是节点，它在 [[use/nodes]] 上的流量增长应远小于出口节点。如果应用能连接但什么都打不开，说明有一半没有到达：先检查中继的端口，再检查出口节点的端口。

## 流量如何计算 {#how-traffic-is-counted}

- **用户**的两半流量只在出口节点计一次，并使用出口节点的**流量倍率**。中继的倍率不生效。
- **用户的地址**取自直接到达的下载请求，因此[[how/accounting|地址限制]]看到的是真实地址，而不是中继的地址。
- **中继**始终不认识用户。如果它是节点，只显示自己转发的量。
- **出口节点自身的总流量**会把经隧道到达的上传计两次：一次在隧道上，一次在入站上。只有给该节点设置了流量限额时才需要注意。

## 服务器更换时 {#when-a-server-changes}

链接里包含两个地址。任何一个改变，都意味着每个用户都需要新链接，除非链接里用的是域名。

::: tip 在链接中使用域名
在链接里用 `relay.example.com` 和 `exit.example.com` 代替地址。服务器搬迁时修改其 DNS 记录，链接保持不变。转发仍需手动修改。
:::

| 变化 | 该怎么做 |
| --- | --- |
| **出口节点的地址** | 使用[[use/nodes#moving-a-node-to-another-server\|迁移到其他服务器]]，并在新服务器上安装节点。更正它的**链接地址**，迁移不会改动这些地址。修改端口转发的目标，或 `direct` 入站的 **Override address**。然后修改 DNS 记录或链接 |
| **出口节点换成另一个节点** | 把新节点放到同一个模板上，用户和密钥就保持不变。其余同上。服务器名称，以及使用 TLS 时的证书设置，请从新节点的普通链接中获取，因为各节点可能不同 |
| **中继的地址** | 修改 DNS 记录或链接。如果中继是隧道中的节点，也要在面板中更正它的地址 |
| **中继换成另一台服务器** | 在新服务器上完成第 2 步，然后修改 DNS 记录或链接 |
| **入站的端口** | 修改转发的目标端口或 **Override port**，以及 `downloadSettings` 里的端口 |
| **入站的路径、填充、会话字段或密钥** | 每个链接的两半都需要新的值 |
| **隧道被删除** | `direct` 入站的流量此后遵循中继模板的其余设置，可能会直接送出。选择另一条隧道，或移除该入站 |
| **中继暂时宕机** | 无需修改。用户改用订阅中的普通条目 |

### 不中断地更换 {#without-an-outage}

<NxSplit scene="change" />

1. 在旧服务器旁启动新服务器。更换出口节点时，在中继上另开一个通向它的端口。
2. 自己先测试新链接。
3. 向用户发放新链接，或修改 DNS 记录。
4. 观察旧服务器的流量。流量停止后，先移除旧转发，再移除旧服务器。

## 相关内容 {#related}

- [[protocols/xhttp]]：该传输、它的模式和高级字段
- [[use/upload-paths]]：在面板中完成同样的设置
- [[use/tunnels]]：连接中继与出口节点
- [[use/nodes]]：地址、迁移节点及其流量
