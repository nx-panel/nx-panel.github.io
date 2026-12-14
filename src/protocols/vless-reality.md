---
title: "VLESS with REALITY"
description: "Set up the usual first inbound: VLESS with REALITY, the target site it borrows, its keys and short IDs, and the vision flow."
order: 2
tags: [protocols, tls]
---

# VLESS with REALITY

VLESS with [[~reality|REALITY]] is the inbound most operators start with. It
needs no domain and no certificate of your own, it runs on one TCP port, and
almost every client app reads it. This page covers the fields that matter and
the choices that are yours to make.

<NxShot page="inbound-new" alt="The new-inbound dialog on its TLS tab, with REALITY selected and the handshake server filled in" />

## What it is good for

REALITY is a TLS mode. To your users' apps it is TLS to your node, keyed to
the node; to anyone else who connects, the node answers as the real website
you name, with that site's own certificate. You get TLS without a certificate
to issue or renew, and a port that looks like an ordinary HTTPS site.

What it cannot do: sit behind a CDN. A CDN presents its own certificate, and
REALITY is pinned to the inbound's own key, so the panel refuses a
[[~front|domain front]] on a REALITY inbound. Use a WebSocket, gRPC or
[[protocols/xhttp|XHTTP]] inbound with TLS for that.

## Create it

1. Open **Inbounds** and choose **From a preset**, then **VLESS + REALITY**.
   This fills the ordinary form; nothing is created yet.
2. Check the **Port** on the **Basic** tab. 443 is the natural choice when the
   node has nothing else on it.
3. On the **TLS** tab, pick the target site (below), or keep the suggested one
   for now.
4. **Save.** The panel generates the key pair and the short IDs as it saves.
5. Add the inbound to a [[~template]] that your nodes are on.

You can also build it by hand: **Add**, type `vless`, then **REALITY** on the
**TLS** tab. See [[use/inbounds]] for the rest of the form.

## The target site

These three fields on the **TLS** tab decide which site the node answers as:

| Field | What it is |
| --- | --- |
| **Server name (SNI)** | the name your users' apps present. Empty takes the handshake server's name |
| **Handshake server** | the real site whose TLS the node relays to anyone who is not your user |
| **Handshake port** | that site's port, normally 443 |

What makes a good target depends on the **node's** network:

- **Reachable from the node**, quickly. The node contacts it as connections
  arrive, so a slow or unreachable target makes the inbound slow or dead.
- **Serves TLS 1.3.** A site that does not cannot be borrowed.
- **Plausible for that server.** A site that a server in that country and
  that hosting provider would believably carry traffic for.
- **Not blocked** on your users' networks. A blocked name is blocked for your
  inbound too.

The form suggests a target so that a new inbound works at once. Choose your
own for each inbound you put into service; the same site on every install is
easier to spot than a varied one. Nodes in different places can serve
different inbounds with different targets.

::: tip Find and test targets with Reality Check
**Reality Check**, on each node's menu, finds candidate targets near the node
and checks them from the node itself, then tests them from your other nodes.
See [below](#reality-check).
:::

## Reality Check {#reality-check}

A target in the node's own network is one hop away and looks like ordinary
traffic to a site in the same data centre. Reality Check finds such sites and
checks every one **from the node**, which is the only network whose answer
matters.

Open it from the node's row menu (**Reality Check**), or with the **Reality
Check** button in the inbound's **REALITY** section and in a tunnel's.

### Neighbours

**Scan** searches near the node's own addresses — IPv4 and IPv6, taken from
its link addresses; you can type others — and checks what it finds:

- For an IPv4 address, the names in its /24; for IPv6, the names nearest its
  /64, widening until there are enough.
- The names come from a public search of certificate logs and, if that finds
  nothing, from the node's own small scan of the /24. Turn the public search
  off with the setting `reality_public_sources` = `false` if nothing may be
  sent to a third party; only the range is sent, never the node's address.
- Names on one IP that share a domain are one **site**: `example.com`,
  `www.example.com` and `api.example.com` are one row. The node checks the
  site once, under its main name: TLS 1.3, X25519, h2 and a valid certificate,
  plus the connect time. The other names are marked **✓** when that
  certificate covers them, which makes them SNIs of the same target too.

The best sites come first: passing ones by connect time.

### Test from other nodes

Tick sites in **Neighbours** to put them on the test list (up to 30), and add
your own names on the **Test** tab — a big site that passes when filtering is
in whitelist mode, for example. Your own names are checked on their own
addresses and marked "not a neighbour".

**Run the test** connects to this node from each node you pick, one real
REALITY connection per site, and fills one row per site with a cell per node:
**✓** and the delay, or **✗** and where it failed (timeout, reset, TLS
handshake, …). A node of yours inside a filtered country is the most telling
column. Test on the port your inbound will use: filters treat 443 differently
from other ports. The test puts a temporary inbound on the node and removes it
when it is done.

### Using a site

**Use as target** takes two things, which REALITY uses apart:

- **SNI** — the name clients send. It must be one the site's server answers
  for: its checked name, or a name marked ✓.
- **Handshake target** — where the node forwards the handshake: the site's IP
  or any of its names.

From a node's row this sets **the node's own target**. An inbound uses it when
**Use each node's own target** is on in its REALITY section, so one inbound
on several nodes gets each node's neighbour; a node with no target keeps the
inbound's own fields. From the inbound editor or a tunnel, it fills that
form's fields instead.

::: warning Users must refresh
A new SNI changes the links. Users must refresh their subscription after you
change a target.
:::

### A Host pool

The bookmark on a site puts its names in the node's **Host pool**. On a
WebSocket, HTTPUpgrade, XHTTP or HTTP inbound whose host is empty, turn on
**Host from each node's pool** and each user's link gets one of those names on
that node, the same one every time. A domain-fronted link keeps the CDN's
host.

## Keys and short IDs

| Field | |
| --- | --- |
| **Private key** | the server's half. Generated on save when empty or unusable |
| **Public key** | derived from the private key and put into every link; shown for reference |
| **Short IDs** | one per line. Each link a user receives picks one of them |

**Generate a new keypair + short IDs** replaces both, and **Issue 24 fresh
random short IDs** replaces only the short IDs. Either one changes what every
link must carry: users keep working only after their app refreshes its
subscription. Do it when you have a reason to, and tell your users to update.

The key never has to be copied anywhere by hand. The panel puts the public key
and a short ID into each user's links and subscription files.

## The vision flow

`xtls-rprx-vision` is a VLESS option that suits REALITY and TLS over plain TCP.
It is set **per user**, as **Flow (VLESS)** on the user's **Credentials** tab,
and new accounts get it by default.

The panel drops it by itself wherever it cannot work: on an inbound with a
transport (WebSocket, gRPC, XHTTP and the rest), on one without TLS or REALITY,
and on one with [[protocols/vless-encryption|VLESS Encryption]]. So a user who
has the flow set can still use every VLESS inbound you offer; you never have
to make separate accounts for it.

## Client settings

The **Client settings (links & subscriptions)** part of the **TLS** tab goes
into links only and never reaches the node. The field most operators touch is
the **uTLS fingerprint**, the browser the app imitates during the handshake.

## Client apps

A VLESS + REALITY inbound over plain TCP reaches every subscription format:
share links, Clash (mihomo) apps, sing-box apps (SFA, Karing, NekoBox) and
Xray-based apps (v2rayNG, v2rayN, Streisand, Happ).

## Caveats

- **REALITY with the `quic` transport is refused.** QUIC brings its own TLS.
- **REALITY also works on VMess, Trojan, HTTP and AnyTLS** inbounds. VLESS is
  the usual pairing because of the vision flow.
- **Clock drift.** **Max time difference** (advanced) limits how far a
  client's clock may differ from the node's. Leave it empty unless you know
  you need it.

## Related

- [[protocols/index]] — every protocol compared
- [[protocols/ingress]] — REALITY and other inbounds on one port
- [[use/fronting]] — the CDN route REALITY cannot take
