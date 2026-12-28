---
title: "Tunnels"
description: "Create a tunnel so users connect to one node and leave for the internet from others, and keep it healthy."
order: 4
group: fleet
tags: [tunnels, node]
---

# Tunnels

A [[~tunnel]] links your nodes in two roles: users connect to a **relay**, and
their traffic leaves for the internet from one of its **origins**. Use one
when the server your users reach easily is not the one whose address you want
the internet to see, or when an exit server should accept no connections at
all. This page covers creating and running tunnels; [[how/tunnels]] explains
what happens inside one.

<NxShot page="tunnels" alt="The tunnels page: a summary strip of connected and failing tunnels above a table with each tunnel's tag, path, listen port and health" />

## Before you start

1. Both the relay and the origins are added and connected on [[use/nodes]].
2. The relay serves users: it has a template with inbounds, and your users are
   on that template. A tunnel changes only where the relay's traffic leaves.
3. The node that listens has an address the other side can reach. By default
   the dialing side uses all of its **Link addresses**, or its **Address** when
   it has none, and tries them all at once, so a second address is a ready
   fallback. You can choose others: see
   [[use/tunnels#which-addresses-are-dialed|which addresses are dialed]].
4. The tunnel's port is open in the listening server's firewall. The panel
   does not open it for you.

## Creating a tunnel

Press **Add**. A new tunnel starts with sensible settings: pick the nodes,
press **Save**, and it is on both sides.

| Field | |
| --- | --- |
| **Name** | becomes the tunnel's **Tag**, `tunnel-` plus the name in lowercase. It cannot be changed after saving, because both sides' credentials are built from it. |
| **Mode** | which side opens the port (below) |
| **Relay node** | where users connect. It carries no traffic of its own. |
| **Origin nodes** | one or more; where traffic leaves for the internet |
| **Links per origin** | how many parallel connections each origin keeps. Four is right for almost every path. |
| **Stream window** | how much one connection may have in flight. Leave it on the default unless a single download is slow over a long path while several together are fast. |
| **Enabled** | a disabled tunnel is removed from both nodes and keeps its settings |

The form says in one sentence what the tunnel will do, with your node names.

A node can be the relay of one tunnel and an origin of another, but not both in
the same tunnel.

### Reverse or direct

**Mode** decides only who opens the port. Traffic always flows users → relay →
origin → internet.

| | **Reverse — origins dial in** (default) | **Direct — the relay dials out** |
| --- | --- | --- |
| Listens | the relay | each origin |
| Port must be open on | the relay | every origin |
| Origin behind NAT or with no open ports | works | does not work |

Choose **Reverse** unless the relay cannot accept connections from the
origins.

<NxTunnel scene="modes" />

### Which addresses are dialed {#which-addresses-are-dialed}

The form's first tab, **Nodes and addresses**, has a section for every origin
under **Addresses dialed**. In **Reverse** it says which of the relay's
addresses that origin dials; in **Direct**, which of that origin's own
addresses the relay dials.

- **All addresses**, the default, dials the node's
  **Node addresses for tunnels** when it has them, otherwise its link
  addresses. The node's **Address** is left out while it has link addresses.
- Turn **All addresses** off to choose. The list starts with what was being
  dialed: remove an address with its ×, add one of the node's addresses or
  type another, and drag to set the order. The first is the primary and the
  others take over when it fails. An address the node does not list is dialed
  too.

Changing **Mode**, or the relay in **Reverse**, resets the sections, because
they would then name another node's addresses. The form says so.

#### Node addresses for tunnels {#node-addresses-for-tunnels}

**Node addresses for tunnels**, beside the health refresh on the tunnels page,
sets once for every tunnel which addresses a node is dialed at. Turn
**Link addresses** off for a node and list its addresses for tunnels: they
replace its link addresses for every origin whose section is
**All addresses**. Use it to leave out an address some far side cannot reach,
or to add one only tunnels use, such as a private network between two data
centres. Only nodes that are an end of a tunnel are listed.

### Profiles: the port, security and transport

A profile is one way the tunnel is carried: its own **Listen port**, its own
**Security** and its own **Transport**. Every tunnel has at least one.

- **Security**: **REALITY** (the default) needs no certificate, and its keys
  are made when you save. **TLS** uses a certificate the panel issues for the
  tunnel, which the other side trusts; you can paste your own PEM pair under
  **Add setting** instead. **None** sends your users' traffic between the
  two nodes unencrypted.
- **Transport**: **None (plain stream)**, or a web transport such as
  WebSocket, gRPC, HTTP, HTTPUpgrade or QUIC. A web transport is needed to put
  the tunnel behind a CDN. QUIC needs **TLS** and cannot run with REALITY;
  the form says so.
- **Advanced** shows the security and transport blocks as the node receives
  them. Editing there overrides the other tabs.

Press **+** beside the profile chips (**Add a way to carry this tunnel**) to
add another profile, up to eight. Profiles are not separate tunnels: they
share one pool of connections to the same origins. If one protocol gets
blocked, the tunnel loses that profile's capacity and keeps working on the
others, and no user's exit address changes.

With two or more profiles:

- **Load balancing**: **Spread** uses every connected profile and sends each
  new stream to the least busy one. **Priority** uses the first connected
  profile in the list and keeps the others as a fallback. Drag a profile's chip
  to change the order.
- **Links for this profile** sets each profile's share. A profile with six
  links takes three times the traffic of one with two. Empty uses
  **Links per origin**.

Each profile needs its own port, different from every inbound and every other
tunnel on the listening node.

<NxTunnel scene="pool" />

## Where the relay's traffic goes

When a relay carries exactly one tunnel, the panel makes that tunnel the
relay's default exit by itself: everything the relay would have sent to the
internet goes down the tunnel. Rules in the template's routing still come
first, so traffic a rule sends direct or blocks is not tunnelled. A tunnel's
**Default exit** line (in its row's details) says whether this is the case.

The panel does not pick an exit, and says why, when the relay carries more
than one tunnel. Then write rules naming each tunnel's tag in the relay's
template.

To send only some traffic through the tunnel, give the relay a template of its
own (see [[use/templates#a-template-of-its-own]]). On its **Routing** tab,
write rules that send that traffic to the tunnel's tag (`tunnel-…`), and set
**Final outbound** to where the rest should go, such as `direct`. When the
relay's template has a rule naming the tunnel, the panel keeps the template's
final, and the tunnel's row shows a filter icon: "The relay's template sends
some traffic to this tunnel and keeps its own final for the rest."

On a panel upgraded from a version where a relay could set its own final
outbound, that final is now the final of the relay's template copy. It beats
the tunnel only when the template also has a rule naming the tunnel, so check
the **Default exit** line of each such relay's tunnel after the upgrade.

::: warning
Write a tunnel's tag only into a template the relay runs alone. Only the relay
has that outbound. On any other node with the same template, the connections a
rule sends to the tunnel fail, and a **Final outbound** naming the tunnel makes
the node refuse its whole configuration.
:::

## Health

The **Health** column asks both sides of every tunnel when the page opens:

| Health | Meaning |
| --- | --- |
| **{n} links** | working, with that many connections up |
| **No links attached** | the relay answers, but no origin is connected to it |
| **Relay unreachable** | the panel cannot reach the relay node |
| **Disabled** | the tunnel is switched off, so nothing is measured for it |
| **Unknown** | the check itself failed; it says nothing about the tunnel |

The summary strip counts the same states. **Refresh health** asks again.

**Live status** on a row's menu draws the tunnel: users, the relay with the
addresses it is dialed at, every origin, and one line for each origin and
address. A line's colour says whether all of its links are up, some, or none
(retrying), or that the node that dials it did not answer. The `>>` mark in the
middle points away from the side that dials, moving dots are open streams, and
the count beside the origin has one dot per profile. On a phone the same
appears as a column of cards with a row per address. It refreshes every few
seconds while it is open.

Choose a line to see each profile's links, the **Backoff** before the next try
and the **Last error**: read that first when a tunnel does not connect. When an
address has failed on every profile for a while, a note says what the reports
show. Either another origin reaches it, so the path from this origin is at
fault, or no origin reaches it while the relay's other addresses work. The
note offers the fix: the origin's section, or **Node addresses for tunnels**.
**Every detail as a table** shows everything both sides report.

### Reset

**Reset** in the live-status dialog rebuilds the tunnel on every node: every
link is dropped and the dialing side starts again at once. Use it when one
side is up but carries nothing, or after you unblocked something and do not
want to wait for the next try. Traffic on the tunnel stops until it
reconnects.

## One tunnel per relay

Several relays in front of the same origins are one tunnel per relay. A
credential taken from one relay then opens nothing on another, and adding a
relay never touches the tunnels already carrying traffic.

**Duplicate** on a row's menu makes the next one: give it a name and a relay,
and it copies the origins, profiles and settings. The certificate and keys are
not copied; the copy gets its own.

## Working on several tunnels

Tick rows to act on them together:

- **Edit selected…** sets the origins, **Links per origin**,
  **Load balancing** or **Stream window** on all of them. A field left empty
  is not changed.
- **Enable**, **Disable**, **Reset** and **Delete**.

Each tunnel is checked as if you had edited it alone. One the panel refuses is
reported, and the others still change.

**Usage graph** on a row's menu shows the traffic that went through the
tunnel. Its node list holds only the tunnel's relay and origins:
**The whole tunnel** is what the relay carried, and an origin shows its own
share.

## When it does not connect

- Read **Last error** in **Live status**.
- If one address fails while the others work, leave it out: in the origin's
  section, or for every tunnel in **Node addresses for tunnels**.
- Check the listen port is open on the listening node: the relay in
  **Reverse**, every origin in **Direct**. From the other node:
  `nc -vz <address> <port>`.
- Check the listening node's link addresses are reachable from the other node,
  not only from the panel.
- An origin behind NAT works only in **Reverse**.
- After fixing something, press **Reset**.

## Related pages

- [[how/tunnels]]: how the two sides find each other, and why a user keeps
  the same exit.
- [[use/nodes]]: link addresses.
- [[use/templates]]: a template of the relay's own, for sending only some
  traffic through a tunnel.
- [[use/routing]]: the rules that name a tunnel's tag.
