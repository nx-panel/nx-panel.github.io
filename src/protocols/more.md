---
title: "More protocols"
description: "The rest of what the panel serves, from AnyTLS and Mieru to SOCKS and SSH: what each is for, which apps read it, and its limits."
order: 13
tags: [protocols]
---

# More protocols

Beyond the protocols with pages of their own, the inbound form offers a number
of others. Most fill a niche: one app family, one kind of network, or your own
tooling. This page gives each a short entry. All of them are created the same
way, on **Inbounds → Add** ([[use/inbounds]]), and all of them carry the
per-user accounting and limits unless the entry says otherwise.

::: tip Check the apps before you sell it
Several of these reach only one app family, and three reach none through the
subscription. The table on [[protocols/index]] shows which format carries
what.
:::

## AnyTLS {#anytls}

A TLS proxy protocol with adjustable padding, made to keep the sizes of its
traffic from following a fixed pattern.

- **TLS**: required, a certificate (the node's by default) or
  [[~reality|REALITY]].
- **Users** sign in with their **Password**.
- **Padding scheme** shapes the padding, one scheme line per line. The
  switch under it picks **Default** (empty: the default, which follows the
  library as it changes), or **Random**: a variant of the default made for
  this panel, since the shared default is itself recognisable and the server
  hands its scheme to every client. A scheme edited by hand reads as
  **Custom**.
- **Apps**: share links (`anytls://`), Clash apps and sing-box apps.
  Xray-based apps do not read it.
- Can sit behind an [[protocols/ingress|ingress]]. Cannot be fronted.

## ShadowTLS {#shadowtls}

Borrows the TLS handshake of a real website, the way REALITY does. It carries
no proxy protocol of its own: what it lets through is handed to a second
inbound on the same node, almost always Shadowsocks.

- Create the **Shadowsocks** inbound first, with **Listen** `127.0.0.1` and no
  port. It is reached only through ShadowTLS, so it is not an entry of its own
  in subscriptions.
- On the ShadowTLS inbound, **Listen options → Detour (inbound)** names that
  Shadowsocks inbound. It is required. Select both inbounds in the same
  templates: the panel refuses a template that selects one without the other.
- **Version** 3 (the default) signs users in with their account name and
  **Password**; version 2 uses one shared **Password**; version 1 checks no
  one.
- **Handshake server** and **Handshake port** name the real site. The same
  advice applies as for [[protocols/vless-reality|REALITY's target]]:
  reachable from the node and not blocked for your users. The connection to
  it takes the usual dial options (advanced), such as a **Handshake detour**
  through an outbound.
- **Strict mode** and **Wildcard SNI** (advanced, version 3) tighten or relax
  which handshakes are accepted.
- **Apps**: sing-box apps get the Shadowsocks entry dialled through
  ShadowTLS, and Clash apps get Shadowsocks with the `shadow-tls` plugin; UDP
  travels inside the TCP stream. There is no share link and no Xray entry.
  With a protocol other than Shadowsocks behind it, only sing-box apps get an
  entry.
- A version 3 inbound with no users is not served, and neither is one whose
  detour target is not on the node.

## Mieru {#mieru}

A protocol of its own, over TCP or UDP, with a range of ports.

- **Transport**: `TCP` or `UDP`.
- **Listen port ranges** (advanced): extra ports, in `2012-2022` form, that
  clients spread their connections over.
- **Users** sign in with their account name and **Password**.
- **Apps**: Clash apps only (mihomo). No share link, no sing-box or Xray
  entry.
- An inbound with no users is not served.

## Snell {#snell}

A lightweight encrypted protocol with a pre-shared key.

- **Version (5 or 6)**: each version has its own options, **Obfs mode** for 5
  and **Mode** for 6, and the form shows only the right one.
- **PSK**: the server key, generated for you. Each user's own key is their
  **Password**.
- **Apps**: sing-box apps only. Clash's Snell has no per-user key, so it is
  left out there, and there is no share link.
- An inbound with no users is not served: it would be a single-key server on
  the key every link carries.

## MTProxy {#mtproxy}

Telegram's own proxy protocol, for Telegram apps. It
carries Telegram traffic only.

- Each account gets its own secret, so users are counted and limited
  separately.
- **FakeTLS site** (`faketls_host`): the real HTTPS site the connection imitates. Telegram
  apps send its name, and every user's secret carries it. Pick a site
  reachable from the node and not blocked for your users; empty means
  `www.cloudflare.com`. Changing it changes every user's secret.
- **Probe fallback address** and **port** (advanced; `domain_fronting_host`
  and `domain_fronting_port`): where a connection that
  is not Telegram, such as a prober or a browser, is forwarded, so the port
  answers like the FakeTLS site. Empty means the FakeTLS site itself; set an
  address only when that site does not resolve from the node. This is not the
  panel's [[use/fronting|domain fronting]], which MTProxy cannot use.
- **Doppelganger URLs** (advanced; `doppelganger_urls`): `https://` pages the
  node fetches by itself for this protection. Empty, the default, the node fetches nothing. With pages listed,
  it fetches each one 10 times (**Doppelganger per raid**) every 6 hours
  (**Doppelganger interval**), unless you set other numbers. It follows a
  redirect only to the same host and port over HTTPS, and keeps nothing of the
  pages' content. To switch it off, empty the list.
- `auto_update` (JSON only, off by default): the node reads Telegram's list of
  server addresses from `core.telegram.org`, at start and then every hour. To
  switch it off, remove the key on the inbound's JSON tab.
- Both make requests of the node's own, on the same routes as the inbound's
  connections, so a routing rule applies to them too. On a node up to v0.4.1
  neither option did anything: after the update, a node on which you had set
  them sends this traffic for the first time.
- The other advanced fields tune connection handling. The JSON key behind
  every field is on [[reference/api#own-mtproxy]].
- A user whose secret the node cannot use is left out alone, with a warning
  that names the user. The other users are served.
- **Apps**: Telegram. Each user gets a `tg://proxy` link on their
  subscription page, with an **Open in Telegram** button, and in the user's
  **QR / Links** dialog and the export. Proxy apps cannot use it, so it is
  left out of the subscription itself.
- An inbound with no users is not served.

## SSH {#ssh}

An SSH server used as a proxy: apps open an SSH session to the node and
tunnel through it. It needs no certificate and runs on any TCP port.

- **Users** sign in with their account name and **Password**. This is a
  separate service from the host's own SSH; it never gives a shell.
- **Host key** (advanced): generated when you leave it empty.
- **Max auth tries** (advanced): failed sign-ins allowed per connection.
- **Apps**: Clash apps and sing-box apps.
- An inbound with no users is not served.

## TrustTunnel {#trusttunnel}

A TLS-based VPN protocol, over TCP or, with **Network** set to `udp`, over
UDP.

- **TLS**: required, the node's certificate by default.
- **Users** sign in with their account name and **Password**.
- **Apps**: no subscription format carries it; its clients are set up by
  hand.

## Sudoku {#sudoku}

A protocol with **one shared key** for everyone who connects, and no
per-user accounts.

- **Key**: generated for you.
- The advanced fields shape the encoding and the padding, and set a
  **Fallback (host:port)**.
- Because everyone shares the key, the panel cannot count, limit or switch off
  one user on it. Keep it for your own needs.
- **Apps**: no subscription format carries it.

## SOCKS, HTTP and mixed {#socks-http-and-mixed}

Plain proxies: `socks`, `http`, and `mixed` (SOCKS and HTTP on one port).

- **Users** sign in with their account name and **Password**.
- SOCKS and plain HTTP do not encrypt. An `http` inbound can take TLS (an
  HTTPS proxy) or REALITY; `socks` and `mixed` cannot. Use them on networks
  you trust, for tools that only speak a plain proxy, or to chain servers.
- **Apps**: `socks` and `mixed` reach every format (share links, Clash apps,
  sing-box apps, Xray-based apps); `http` reaches Clash apps, sing-box apps
  and Xray-based apps.
- **HTTP versions** (advanced, node v0.4.0): an `http` inbound can serve
  HTTP/2 and HTTP/3 beside HTTP/1.1, with HTTP/2 and QUIC tuning fields
  beside it; HTTP/3 needs TLS. Empty is HTTP/1.1 and 2. An inbound without
  HTTP/1.1 reaches only sing-box apps 1.15 and later.

::: warning Never served without users
A SOCKS, HTTP or mixed inbound with no users would be an open proxy for anyone
who finds the port. The panel leaves it out of what a node is sent until at
least one user is on it, and the node refuses it too.
:::

## Tailscale {#tailscale}

Tailscale is an [[~endpoint]] on the **Endpoints** page ([[use/endpoints]])
that joins the node to your Tailscale network with an **Auth key**. Use it to
reach your nodes privately, to route traffic out through another machine on
your tailnet, or to make the node an exit node (**Advertise as exit node**).
It is for your own use and appears in no subscription.

## Local types: tun, redirect, tproxy, direct {#local-types}

The form also lists four types that take traffic arriving on the node's own
host itself. They appear in no subscription.

- **direct** forwards whatever reaches its port to a fixed **Override
  address** and **Override port**.
- **tun**, **redirect** and **tproxy** capture traffic on the host itself.
  Most operators never need them.

## Related

- [[protocols/index]] — the full comparison
- [[use/inbounds]] — creating any inbound
