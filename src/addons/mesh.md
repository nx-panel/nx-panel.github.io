---
title: "NX Mesh"
description: "Join your nodes to one tailnet of your own with the NX Mesh addon: Headscale built in, direct links between nodes and no relay, so one node can send traffic out through another."
order: 11
tags: [addons, node, routing]
---

# NX Mesh

NX Mesh is the official open [[~addon]] that runs Headscale, a control
server for Tailscale, for your [[~node|nodes]]. The panel's `tailscale`
endpoint joins every node to one tailnet of your own, and the nodes link to
each other **directly, with no relay**. A node can then reach another by its
tailnet address: an outbound on one node to an inbound on another, carried
over the tailnet.

This page covers what NX Mesh needs, installing it, what it does in the
panel, and how to send traffic from one node out through another.

::: info Free and open
NX Mesh is free on every licence and its source is public. Whether
WireGuard over UDP gets through between two of your nodes depends on the
networks between them; NX Mesh does not judge it.
:::

## What it needs

- Panel 0.3.0 or later; an older panel refuses to install NX Mesh. Nodes
  0.3.0 or later report their tailnet to the panel's **Tailnet** drawer. An
  older node still joins; the panel just shows nothing for it.
- One TCP port the nodes can reach (`8098` by default), and one UDP port for
  STUN (`3478` by default) if you keep it on.
- A certificate the nodes trust: **https: panel** (a certificate from the
  panel's store), **acme** or **acme-http**. Tailscale on the nodes refuses a self-signed
  certificate.

## Install

On the panel: **Addons → Browse → NX Mesh → Install**. Every way to install
is in [[directory]].

| Question | What it sets |
| --- | --- |
| Control server address | Where the nodes reach NX Mesh: scheme, host and port, no path, for example `https://mesh.example.com:8098`. It becomes the endpoint's control URL. |
| HTTPS certificate | `panel`, `acme`, `acme-http` or `off` (plain HTTP behind a proxy of yours). |
| Port | `8098` by default. |
| STUN port (UDP) | `3478` by default; `0` turns STUN off. The nodes ask for STUN at the control server address's host, so that name must reach this server itself; behind a CDN or another server's proxy, turn STUN off. |
| Admin path | NX Mesh's admin is under it; at the root only the paths a Tailscale client asks for answer. |
| The first admin | A name and a password of 10 characters to 72 bytes. The password is read at the first start, and again by an install over the data an earlier one kept: the admin of that name gets it (made when there is none) and every sign-in ends; after that it is not used, and you may delete it from the install's `.env`. |
| Trusted reverse proxies | Only behind a proxy of yours: the addresses whose `X-Forwarded-For` NX Mesh believes. Empty trusts none. |
| Listen address | One address of this server to bind the TCP port to, such as `127.0.0.1` behind a proxy; empty is every interface. STUN answers on every interface whatever it says: a proxy carries no UDP. |

NX Mesh asks the panel for three permissions: to read and write the
endpoint pool (it writes only its own tailscale endpoint) and to read the
nodes (to remove a deleted node from the tailnet).

## No relay, and STUN

NX Mesh offers no DERP relay. Two nodes link directly, over WireGuard on
UDP, or not at all.

A node behind 1:1 NAT (AWS, Google Cloud, Azure, Oracle Cloud and others)
does not have its public address on its own network interface, so it cannot
tell the other nodes where to reach it. With STUN on, NX Mesh tells it: STUN
answers "this is your address" and carries no traffic. With STUN off, a node
whose interface holds its public address still links, but two nodes that are
both behind 1:1 NAT never find each other.

<NxMesh scene="stun" />

A node's log names the STUN entry as its home relay and says it has no relay
nodes. That is expected: nothing is sent through it.

## What it does in the panel

Once registered, NX Mesh makes one tailscale endpoint in the pool, named
`nx-mesh`, with its control URL and the fleet's key.

<NxMesh scene="join" />

- **Add it to the templates** whose nodes should join the tailnet. Each node
  joins under its own name, because the endpoint sets no hostname.
- NX Mesh keeps the endpoint's **control URL and key** current and leaves
  every other field to you. If you delete the endpoint, it is not made again
  until you press **Make the endpoint again** in NX Mesh.
- A node you delete in the panel is removed from the tailnet once it has
  been offline for ten minutes.

## The fleet key

The key is reusable, tagged `tag:nx-node`, and never expires or changes on
its own. **Make a new key** in NX Mesh replaces it, and the endpoint with
it. Every node then logs in again as a new device with a new tailnet
address, so any outbound written to an old address stops working. An old
device is removed once its node has a newer one and it has been offline for
ten minutes; the **Devices** page removes one at once.

## The policy

The **Policy** page holds Headscale's policy. The default lets every node
reach every other node on every port and puts nothing else on the tailnet.
A policy Headscale refuses is not saved.

## One node through another

<NxMesh scene="through" />

1. On the **Nodes** page, open the second node's row menu → **Tailnet** and
   copy its tailnet address (`100.64.…`).
2. Make sure the second node runs an [[~inbound]] the first can use, for
   example a VLESS or Shadowsocks inbound on its template.
3. Add an [[~outbound]] for the first node's template pointing at that
   address and inbound, and set its **Detour** to the endpoint's tag,
   `nx-mesh`.
4. Route what should leave through the second node to that outbound.

The **Tailnet** drawer shows, for each peer, whether the link is **direct**,
through a relay, or not there yet, and warns when a node reported no public
address.

## Admin pages

| Page | What it shows |
| --- | --- |
| Overview | The control server, STUN, the panel link and the endpoint, **Sync with the panel now**, the fleet key and **Make a new key**. When the panel refuses NX Mesh's token, NX Mesh is suspended there (resume it in the panel) or was removed while it could not be told: then **Forget this panel** drops the registration and shows a claim code again. |
| Devices | Every node on the tailnet: its tailnet and reported addresses, online or not, last seen, and **Remove**. |
| Policy | Headscale's policy, checked before it is saved. |
| Account | Your password. On the server, `mesh admin reset-password` is the way back in: it asks for the new password and resets the only admin, or the one `-user` names. In docker: `docker exec -it nx-mesh mesh admin reset-password`; installed by script: `cd /opt/nx-addons/mesh && sudo -u nx-mesh bin/mesh admin reset-password -data data`. |
