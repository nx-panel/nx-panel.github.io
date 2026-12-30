---
title: "Upload through a relay, download directly"
description: "Send users' uploads through a server near them while downloads come straight from the exit node: the setups that work, the link, and what to do when a server changes."
order: 2
tags: [routing, tunnels, protocols]
---

# Upload through a relay, download directly

An [[protocols/xhttp|XHTTP]] connection has two halves, the upload and the
download, and an app can send each to a different address. This page sends the
upload through a **relay** near your users and brings the download straight
from the **exit node**. The relay then carries only the small half of the
traffic.

<NxSplit scene="path" />

## What it needs

- A VLESS [[~inbound]] with the `xhttp` transport on the exit node, with TLS or
  [[~reality|REALITY]].
- A relay that passes the upload on **without opening it**.
- Users who can reach the exit node's address directly. If that address is
  unreachable for them, the whole connection fails, not only the download.
- An Xray-based app whose XHTTP settings accept `downloadSettings`.

::: tip The panel can do this for you
From the next version, [[use/upload-paths]] sets up the relay and adds the entry to
subscriptions. The steps below build the same thing by hand, for v0.4.2 and
older. A link you edit by hand is not updated by a subscription refresh, so keep
the ordinary entry as a second way in.
:::

## Choosing the relay

| Relay | Works | What runs on it |
| --- | --- | --- |
| Any server with a port forward | yes | a firewall rule; NX is not needed |
| A node with a [[~tunnel]] to the exit node | yes | a `direct` inbound, sent through the tunnel |
| A node without a tunnel | yes | a `direct` inbound, sent out directly |
| A node where users connect to its **own** VLESS inbound | **no** | the session opens on the relay, and the exit node does not know it |

The last row is how a tunnel is normally used, and it stays right for ordinary
links. It cannot split the halves. Both setups can run on one relay, on
different ports.

## Building it

The examples use `198.51.100.10` for the relay and `203.0.113.20` for the exit
node.

### 1. The inbound on the exit node

Create the inbound as on [[protocols/xhttp]] and put it on the exit node's
[[~template]]. Any **Mode** except `stream-one` works, because that mode puts
both halves in one request. First check that the ordinary link connects.

### 2. The relay

**With a port forward**, on the relay:

```bash
sysctl -w net.ipv4.ip_forward=1
iptables -t nat -A PREROUTING -p tcp --dport 8443 -j DNAT --to-destination 203.0.113.20:443
iptables -t nat -A POSTROUTING -p tcp -d 203.0.113.20 --dport 443 -j MASQUERADE
iptables -A FORWARD -p tcp -d 203.0.113.20 --dport 443 -j ACCEPT
iptables -A FORWARD -p tcp -s 203.0.113.20 --sport 443 -j ACCEPT
```

These rules are gone after a reboot. Save them the way your distribution does.

**With a node:**

1. Give the relay [[use/templates#a-template-of-its-own|a template of its own]].
   On a shared template, every node of the template would open this port.
2. Add an inbound of type `direct` with a free port, here `8443`. Set
   **Override address** to `203.0.113.20` and **Override port** to `443`.
3. Put it on the relay's template.
4. With one tunnel on the relay, its traffic already leaves through the tunnel.
   With several, or with routing rules of your own, add a rule that sends this
   inbound to the tunnel's tag. See
   [[use/tunnels#where-the-relay-s-traffic-goes]].

::: tip If the tunnel is up but the upload does not arrive
Through a tunnel, the exit node connects to its own public address. Behind some
providers' NAT a server cannot do that. Set **Override address** to `127.0.0.1`
instead, provided the exit node is the tunnel's only origin.
:::

Open the relay's port in its firewall.

### 3. The link

Take the user's ordinary link and change three things:

1. **Address and port**: the relay's, `198.51.100.10` and `8443`.
2. **Mode**: `packet-up` or `stream-up`.
3. **Extra**: add `downloadSettings`, pointing at the exit node. It goes in the
   app's XHTTP extra field, or URL-encoded in the link's `extra` parameter.

With REALITY:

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

With TLS, use `"security": "tls"` and this block in place of
`realitySettings`:

```json
"tlsSettings": {
  "serverName": "exit.example.com",
  "alpn": ["h2"]
}
```

Copy every value from the user's own link. If the link already has an `extra`,
keep what is in it, and repeat its padding and session fields inside the inner
`xhttpSettings` too.

### 4. Check it

Connect and run a large download. On a relay that is a node, its traffic on
[[use/nodes]] should grow far less than the exit node's. If the app connects
but nothing loads, one half is not arriving: check the relay's port, then the
exit node's.

## How traffic is counted

- **The user** is counted once, both halves, on the exit node, with the exit
  node's **Traffic multiplier**. The relay's multiplier does not apply.
- **The user's address** is read from the download, which comes directly, so
  the [[how/accounting|address limit]] sees the real address and not the
  relay's.
- **The relay** never knows the user. As a node, it shows only what it passed
  on.
- **The exit node's own total** counts the upload twice when it arrives
  through a tunnel: once on the tunnel and once on the inbound. This matters
  only for a traffic limit set on that node.

## When a server changes

A link holds both addresses. Changing either one means a new link for every
user, unless the link uses host names.

::: tip Use host names in the link
Put `relay.example.com` and `exit.example.com` in the link instead of the
addresses. When a server moves, change its DNS record and the links stay as
they are. The forward still needs changing by hand.
:::

| What changed | What to do |
| --- | --- |
| **The exit node's address** | Use [[use/nodes#moving-a-node-to-another-server\|Move to another server]] and install the node there. Correct its **Link addresses**, which the move keeps as they were. Change the destination of the port forward, or the `direct` inbound's **Override address**. Then change the DNS record or the links |
| **The exit node, for a different node** | Put the new node on the same template, so users and keys stay the same. Then as above. Take the server name, and with TLS the certificate settings, from the new node's ordinary link, since they can differ per node |
| **The relay's address** | Change the DNS record or the links. If the relay is a node in a tunnel, correct its addresses in the panel as well |
| **The relay, for a different server** | Build step 2 on the new one, then change the DNS record or the links |
| **The inbound's port** | Change the forward's destination port or **Override port**, and the port inside `downloadSettings` |
| **The inbound's path, padding or session fields, or its keys** | Every link needs the new values, in both halves |
| **The tunnel was deleted** | The `direct` inbound's traffic now follows the rest of the relay's template, which may send it out directly. Choose another tunnel, or remove the inbound |
| **The relay is down for a while** | Nothing to change. Users switch to the ordinary entry in their subscription |

### Without an outage

<NxSplit scene="change" />

1. Bring the new server up beside the old one. For a new exit node, open a
   second port on the relay that leads to it.
2. Test the new link yourself.
3. Give users the new link, or change the DNS record.
4. Watch the old server's traffic. When it stops, remove the old forward, then
   the old server.

## Related

- [[protocols/xhttp]]: the transport, its modes and its advanced fields
- [[use/upload-paths]]: the same from the panel
- [[use/tunnels]]: connecting the relay to the exit node
- [[use/nodes]]: addresses, moving a node and its traffic
