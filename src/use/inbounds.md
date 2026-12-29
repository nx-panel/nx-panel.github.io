---
title: "Inbounds"
description: "Create the ways in that users connect to: protocol, port, transport and TLS, what goes into users' links, and how an inbound reaches nodes."
order: 10
group: core
tags: [protocols, tls]
---

# Inbounds

An [[~inbound]] is one way in for users: one protocol on one port, with its
transport and TLS. Inbounds live in a shared pool under
**Core configs → Inbounds** and reach nodes through [[templates]]. This page
covers creating and editing them. What each protocol is good for, and its own
options, is in [[protocols/index]].

<NxShot page="inbounds" alt="The Inbounds page: a summary strip counting inbounds in templates, unused, with TLS, without TLS and with REALITY, above a list of tags, types and listen addresses" />

## The pool

The list shows every inbound with its tag, type, listen address and remark.
The summary strip above it counts the inbounds **In templates** and
**Unused**, and those with **TLS**, **REALITY** or **Without TLS**. Click a
counter to filter the list by it.

An inbound does nothing until a template carries it and a node runs that
template. The same inbound can be in several templates. Edit it once and every
node serving it gets the change.

## Creating one from a preset

**From a preset** opens a shelf of ready shapes, with the protocol, transport
and TLS already chosen:

| Preset | Use it for |
| --- | --- |
| **VLESS + REALITY** | The usual first inbound. Needs no domain or certificate. |
| **VLESS + WebSocket + TLS** | An inbound to put a CDN in front of. |
| **VLESS + gRPC + TLS** | The other shape a CDN can carry, over HTTP/2. |
| **Trojan + WebSocket + TLS** | The WebSocket shape with Trojan. |
| **Hysteria2** | QUIC over UDP, for lossy connections. Needs UDP to reach the node. |

Picking a preset **creates nothing**. It fills the ordinary form; you check
it and click **Save**. The port, tag and path are generated per install, and
for REALITY the panel makes the key pair and short IDs when you save. After
that it is an ordinary inbound: nothing remembers which preset made it.

You can add presets of your own with a file in the presets directory. See
[[routing#your-own-presets]].

<NxShot page="inbound-new" alt="The new inbound form, open on its Basic tab with the tag, type, remark, listen address and port fields, and tabs for Protocol, Transport, TLS, Domain fronting and Advanced (JSON)" />

## Creating one by hand

Click **Add**. The form has a tab per part of the inbound; tabs that do not
apply to the chosen type are hidden.

| Tab | What you set |
| --- | --- |
| **Basic** | **Tag**, **Type**, **Remark**, **Order in subscriptions**, **Listen** address and **Port**, and the link address override |
| **Protocol** | The protocol's own options |
| **Transport** | For VLESS, VMess and Trojan: plain TCP, WebSocket, gRPC, HTTP, HTTPUpgrade, QUIC, XHTTP or mKCP, with its path and options |
| **TLS** | None, TLS or REALITY, the certificate, and the client settings |
| **Multiplex** | Server-side multiplexing, for the protocols that support it |
| **Domain fronting** | The CDN fronts on this inbound. See [[fronting]] |
| **Advanced (JSON)** | The whole inbound as JSON, for an option the form does not show |

The **Tag** names the inbound everywhere: routing rules, ingress routes and
traffic history all refer to it. It is fixed after creation. Use **Remark**
for the display name.

## Listen options {#listen-options}

Under the protocol's own fields on the **Basic** tab, **Listen options** holds
the settings of the listening socket: TCP fast open, multipath TCP, UDP
fragmentation and session timeout, TCP keep-alive, the bind interface and the
routing mark. All of them are optional.

**Detour (inbound)** hands every connection the inbound accepts to another
inbound on the same node. A [[protocols/more#shadowtls|ShadowTLS]] inbound
needs it, and there it is required. The target must be an inbound that can
take a handed-over connection (not, for example, Hysteria2, TUIC, Mieru or an ingress),
may not have a detour of its own, and must be selected in every template that
selects the inbound pointing at it.

## TLS {#tls}

The **TLS** tab is a three-way choice: **None**, **TLS** or **REALITY**. Some
protocols require TLS and do not offer **None**.

**TLS** serves a certificate. Choose where it comes from under
**TLS certificate**:

| Choice | Meaning |
| --- | --- |
| **Node certificate** | The certificate the node itself holds, managed from the node's row. Each node serves its own. |
| A stored certificate | Any certificate from the [[use/certificates]] store, by name. The same one is served on every node. |
| **Own certificate (from config)** | Whatever the inbound's own fields hold: pasted PEM or file paths on the node. |

With a node or stored certificate, the panel puts the certificate and key into
the configuration it sends, and a renewal reaches every node using it on its
own. If an inbound ends up with no certificate at all, a node's
**Fallback certificate** is used, when one is set on the node.

**REALITY** needs no certificate. The panel makes the key pair and a set of
short IDs when you save; **Generate a new keypair + short IDs** replaces them.
Each link picks one short ID at random. REALITY is offered for VLESS, VMess,
Trojan, HTTP and AnyTLS. See [[protocols/vless-reality]].

## What goes into links {#client-settings}

Some settings are for users' apps only and never reach the node. They decide
what the panel writes into links and subscription profiles.

On the **Basic** tab:

- **Link address (override)** and **Link port**: advertised in links instead
  of the node's own address and the inbound's port. Use them behind a port
  forward. For a node with several public addresses, use the node's link
  addresses instead (see [[nodes]]).

- **Order in subscriptions**: where this inbound's entries appear in every
  user's subscription. Lower numbers come first, and negative numbers are
  allowed. Inbounds with the same number keep the usual order: node by node,
  then the domain fronts. It applies to every node and front that carries the
  inbound, and takes effect on the next subscription update. Once any inbound
  has a number, the list shows an **Order in subscriptions** column.

- **Masks for Xray apps** (vless, vmess, trojan and hysteria2): settings that only Xray
  apps such as v2rayN and v2rayNG receive, through the Xray subscription and in
  vless, trojan and hysteria2 share links. vmess links have no place for them,
  and sing-box and Clash apps have none.
  - On vless, vmess and trojan, a **fragment** splits the TLS ClientHello so
    the server name cannot be read from one packet. **Packets** is `tlshello`
    or a range of packet numbers such as `1-3`; **Piece length** is in bytes,
    **Delay between pieces** in milliseconds, and **Maximum pieces** limits the
    split. Each takes one number or a range such as `10-20`. Empty fields take
    `tlshello`, `100-200` and `10-20`. Without a fragment here, turning on
    **Fragment ClientHello** on the TLS tab sends Xray apps those defaults.
  - On hysteria2, **Noise packets** are sent before the connection, one per
    line: `rand 10-20` (random bytes, up to 1452), `str text`, `hex 0a0b`,
    `base64 AAEC` or `exp`, each with an optional delay in milliseconds after
    it, such as `rand 10-20 10-16`. An `exp` packet is built again on every
    send from tags: `<b 0xc0ff>` bytes, `<r 16-32>` random bytes, `<rc 8>`
    letters, `<rd 4>` digits, `<t>` the time, `<c>` a counter and `<n>` a
    nonce, such as `exp <b 0xc0><r 16-32><t> 5`. It needs an Xray client from
    26.9.30 on. **Noise again after silence** (seconds, such as `10-20`) sends the
    noise again before a packet that follows a pause that long. A share link
    carries the noise too, along with the inbound's port hopping. A WireGuard
    endpoint takes the same noise ([[use/endpoints#app-noise]]).

  A node and the panel can set the same masks for every inbound under them
  ([[use/subscriptions#app-masks]]). What is set here wins: a fragment field
  left empty is taken from the node, then from the panel, and **No fragment
  from above** or **No noise from above** takes nothing from either.

  A save with a value Xray apps would refuse is refused, because an Xray client
  refuses the whole subscription over one.

On the **TLS** tab, **Client settings (links & subscriptions)**:

- **Server name (SNI)**, **ALPN**, **uTLS fingerprint** and **Allow insecure**
  for the app's side of the TLS connection.
- **Public key SHA-256 pin**: computed from a self-signed certificate and put
  into subscriptions automatically, so apps trust exactly that certificate.
- **Verify peer cert by name**: one or more names, comma-separated, that Xray
  apps check the server's certificate against instead of the SNI. With it, a
  link can send a different SNI and still verify a certificate from a public
  authority, such as an ACME one, with no pin to change at each renewal. It
  goes into links as `vcn` and into Xray subscriptions as
  `verifyPeerCertByName`; sing-box and Clash have no such option. The panel
  does not check the names: if they are not on the certificate, Xray apps
  refuse the connection.
- Handshake fragmentation options, which only the apps that understand them
  receive.
- With REALITY, the **uTLS fingerprint** and an optional public key override.

These values are merged with the ones set on the certificate and on the node.
The inbound's own value wins, then the node's, then the stored certificate's.
A change here is live on users' next subscription fetch; nothing is sent to
nodes.

## Users

You do not list users on an inbound. Every user who belongs to a template that
carries the inbound is provisioned on it, with their own credentials, on every
node of that template. See [[templates#which-users-reach-a-template]] and
[[users]].

## Reachability

The **Listen** column says how users reach each inbound:

| Shown | Meaning |
| --- | --- |
| An address and port | The inbound has its own port and is reached on it. |
| **via** *tag* | The inbound has no port of its own; an [[protocols/ingress\|ingress]] routes to it, or another inbound detours to it. |
| **Unreachable** | No port, no ingress route and no inbound detouring to it. The node binds it to loopback, and it is left out of subscriptions until you give it a port or add it to an ingress. |

A port bound to a loopback address such as `127.0.0.1` counts as no port:
no user can reach it.

The link address, when one is set, shows under the listen address.

## Editing and duplicating

Edits go live on every node that serves the inbound. Most changes are applied
without touching other inbounds. Some protocol options are also written into
users' links: change those and users must refresh their subscription before
they can connect again. The protocol pages say which options these are.

**Duplicate** opens the form filled from the inbound, under a new tag and
port. Change what you need; nothing is created until you save. Bulk actions
apply to every ticked row, and duplicating several creates the copies at
once.

## Deleting an inbound

Deleting removes the inbound from every template and node that served it. The
panel refuses the delete while something else in a template that selects it
still names the inbound by tag, such as an ingress route, another inbound's detour or a routing rule,
and lists those references.
Remove or repoint them first, then delete.

## Related

- [[protocols/index]]: each protocol and its options.
- [[templates]]: how an inbound reaches nodes and users.
- [[use/certificates]]: the certificate store.
- [[fronting]]: putting a CDN in front of an inbound.
- [[how/subscriptions]]: how links are built.
