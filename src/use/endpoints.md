---
title: "Endpoints"
description: "Serve WireGuard, OpenVPN, OpenConnect, IKEv2, SSTP and MASQUE to your users with an account each and app config files, or connect a node to another network."
order: 12
group: core
tags: [protocols]
---

# Endpoints

An [[~endpoint]] is an interface that is a way in and a way out at once.
WireGuard, OpenVPN, OpenConnect, IKEv2, SSTP and MASQUE are endpoints. Users
connect with the dedicated app for that protocol or, for IKEv2 and SSTP, the
VPN client built into their system, and the panel gives each user a config file
to import. MASQUE has no file: sing-box and Xray-based apps read it from the
[[~subscription]]. Endpoints live under **Core configs → Endpoints** and reach
nodes through [[templates]], like inbounds.

<NxShot page="endpoints" alt="The Endpoints page: a list of endpoint tags and types, with the listen address and the client address pool of each" />

## Serving users or connecting out

An endpoint does one of two jobs, and the listen port decides which:

- **With a listen port**, it serves your users. Each user of its template gets
  an account on it.
- **Without one**, it is a client: the node connects out to another network,
  and routing can send traffic through it like an [[~outbound]]. The list marks
  such an endpoint **client only**.

| Type | Serves users | Connects out |
| --- | --- | --- |
| `wireguard` | yes, with a listen port | yes, without one |
| `openvpn-server` | yes | |
| `openconnect-server` | yes | |
| `ikev2-server` | yes ([IKEv2, SSTP and MASQUE](#ikev2-sstp-masque)) | |
| `sstp-server` | yes | |
| `masque-server` | yes | |
| `openvpn-client` | | yes |
| `openconnect` | | yes |
| `ikev2-client` | | yes, to an IKEv2/IPsec server ([[protocols/ikev2-sstp#connecting-out]]) |
| `sstp-client` | | yes, to an SSTP server |
| `tailscale` | | joins a Tailscale network |
| `masque-client` | | Cloudflare WARP with no server ([WARP](#warp)); with one, a MASQUE client to another node's `masque-server` or any MASQUE server |

Where routing asks for a tag, a client endpoint is offered among the
outbounds (the final, a rule's outbound, a detour) and a server endpoint among
the inbounds (a rule's inbound match); WireGuard and Tailscale are offered in
both.

The **Client addresses** column shows the address pool users draw their
tunnel address from.

## WireGuard

A WireGuard endpoint that serves users needs an **Address (CIDR list)**, the
pool user addresses come from, and a **Listen port (set to serve panel
users)**. The server's **Private key** is made for you.

You never handle user keys. For every user who reaches the endpoint, the panel:

- makes a key pair of the user's own;
- gives the user a fixed address from the pool, worked out from the account's
  id, so it never changes and never collides with another user's;
- adds the user as a peer on every node of the template.

Because the address follows the account id, the pool must reach as far as
your highest account id, not just your number of users. An account whose
id lies past the end of the pool gets no peer on that endpoint. With
`10.8.0.1/24`, account ids up to about 250 fit; for a larger or older panel use a
bigger pool such as `10.8.0.1/16`.

Adding or removing a user rebuilds the WireGuard endpoint on its nodes, and
connected WireGuard clients come back within about twenty seconds.

Select a WireGuard server only in a template assigned to a single node. Every
account on the templates that select it becomes one of its peers, which is
also why the form's **Listen port** carries this note.

See [[protocols/wireguard]] for the options and for client apps.

### Noise for Xray apps {#app-noise}

Xray apps such as v2rayN and v2rayNG can send junk packets before a WireGuard
tunnel's first packet, so the flow does not start with a WireGuard handshake
that a filter can recognise. The node drops them, because they are no
WireGuard message, so the server needs nothing.

Set it under **Masks for Xray apps** on the endpoint's **Basic** tab. The
lines are the ones an inbound takes ([[use/inbounds]]): `rand`, `str`, `hex`,
`base64` and `exp`, and **Noise again after silence**. WireGuard sends a
keepalive every 25 seconds, so a value of 25 or more never fires. The
endpoint's noise wins over the node's and the panel's
([[use/subscriptions#app-masks]]); **No noise from above** takes none from
them.

Only the Xray subscription carries the noise. The `.conf` file, WireGuard
links and sing-box and Clash apps have no place for it.

## OpenVPN and OpenConnect

An `openvpn-server` or `openconnect-server` endpoint authenticates each user
by their account name and password. Both serve TLS, so they take a
certificate like a TLS inbound: under **TLS certificate**, pick the node's
certificate, a stored certificate from [[use/certificates]], or the endpoint's
own.

The certificate fields show only while **TLS certificate** is set to the
endpoint's own certificate; the other TLS settings sit under it.

On an OpenVPN server, **Address (CIDR list)** is the pool user addresses come
from. **Push to clients** decides whether clients send all traffic through it
and which resolvers they use, and with **Control channel protection** a probe
without its key gets no answer; every user's file carries the matching key. On
OpenConnect the pool is **Client IP pool (CIDR)**, with **Pushed DNS servers**
and **Split-include routes**.

Settings under **+ Add setting** mostly start at the value the node already
uses without them, so adding one changes nothing until you edit it; the
exceptions are named on [[protocols/openvpn]].

An OpenVPN server in `tls` mode or an OpenConnect server with no user at all
is not started: the panel leaves it out of what it sends until a user belongs
to its template. A static-key OpenVPN server has no users and is started as it
is.

See [[protocols/openvpn]] for the options and for client apps.

## IKEv2, SSTP and MASQUE {#ikev2-sstp-masque}

An `ikev2-server` serves the VPN client built into Windows, macOS, iOS and
Android, an `sstp-server` serves Windows with no app, and a `masque-server`
serves sing-box apps 1.15 and later and Xray-based apps. They sign users in
like the OpenVPN server, take a certificate the same way, and a change to the
users reaches them without disconnecting anyone else. They need panel and node
v0.4.0. See [[protocols/ikev2-sstp]] for their fields, the files the panel
makes and how users set them up.

## Connecting out

An `openvpn-client` endpoint lists its **Servers**, tried in order until one
answers (or at random); each has its own port and network. Drag a server by
its handle to change the order. In `tls` mode it
takes a username and password, the server's CA certificate and, under
**Control channel protection**, the key the server's operator gives you. In
`static_key` mode it takes the static key, the cipher and its tunnel
addresses. Compression is offered for old servers that refuse to connect
without it, with a warning: on an encrypted tunnel it leaks what it carries.

An `openconnect` endpoint can answer a second factor with a **One-time
password** (TOTP or RSA SecurID), and extra login fields with **Login form
answers**, since nobody is at the node to type them. Certificates are pasted as
text; the form names no file on the node.

Nor does a node run a program for an endpoint. One that names a Cisco Secure
Desktop, GlobalProtect HIP or Pulse TNCC wrapper in its JSON (`csd`, `hip` or
`tncc` with a `wrapper_path`) is refused when it is saved, and an endpoint
stored with one before has the path left out on its way to the node. A server
that insists on such a check cannot be reached from a node.

## Cloudflare WARP {#warp}

A WARP endpoint sends traffic out through Cloudflare's network, so the
destination sees a Cloudflare address instead of the node's. It is useful for
sites that refuse your server's address. WARP was an outbound (type `masque`)
before panel and node v0.4.0; updating the panel moves every WARP outbound
here with its tag, its settings and its templates ([[reference/changelog]]).
A WARP endpoint is of type `masque-client` and names no server; the same type
with a **Server** filled in is a plain MASQUE client to that server.

1. Open **Core configs → Endpoints** and click **From a preset**.
2. Pick **Cloudflare WARP**. The ordinary form opens with the type
   `masque-client` and the tag `warp` filled in. Leave **Server** and the
   profile fields empty; a WARP+ key is the one exception
   ([WARP+](#warp-plus)).
3. Click **Save**, select it in a template's **Endpoints**, and write the
   routing rules that send traffic to `warp` yourself. The preset adds no
   rules.

There is no account to create. On its first start each node registers its own
WARP device with Cloudflare and keeps it, so no two nodes share one. That first
registration needs the node to reach Cloudflare's API. Where it cannot, set
**Profile detour** to an outbound that can reach it. **HTTP/2 mode** connects
to Cloudflare over TCP, for a network that blocks QUIC.

A profile filled in by hand (its id and token) names one WARP device, which a
node enrols on. On a template that two or more enabled nodes run, they would
all share that device, and the device keeps only the last node's key: one
node holds the tunnel and the others stop connecting. The panel saves such a
template but warns of it: its row on the Templates page shows **Check**, and
its editor names the endpoint ([[templates#checked-on-save]]). Leave the
profile empty and use a WARP+ key instead, or put each node on a template of
its own. The WARP key fields have no generate button: a made-up value is never
right there.

### WARP+ {#warp-plus}

A WARP+ key moves the nodes onto Cloudflare's paid WARP. Paste it in **WARP+
licence key** in the endpoint's form and save. Each node puts the key on the
WARP device it already has; no new device is registered.

- Every node is a device of its own, and a key covers only a few devices
  (five at the time of writing). Past that, Cloudflare refuses the key and the
  node stays on free WARP; the node's log says why.
- Clearing the field does not take the nodes back to free WARP. **Recreate
  profile** does, with a new device on each node.

## Importing endpoints {#import}

The **⋯** button (**Operations**) beside **Add** opens the import menu:

- **From a configuration file**: a WireGuard `.conf`, an OpenVPN `.ovpn`, an
  IKEv2 profile (strongSwan `.sswan` or Apple `.mobileconfig`) or a Windows
  `.ps1` that adds an SSTP or IKEv2 connection becomes an endpoint that
  connects out. Keys and certificates must be inside the file. A file without
  the username and password (a profile that asks for a sign-in, a `.sswan`
  without its password) takes them in the dialog. An IKEv2 profile that signs
  in with a certificate is not taken.
- **From NordVPN**: an access token from your Nord Account (NordVPN, then
  Manual setup), or the NordLynx private key itself. Pick a **Country**, then
  servers from NordVPN's live list, with their city, type and load; one
  conversion takes up to 200. **Dedicated IP** servers are left out, because
  each accepts only the account that bought its address. If you bought one,
  switch on **Show Dedicated IP servers**.
- **From PIA**: your PIA username and password, then servers from PIA's live
  list of regions. PIA registers a new key for each server you convert.

NordVPN and PIA servers become WireGuard endpoints. Click **Convert**, and
every endpoint is shown before anything is saved, with a tag you can change;
**Add** *n* then creates each one through the ordinary save, so every check a
save applies still applies. What did not convert is listed under
**Not converted**. The file, the token and the password are used for that one
request and are not stored; each endpoint carries its own key. The new
endpoints are on no template yet: add them to a template and write the routing
rules that use them.

### PureVPN {#purevpn}

PureVPN has no menu of its own here, but its OpenVPN files import as they are:

1. Download the files from [PureVPN's support site](https://support.purevpn.com/purevpn/openvpn-files) and unpack the
   archive. The `OpenVPN` folder holds two files per location, one for UDP and
   one for TCP; the name starts with the country, such as
   `nl2-auto-udp-qr.ovpn`.
2. In PureVPN's Member Area, open **Subscriptions** and note the VPN username
   and password shown there. They are not your account's email and password.
3. In the panel, choose **From a configuration file**, pick one `.ovpn` file and
   enter that username and password. Repeat for each location you want.
4. Add the endpoint to a template and write the routing rule that uses it.

Start with a UDP file, and take the TCP one if the node's network blocks UDP.
The files share one client certificate, valid until 29 May 2027: download new
files from PureVPN before then and import them again.

A PureVPN WireGuard file works differently: PureVPN makes it for one device, and
it expires if nothing connects with it within 30 minutes. The OpenVPN files have
no such limit, so use them for a node.

## Tailscale

A `tailscale` endpoint joins the node to a Tailscale network with an
**Auth key**; for a Headscale server, also set **Control server URL
(Headscale)**. It can **Advertise routes (CIDR list)**, **Advertise tags** or
**Advertise as exit node**, and can use another device as its
**Exit node**. It does not serve panel users; use it to reach a private
network from the node, or to send traffic out through one. Tailscale's SSH
server is refused when the endpoint is saved: nothing in a config starts a
program on a node.

The node keeps the endpoint's login in its cache directory, which a reinstall
keeps. If the cache is cleared, the endpoint logs in again with its auth key
as a new device, so use a reusable key (ephemeral or not); a one-off key that
was already used needs a new one. A new tag, auth key or control server also
starts a new login, as a new device.

To run the control server yourself, use the [[mesh|NX Mesh]] addon: it makes
this endpoint for you. A tailscale endpoint with no **Hostname** joins under
each node's own name. The node's row menu → **Tailnet** shows the node's
tailnet addresses and how it reaches each peer.

## App config files

WireGuard, OpenVPN, OpenConnect, IKEv2 and SSTP users import a file rather
than a link. The
panel builds one per user, per endpoint, node and node address:

| Endpoint | File | What it carries |
| --- | --- | --- |
| WireGuard | `.conf` | The user's own private key and address, and the server's public key and address |
| OpenVPN | `.ovpn` | The server's certificate, the user's name and password and, with control channel protection, its key — the server's one shared key, or with `tls_crypt_v2` the user's own — inline |
| OpenConnect | `.txt` | The server address and the user's name and password |
| IKEv2 | `.mobileconfig` (Apple), `.sswan` (strongSwan on Android), `.ps1` (Windows) | The server address, the user's name and password, and a self-signed certificate to trust; none when the ports are not 500 and 4500 ([[protocols/ikev2-sstp#ikev2]]) |
| SSTP | `.ps1` (Windows) | The same, for the SSTP client built into Windows ([[protocols/ikev2-sstp#sstp]]) |

Users find these files in two places:

- On their [[~subscription-page|subscription page]], grouped by protocol,
  each with the text, a copy button and a download button. WireGuard files
  also carry a QR code, which the WireGuard apps scan; the other protocols'
  apps scan none, so their files are a table. The IKEv2 files sit behind a
  choice of system, opened on the user's own.
- You can give them out from the user's row: **QR / Links** opens
  **Client apps**, with **Save file** for each, and a QR code for the WireGuard
  ones.

A MikroTik router takes its values from these files too
([[protocols/mikrotik]]).

A config file names one address, so there is one file for each of the node's
link addresses ([[nodes#link-addresses]]). The file on the first address keeps
its name; a file on another address has that address's label, or the address
itself, after it. Files users already saved keep the address they name; when
you change an address, send them a new one.

## An endpoint for one node only {#per-node-endpoints}

An endpoint reaches the nodes whose template selects it. For a WireGuard
client to an upstream network that only one server should use, give that node
a template of its own that selects it. See
[[templates#a-template-of-its-own]].

## Editing and deleting

For an endpoint your users connect to, the **Remark** is the name they see in
their app; the tag is shown when it is empty. It can hold variables
([[use/subscriptions#naming-the-entries]]). Templates and routing rules show it
beside the tag.

Edits reach every node that carries the endpoint. **Duplicate** opens
the form filled from one, under a new tag and listen port, and creates it when
you save. The panel refuses to delete an endpoint that
a routing rule or the final outbound of a template selecting it still names,
and lists those references.

## Related

- [[protocols/wireguard]], [[protocols/openvpn]], [[protocols/ikev2-sstp]]:
  protocol details.
- [[templates]]: how endpoints reach nodes and users.
- [[use/certificates]]: certificates for OpenVPN, OpenConnect, IKEv2, SSTP and
  MASQUE.
- [[use/subscriptions]]: the subscription page that offers the files.
