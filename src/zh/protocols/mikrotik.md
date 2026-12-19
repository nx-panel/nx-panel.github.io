---
title: "MikroTik 路由器"
description: "用面板发给每个用户的文件中的值，把 MikroTik 路由器（RouterOS 7）通过 WireGuard、OpenVPN、SSTP 或 IKEv2 连接到节点。"
order: 12.7
tags: [protocols, certificates]
---

# MikroTik 路由器

MikroTik 路由器可以作为节点的一个用户连接到[[~node|节点]]，让办公室或家庭的流量经由它出去。RouterOS 7 为节点的四种服务器端点提供客户端。每一种都从面板已经发给用户的文件中取值：在[[~subscription-page|订阅页面]]上，或从用户所在行（**二维码 / 链接 → 客户端应用**，见 [[use/endpoints#app-config-files]]）。OpenConnect 和 MASQUE 没有 RouterOS 客户端。

| 端点 | 取值来源 | 需要什么 |
| --- | --- | --- |
| WireGuard | `.conf` 文件 | RouterOS 7 |
| OpenVPN | `.ovpn` 文件，导入 | RouterOS 7 |
| SSTP | Windows `.ps1` 脚本 | 节点上的 RSA 证书（[SSTP](#sstp)） |
| IKEv2 | `.sswan` 文件或 Windows `.ps1` 脚本 | RouterOS 7 |

以下步骤已在 RouterOS 7.25.3 上验证。在路由器的终端中输入命令（Winbox 或 WebFig → **New Terminal**，或 SSH），并把每个 `<…>` 替换为文件中的值。每个用户就是一个账户：路由器和其他设备一样，占用该账户的地址限制和流量。

## 服务器证书 {#certificate}

OpenVPN、SSTP 和 IKEv2 会校验节点的证书，路由器必须信任签发者。RouterOS 的 VPN 客户端不使用其内置根证书，因此无论是面板的自签名证书（默认）还是公共 CA 签发的证书，都要先导入一次签发者。

Windows `.ps1` 脚本以 base64 形式包含面板的自签名证书：复制 `FromBase64String('` 和 `')` 之间的文本。`.sswan` 中的 `cert` 是同一段文本。然后：

```
/file add name=nx-ca.crt contents=[:convert from=base64 "<base64 text>"]
/certificate import file-name=nx-ca.crt name=nx-ca passphrase=""
```

`/file add` 需要 RouterOS 7.9 或更高版本。导入后文件会被删除。OpenVPN 不需要这一步：导入 `.ovpn` 时会一并导入其证书。

## WireGuard {#wireguard}

从 `.conf` 文件：

```
/interface wireguard add name=nx-wg private-key="<PrivateKey>"
/interface wireguard peers add interface=nx-wg public-key="<PublicKey>" endpoint-address=<Endpoint host> endpoint-port=<Endpoint port> allowed-address=0.0.0.0/0,::/0 persistent-keepalive=25s
/ip address add address=<Address> interface=nx-wg
```

与 `wg-quick` 不同，RouterOS 中的 `allowed-address` 不会添加路由：在把流量路由到隧道之前，什么都不会经过它（[让流量经过隧道](#routing)）。文件中的 `DNS` 一行不会被使用。

## OpenVPN {#openvpn}

1. 在 `.ovpn` 中，把从 `<auth-user-pass>` 到 `</auth-user-pass>` 的整块替换为单独一行 `auth-user-pass`。RouterOS 不接受这个块。记下块中原有的用户名和密码。
2. 把文件上传到路由器（Winbox 或 WebFig → **Files**）。
3. 带上登录信息导入，然后找到它创建的客户端：

   ```
   /interface ovpn-client import-ovpn-configuration file-name=<file>.ovpn ovpn-user=<username> ovpn-password=<password>
   /interface ovpn-client print
   ```

4. 导入后的客户端处于关闭状态，且不校验服务器证书。用 `print` 显示的名称同时开启两者：

   ```
   /interface ovpn-client set <name> name=nx-ovpn verify-server-certificate=yes disabled=no
   ```

导入时会对它不认识的 `remote-cert-eku` 和 `setenv` 给出警告；客户端没有它们也能连接。控制通道保护（`tls-auth`、`tls-crypt`）同样只能通过这种导入进入 RouterOS，且 `tls-crypt` 需要 RouterOS 7.17 或更高版本。

## SSTP {#sstp}

RouterOS 的 SSTP 客户端只能与 RSA 证书建立 TLS。面板生成的证书，无论是自签名的还是 Let's Encrypt 签发的，都使用 ECDSA 密钥，遇到这样的证书时客户端会停在 TLS 握手阶段（路由器日志中出现 `ssl: fatal alert handshake`）。若要让 MikroTik 通过 SSTP 连接，请给节点或端点一个你自己的 RSA 证书（[[use/certificates]] 中的**自定义（粘贴 PEM）**），并按[服务器证书](#certificate)导入其签发者。

服务器和登录信息都在 `.ps1` 中：服务器是 `$Server`（端口不是 443 时带 `:port`），用户名和密码是 `rasdial` 一行中的两个值。

```
/interface sstp-client add name=nx-sstp connect-to=<server> port=<port> user=<username> password=<password> verify-server-certificate=yes pfs=yes add-default-route=no disabled=no
```

必须设置 `pfs=yes`：否则客户端只提供节点不接受的密钥交换方式。

## IKEv2 {#ikev2}

服务器是 `.sswan` 中的 `addr`（或 `.ps1` 中的 `$Server`），用户名是其 `eap_id`，密码是其 `shared_secret`（或 `.ps1` 中 `rasdial` 一行的两个值）。先导入证书（[服务器证书](#certificate)）。

```
/ip ipsec profile add name=nx hash-algorithm=sha256 enc-algorithm=aes-256 dh-group=ecp256,modp2048
/ip ipsec proposal add name=nx enc-algorithms=aes-256-gcm auth-algorithms="" pfs-group=none
/ip ipsec mode-config add name=nx responder=no connection-mark=nx-ike
/ip ipsec policy group add name=nx
/ip ipsec policy add group=nx template=yes src-address=0.0.0.0/0 dst-address=0.0.0.0/0 proposal=nx
/ip ipsec peer add name=nx address=<server>/32 exchange-mode=ike2 profile=nx
/ip ipsec identity add peer=nx auth-method=eap eap-methods=eap-mschapv2 username=<username> password=<password> generate-policy=port-strict mode-config=nx policy-template-group=nx
```

`/ip ipsec active-peers print` 会显示节点为 `established`。RouterOS 上的 IKEv2 不创建接口：连接被标记为 `nx-ike` 的流量会经过它，路由器会自动把节点分配的地址用在这些流量上。标记应走这条路的流量，例如某个本地网络，并排除发往路由器自身网络的流量：

```
/ip firewall mangle add chain=prerouting src-address=<local network> dst-address=!<local network> action=mark-connection new-connection-mark=nx-ike
```

路由器自身的流量改在 `chain=output` 中标记。策略模板必须保持 `0.0.0.0/0`：节点提供的是整个地址空间，RouterOS 会拒绝比它更窄的模板（日志中出现 `TS_UNACCEPTABLE`）。

## 让流量经过隧道 {#routing}

WireGuard、OpenVPN 和 SSTP 会创建一个接口（`nx-wg`、`nx-ovpn`、`nx-sstp`），有路由指向它时流量才会经过它。单个目标：

```
/ip route add dst-address=<address>/32 gateway=nx-wg
```

整个本地网络，使用单独的路由表：

```
/routing table add name=via-nx fib
/ip route add dst-address=0.0.0.0/0 gateway=nx-wg routing-table=via-nx
/routing rule add src-address=<local network> action=lookup-only-in-table table=via-nx
/ip firewall nat add chain=srcnat out-interface=nx-wg action=masquerade
```

必须做 masquerade：节点只通过账户唯一的隧道地址识别账户，WireGuard 节点会丢弃从其他地址发出的任何流量。不要改动路由器自己的默认路由，以便它仍能到达节点。

## 相关页面 {#related}

- [[use/endpoints]]：服务器端点，以及每个用户拿到的文件。
- [[protocols/wireguard]]、[[protocols/openvpn]]、[[protocols/ikev2-sstp]]：节点上的这些协议。
- [[use/certificates]]：节点的证书，以及自定义证书。
