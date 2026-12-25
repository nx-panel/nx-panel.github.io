---
title: "IKEv2, SSTP and MASQUE"
description: "Serve IKEv2 to the VPN client built into Windows, macOS, iOS and Android, SSTP to Windows with no app, and MASQUE to sing-box and Xray-based apps."
order: 12.5
tags: [protocols, certificates]
---

# IKEv2, SSTP and MASQUE

Three more servers your users connect to, each an [[~endpoint]] made on
[[use/endpoints]], with a sign-in per account. They need panel and node
v0.4.0; a node on an older version is not sent them.

| Endpoint | Users connect with | Runs over | Files the panel makes |
| --- | --- | --- | --- |
| `ikev2-server` | The VPN client built into Windows, macOS and iOS; strongSwan on Android; sing-box apps 1.15 and later | UDP 500 and 4500, optionally TCP | `.mobileconfig`, `.sswan`, `.ps1` |
| `sstp-server` | Windows with no app; sing-box apps 1.15 and later | TCP, TLS on 443 | `.ps1` |
| `masque-server` | sing-box apps 1.15 and later; over HTTP/3 also Xray-based apps such as v2rayNG 2.4 and later, and Throne | UDP (HTTP/3) or TCP (HTTP/1.1), with TLS | none: the subscription entry or the share link |

::: warning Easy to recognise
IKEv2 is IPsec, which a filter recognises at once and many networks block.
SSTP hides inside TLS on 443, but its handshake is well known. Offer them for
networks that only allow an office VPN and for devices that cannot take an
app, beside the protocols on [[protocols]] rather than instead of them.
:::

## Accounts {#accounts}

Each user signs in with their account name and password, the same pair as on
OpenVPN ([[protocols/openvpn]]). A user added, removed, switched off or given
a new password reaches the node without a restart of the server: everyone
else stays connected, and a user whose access ended is disconnected at once.
An endpoint with nobody on it is not started.

## Certificate {#certificate}

All three serve a certificate, chosen as on an OpenVPN server: under
**TLS certificate**, the node's certificate, a stored one from
[[use/certificates]], or the endpoint's own. With none, the node's default
certificate is used.

The clients built into the systems check that the certificate names the
address they dial. The panel makes files for every link address of the node
([[nodes#link-addresses]]), so the certificate must name each of them. A
domain certificate from ACME is the simplest choice and needs nothing on the
device. With a self-signed certificate, the files the panel makes install it
on the device as a trusted certificate:

- On iOS, after installing the profile, the user turns on full trust for it
  under Settings → General → About → Certificate Trust Settings.
- On Windows the script adds it to the computer's trusted roots, which is why
  it runs as administrator.

## IKEv2 {#ikev2}

**Endpoints → Add**, type `ikev2-server`.

| Field | |
| --- | --- |
| **Client IP pool (CIDR)** | The pool user addresses come from, for example `10.21.0.1/16` |
| **Pushed DNS servers** | The resolvers clients are told to use |
| **Server identity** (advanced) | The name the server presents, which must be in its certificate. Empty: the address the client dials, which the certificate must then name |
| **IKE port**, **NAT traversal port** (advanced) | 500 and 4500. Leave them: the built-in clients dial those and cannot be told others |
| **IKE over TCP** (advanced) | Also accepts IKE over TCP, for networks that drop UDP. sing-box apps and strongSwan use it; the built-in clients do not |
| **Advertised routes**, **MTU**, **UDP timeout**, **Dead peer detection interval** (advanced) | Tuning; empty is the node's default |

Users sign in with EAP-MSCHAPv2. With ports other than 500 and 4500 the
panel makes no files, and only sing-box apps reach the server.

For every user the panel makes three files per endpoint and node link address
([[use/endpoints#app-config-files]]):

- **Apple** (`.mobileconfig`): open it on the iPhone, iPad or Mac and install
  it: on iOS under Settings → General → VPN & Device Management, on macOS
  under System Settings → Privacy & Security → Profiles. It carries the
  sign-in, so the connection is ready to use.
- **Android** (`.sswan`): import it in the strongSwan VPN Client from Google
  Play. strongSwan 2.5.3 and later read the password from the file; an older
  version asks for it once.
- **Windows** (`.ps1`): run it in PowerShell as administrator:
  `powershell -ExecutionPolicy Bypass -File '.\name.ps1'`. It adds the
  connection, sets ciphers the server accepts (Windows offers outdated ones
  by default) and connects once; Windows keeps the sign-in.

## SSTP {#sstp}

**Endpoints → Add**, type `sstp-server`. The fields are **Listen port**
(443), **Client IP pool (CIDR)** and **Pushed DNS servers**, with
**Sign-in methods**, **MPPE encryption inside TLS**, **Search domains**,
**Advertised routes** and **MTU** under the advanced ones.

Windows has an SSTP client of its own. The panel makes a `.ps1` for every
user per endpoint and node link address; run it in PowerShell as administrator, as for
IKEv2. It adds the connection with MS-CHAPv2 and connects once. To set it up
by hand instead:

1. Settings → Network & internet → VPN → **Add VPN**.
2. VPN provider **Windows (built-in)**; server name or address: the node's
   address, followed by `:port` when the port is not 443.
3. VPN type **Secure Socket Tunneling Protocol (SSTP)**; type of sign-in
   info **User name and password**: the user's account name and password.

macOS, iOS and Android have no SSTP client of their own. sing-box apps 1.15
and later get an entry.

## Connecting out {#connecting-out}

A node can also connect to an IKEv2/IPsec gateway or an SSTP server and send
traffic through it: **Endpoints → Add**, type `ikev2-client` or
`sstp-client`, then name its tag in routing as you would an outbound. The
other side can be another node's `ikev2-server` or `sstp-server`, or a
gateway outside your fleet.

- `ikev2-client`: **Server**, **Server identity** (the name in its
  certificate; empty is the server address), **Server CA certificate**
  (empty: the certificate must chain to a public root), and **Username** and
  **Password** for EAP. Under the advanced fields: a **Pre-shared key**, or a
  **Client certificate** and **Client key**, instead of the password;
  **Transport** (UDP, or TCP for networks that drop UDP) and the ports.
- `sstp-client`: **Server**, **Server port** (443), **Username**,
  **Password**, **TLS server name** and **Server CA certificate**.

Both need node v0.4.0 or later. An older node is sent a block in their place,
so rules that name the tag stay valid and nothing leaves another way.

## MASQUE {#masque}

A `masque-server` carries the tunnel inside HTTP/3, or HTTP/1.1 over TCP, so on
the network it looks like a visit to a website over TLS. The fields are
**Listen port** and **Client IP pool (CIDR)**, with **HTTP versions** (1 and 2
run over TCP, 3 over QUIC; empty is all three), **URI template path**,
**Advertised routes**, **MTU** and **UDP timeout** under the advanced ones.
No client connects over HTTP/2, so the panel refuses a server with version 2
alone: add 1 or 3.

sing-box apps 1.15 and later read it over either version. Xray-based apps need
Xray 26.9.30 or later and a server that serves HTTP/3: they get it in the
Xray JSON profile and as a `masque://` link. No standard defines that link; the
panel writes the form v2rayNG (2.4 and later) and Throne read. An app that does
not know it skips the line or shows an error for it, so try yours first. A
server on version 1 alone, an account with a colon in its name and a path with
a variable other than `{target}` and `{ipproto}` have no entry for these apps.

## Apps {#apps}

Among sing-box apps, the subscription entries of all three go only to those
that name version 1.15 or later ([[use/subscriptions#app-versions]]); an older
app's profile leaves them out and keeps the rest. Xray-based apps and share
links carry [MASQUE](#masque) and not IKEv2 or SSTP. Clash apps get no entry for
any of them.

## Related {#related}

- [[use/endpoints]]: making an endpoint and the app config files.
- [[protocols/openvpn]]: the other servers with a sign-in per account.
- [[use/certificates]]: the certificates these servers present.
