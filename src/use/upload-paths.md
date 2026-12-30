---
title: "Upload paths"
description: "Send the upload of an XHTTP inbound through a relay near your users, while the download comes straight from the exit node. The panel sets up the relay and writes the subscription entry."
order: 15.5
group: core
tags: [routing, tunnels, subscriptions]
---

# Upload paths

An upload path sends the upload of one [[protocols/xhttp|XHTTP]] inbound through
a relay near your users. The download still comes straight from the exit node.
[[solutions/split-upload]] explains the idea and shows it in motion; this page is
about the form.

Upload paths live under **Core configs → Upload paths**.

## Before you start

- A VLESS [[~inbound]] with the `xhttp` transport and TLS or
  [[~reality|REALITY]], on the [[~template]] of the exit node. Its **Mode** must
  not be `stream-one`.
- Users who can reach the exit node directly.
- An Xray-based app. Other apps do not get this entry.

## Adding a path

Each path is one inbound on **one** exit node. For three exit nodes, add three
paths.

1. Click **Add** and give the path a **Name**. It is added to the entry's name in
   the subscription.
2. Pick the **Exit node** and the **Inbound**. Only nodes and inbounds that can
   carry a path are listed.
3. Pick the **Relay**:

   | Relay | What you fill in | What the panel does |
   | --- | --- | --- |
   | **Another server** | its address | shows the forwarding commands to run there |
   | **Node, through a tunnel** | the [[~tunnel]] | opens the port on the relay node and sends it into the tunnel |
   | **Node, without a tunnel** | the node | opens the port on the relay node and sends it straight to the exit node |

4. Set the **Relay port**. It must be free on the relay and open in its firewall.
5. Leave **Upload mode** on `packet-up`, or choose `stream-up` for speed. If the
   inbound sets one of the two itself, that one is used.
6. Click **Save**.

A relay node needs no template of its own for this, and its template is not
changed.

You can also start from the inbound: its **Transport** tab lists its paths and
has **Add a path**.

## What users get

Every user who reaches the inbound on that exit node gets one more entry at the
next subscription refresh. Their ordinary entry stays, and is the way in when the
relay is down. They do not need access to the relay's template.

Traffic is counted once, on the exit node. See
[[solutions/split-upload#how-traffic-is-counted]].

## When something changes

| What changed | What happens |
| --- | --- |
| The address of the exit node or of a relay node | the panel updates the relay, and links are right after the next refresh |
| The inbound's port, path or keys | the same; on a relay **outside the panel**, change the forward yourself |
| The exit node is replaced by another node | edit the path and pick the new node |
| The address of a relay outside the panel | edit the path |
| A node is deleted | its paths are deleted with it |

A path that cannot work shows **Needs attention**, and hovering over it says why:
the inbound left the exit node's template, or the tunnel was deleted, for example.
Until it is fixed, its entry is left out of subscriptions.

An inbound that a path uses cannot be deleted. Delete the path first.

## Related

- [[solutions/split-upload]]: how it works, and how to build it by hand
- [[use/tunnels]]: joining the relay to the exit node
- [[use/inbounds]]: the inbound itself
