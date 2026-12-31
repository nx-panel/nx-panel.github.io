---
title: "Changelog"
description: "What changed in each release of the panel, the node and the official addons, and what to do when you update."
order: 7
tags: [reference]
---

# Changelog

The panel and the node have their own version numbers. **Update the panel
first, then the nodes** ([[start/update]]). Downloads and full notes are on
the releases pages of [the panel](https://github.com/nx-panel/panel/releases)
and [the node](https://github.com/nx-panel/node/releases).

## Panel

### Next version — not released yet {#panel-next}

- **A licensed panel must reach the licence service once after this update.**
  Until `license.nx-panel.org` has answered it, a licence issued, renewed or
  changed more than 14 days ago does not count and the panel runs on the free tier. With the
  service in reach this happens as the panel starts. If the server is behind a
  firewall, allow outbound HTTPS to that address before you update
  ([[use/licence#first-check-in]]).
- **The License page says when it is waiting.** **Last verified check-in** shows
  that the panel has not had its first answer yet, and a panel without one asks
  every minute instead of every six hours.
- **Release a licence before a move.** **Release the licence** on the old
  server's **License** page lets the new server take it at once, without the 72
  hours of silence, within two moves a year ([[use/licence#moving-to-a-new-server]]).
  Taking a released licence back on the same server does not count as one of the two.
- **Hysteria2 with port hopping reaches Xray apps in full.** The Xray JSON
  profile now carries such an inbound, and needs an Xray client 26.9.9 or later:
  an older one refuses the whole profile, so give its users the share links. A
  link with noise packets now works with port hopping too
  ([[protocols/hysteria2]]).
- **Upload paths.** **Core configs → Upload paths** sends the upload of an XHTTP
  inbound through a relay near your users, while the download comes straight from
  the exit node. The relay can be a node, with or without a tunnel, or any server
  that forwards a port. The panel sets up a relay node by itself and adds the entry
  to subscriptions, for Xray-based apps. See [[use/upload-paths]].
- **A warning for rules that name no account.** A template whose routing or DNS
  rule names an account that does not exist shows **Check**, with the names. The
  **Auth user** field is now a list of your accounts with a search box, and **Client** and
  **Preferred by** are lists too
  ([[use/routing#what-a-rule-can-match]]).
- **An account that ran out no longer reads Disabled.** It stays **Expired** or
  **Depleted** after the panel switches it off. **Disabled** is an account a person
  switched off, or one whose reseller's allowance ran out ([[use/users]]).
  In the API, `status=expired` and `status=limited` now return the accounts the
  panel switched off for that, and `status=disabled` no longer does: check scripts
  that filter by status, above all those that delete accounts.

### v0.4.2 — 28 December 2026 {#panel-v0-4-2}

Take a backup, update the panel first, then the nodes. Nodes on v0.4.1 keep
working with it. Shop v0.5.1 and the notifier v0.4.7 need this panel
version.

- **Automatic delete of long-expired users.** **Automatic delete…**, in the
  **⋯** menu of the users page, is a rule that once a day deletes the accounts of
  the groups you choose that expired more than 90 days ago, or as many as you
  set. It is off until you switch it on, and leaves the users of resellers out
  unless you include them. Every customer is told first, 3 days before by
  default, and a renewal calls the deletion off. Shop v0.5.1 and
  the notifier v0.4.7 pass the notice on: update the panel first, then the addons
  ([[use/user-operations#automatic-delete]]).
- **Switch the rule on last.** The panel only raises the notice. If no addon or
  webhook would receive it, the form says so, and the accounts are deleted all
  the same. Update the panel, update Shop or the notifier, approve its update on
  the **Addons** page, then switch the rule on. Only a main admin saves the
  rule, and an API token needs both `users:write` and `settings:write` for
  it.
- **An event before the deletion.** `user.deleting_soon` carries the date
  ([[reference/events]]). It is raised again, with a new date and the full
  notice, when the notice was taken back: the rule was switched off and on, the
  account left what the rule covers and came back, a backup was restored, or
  about two days or more passed between two daily runs. An addon of your own
  that asks for it needs this panel version: an older panel refuses a manifest
  that names an event it does not know.
- **Delete expired users by group.** The dialog of **Delete expired users…** can
  be limited to some groups
  ([[use/user-operations#delete-and-delete-expired-users]]).
- **Several groups in the users filter.** The list, the operations on the current
  filter and the CSV take them too. In the API, repeat `group`; a single one
  means what it did ([[use/users#search-filters-and-sort]]).
- **The licence contact form reads as a conversation.** Your messages stand on
  one side and the vendor's on the other, with the day said once above its
  messages. The note under the form says that the text also reaches the vendor
  over Telegram, so do not write passwords or keys in it
  ([[use/licence#contact]]).
- **Duplicate opens the form first.** On inbounds, outbounds and endpoints it
  opens a filled form under a new tag, and nothing is created until you save.
  Duplicating several ticked rows still creates the copies at once.
- **Remarks where you pick things.** Templates, routing rules, ingress routes
  and the users filter show an item's remark beside its tag, and the pickers
  search both. Outbounds and endpoints have a **Remark** now too, and the
  search box of all three pages finds it.
- **A remark can hold the link-name variables**, such as `{NODE_REMARK}`,
  filled in for each entry. An endpoint with a remark now goes by it in
  customers' apps; without one it keeps its tag
  ([[use/subscriptions#naming-the-entries]]).
- **Tunnels in the rule form.** A routing rule's **Outbound** lists your
  tunnels, so their tag no longer has to be typed
  ([[use/tunnels#where-the-relay-s-traffic-goes]]).
- **Show addresses.** The eye button on the dashboard and on the nodes, fronts
  and certificates pages shows every blurred address at once. Your browser
  remembers the choice.
- **Public IPs on the dashboard.** **Server system** shows the server's IPv4
  and IPv6 to main admins, and the node table has an **IP** column. A server
  with no public IPv4 of its own, behind NAT or in a container, asks a public
  "what is my IP" service, at most once a day after an answer
  ([[use/dashboard]]).
- **NordVPN server types.** The import list names each server's type, and
  leaves out **Dedicated IP** servers, which work only for the account that
  bought the address, unless you ask for them ([[use/endpoints#import]]).
- A tunnel you switched off reads **Disabled** in the **Health** column. It used
  to read **No links attached**, like a fault, and the page no longer measures
  it ([[use/tunnels#health]]).
- A node that refuses only an outbound, or a tunnel's peers, no longer makes the
  panel sync every node again each minute.
- After a licence change the panel sends the new limits to every node. A panel
  that restarted before this was finished now finishes it after the restart.
- A user whose UUID is all zeros now gets an MTProxy secret made from the
  account's name, the same in the link and on the node. MTProxy cannot use a key
  of zeros.
- `nx-panel config set user_auto_delete` applies within the hour, without a
  restart ([[reference/cli]]).
- **PostgreSQL over TLS with `sslmode=verify-ca`.** With no root certificate
  named, the server's certificate must now match its host name too, a security
  fix in the database driver. If the panel cannot connect after the update, name
  the server's root certificate with `sslrootcert`. Other connections are not
  affected.

### v0.4.1 — 25 December 2026 {#panel-v0-4-1}

Installs from the update button ([[use/panel-update]]). Take a backup, update
the panel first, then the nodes. Nodes on v0.4.0 keep working with it.

- **A MASQUE server reaches Xray-based apps.** Until now only sing-box apps got
  an entry for a `masque-server`. One that serves HTTP/3 is now in the Xray JSON
  profile too, and a `masque://` link goes with the share links and onto the
  subscription page. The app needs Xray 26.9.30 or later, such as v2rayNG 2.4;
  Throne reads the link as well. No standard defines the link, so try your app
  first ([[protocols/ikev2-sstp#masque]]).
- **A fresh renewal can start on first use.** `POST /api/v1/users/renew/{id}`
  with `fresh` takes `onFirstUse`: `true` starts the new period at the
  account's next connection, `false` starts it now and drops a plan length left
  from before. With `true` the length is given in `days`: `months` is refused,
  since a calendar month is not a fixed length. An account never used is
  lengthened, as before.
- **A plan can limit configs.** **Limit configs** is in the plan form too, and
  every account created from the plan starts with it, in a batch and from a
  reseller that sells plans only as well ([[use/plans]]). Accounts already
  created do not change. In the API it is the plan's `configFilter`, which wins
  over the one in the body of a create that names the plan.
- **Write to the vendor about your licence, and join the buyers' group.** The
  **License** page has **Contact about the licence**: the main admin writes
  there about activation, payment, a move or a clone verdict, and reads the
  answer on the same page. The form is for licence problems only; a fault of
  the panel or a feature request goes to GitHub issues. The licence key, the install's
  id, the server's hardware ID and the panel's version are sent with a
  message. **Buyers' Telegram group**, on the same page, gives an invitation
  link to a private group: the Telegram account given when the licence was
  bought gets in at once, and anybody else waits for the vendor's approval
  ([[use/licence#contact]], [[use/licence#buyers-group]]).
- **Tailnets.** The **Tailnet** drawer says what each state of a node on v0.4.1
  means, and hides the last handshake, which such a node no longer reports
  ([[addons/mesh]]).
- Reading an account's links no longer gives it a WireGuard key on a fleet
  without WireGuard.

### v0.4.0 — 23 December 2026 {#panel-v0-4-0}

Installs from the update button ([[use/panel-update]]). Node v0.4.0 comes with
it. Take a backup, update the panel first, then the nodes. A node still on
v0.3 keeps working for this release: the panel sends it the shape it reads. To
go back to v0.3, restore that backup, since the older panel does not read the
moved WARP rows.

- **A reseller no longer gets what is inside a template.** Until now
  `GET /api/v1/templates` answered a reseller, or a token bound to one, with
  the whole configuration of each template it may use, the inbounds' private
  keys and the outbounds' passwords among it. It now gets the template's name
  and remark. A token with `templates:read` and without `pool:read` gets the
  items' tags and types. Of the settings a reseller reads only the two its
  customers' links need. If you have a reseller who should not have seen those
  keys, replace the REALITY keys and the outbound credentials of its templates
  after the update; its users then refresh their subscriptions.
- **Cloudflare WARP is an endpoint.** On its first start the panel moves
  every WARP outbound (type `masque`) to the endpoint pool as type
  `masque-client`,
  with the same tag, settings and templates, so routing rules that name it
  keep working and each node keeps its WARP device. The outbound API refuses
  type `masque` from now on ([[endpoints#warp]], [[reference/api#own-warp]]).
- **TLS fragment is one choice.** An outbound's **Fragment ClientHello** and
  a routing rule's **TLS fragment** take `segment`, `disorder` (new) or
  `record`. Stored switches are rewritten to that choice; a node before
  v0.4.0 is sent the switches back, `disorder` as `segment`
  ([[outbounds]]).
- **New servers users connect to:** `ikev2-server` for the VPN client built
  into Windows, macOS, iOS and Android, with an Apple profile, a strongSwan
  profile and a Windows script per user; `sstp-server` for Windows with no
  app, with a Windows script; `masque-server` for sing-box apps 1.15 and
  later. A change to their users reaches the node without disconnecting
  anyone else ([[protocols/ikev2-sstp]]).
- **IKEv2 and SSTP out:** `ikev2-client` and `sstp-client` endpoints connect
  a node to an IKEv2/IPsec gateway or an SSTP server, typed in or imported
  from a `.sswan`, `.mobileconfig` or `.ps1`; a node before v0.4.0 is sent a
  block of the same tag ([[protocols/ikev2-sstp#connecting-out]]).
- **Endpoint tags by role:** routing offers a client endpoint only among the
  outbounds and a server endpoint only among the inbounds; WireGuard and
  Tailscale in both ([[endpoints#serving-users-or-connecting-out]]).
- **Endpoints on every node address:** an endpoint's subscription entries and
  app config files are made for each of the node's link addresses, as links
  are; the copy on the first address keeps its name
  ([[endpoints#app-config-files]]).
- **Subscription page by protocol and system:** config files come one block
  per protocol, with a QR code only for WireGuard, whose apps scan one; the
  list of apps and the IKEv2 files open on the user's own system. Themes get
  `.AppGroups` and `.Platform` ([[addons/sub-themes]]).
- **HTTP/2 and HTTP/3 on HTTP proxies:** an `http` inbound can serve them and
  an `http` outbound can use them, with their tuning fields
  ([[protocols/more#socks-http-and-mixed]], [[outbounds]]).
- **sing-box apps by version:** an app on 1.15 or later gets the newer shapes
  and the new servers' entries; older apps keep what they read
  ([[use/subscriptions#app-versions]]).
- A tun inbound loses its **Stack** field, which the node no longer reads.
  The base document for sing-box apps (**Subscription defaults**, [[use/subscriptions]]) drops a
  tun inbound's `stack` too, in the shipped default and in one you saved;
  the apps then use the stack they pick.
- Three more client-only rule items are refused on a template: DNS server
  address, DNS search domain and gateway MAC address.
- A node names a naive inbound whose certificate lasts longer than naive
  clients accept (200 days now, 100 from March 2027) among its warnings,
  with what to serve instead ([[protocols/naive]]).
- **Mux in Xray apps works.** The subscription page no longer tells users to
  turn **Mux** off: from node v0.4.0 it works over every proxy protocol an
  Xray app reaches; WireGuard entries fail with it in the app itself. A node
  still on v0.3 takes it over VLESS and VMess only
  ([[use/subscriptions#mux-in-xray-apps]]).
- **A renewal can start today.** `POST /api/v1/users/renew/{id}` takes
  `fresh`, with `volume` as the new cap: the period counts from now, the
  usage starts over, and `user.renewed` is sent once with the final date and
  traffic. NX Shop v0.5.0 uses it for its Fresh renewals
  ([[addons/shop#renewal-behaviour]]).
- **CPU alerts, and alerts for the panel's own server.** `node.cpu_high`
  when a node's CPU stays over the line for the minutes you set, and
  `panel.disk_high`, `panel.memory_high` and `panel.cpu_high` for the server
  the panel runs on, each with its `*_recovered`; the CPU figures of a node
  need node v0.4.0 ([[use/webhooks#host-alerts]]).
- **No control characters in a user's name or credentials.** The API answers a
  create or an edit that sets a user's name, or a text value of `config`, with
  a line break or another control character in it with a 400: both are written
  into the files VPN apps import. A user stored with one stays, and its other
  fields can still be edited.
- A Hysteria link carries the inbound's ALPN. An app on Hysteria 1 could not
  reach an inbound set to `h3` from its link.
- A routing or DNS rule that carries another action's option, such as a
  `reject` rule with an outbound, is refused on save, and one already stored is
  sent to the nodes without it. A template needs a name.
- An AI client that changes the configuration is told what the panel stored,
  also where that differs from what it sent ([[use/ai-clients]]).

### v0.3.2 — 16 December 2026 {#panel-v0-3-2}

Installs from the update button ([[use/panel-update]]). Nodes stay on v0.3.1.

- On an address with **Host must match the handshake**, a browser that reuses a connection for another name the certificate carries is told to reconnect (421 Misdirected Request) instead of getting a 404: an addon behind the panel's addresses, such as Shop, no longer disappears in Chrome after another tab opened the panel or another addon under the same certificate ([[use/ingress]]).

### v0.3.1 — 15 December 2026 {#panel-v0-3-1}

Installs from the update button ([[use/panel-update]]). Take a backup first,
then update the panel and, straight after it, every node: Reality Check's
answer changed between the two. A node on v0.3.0 has no Reality Check, and the
panel says it is too old. A node built from source before this release answers
the old way, and a scan through it can drop found sites that are not listed;
they come back on the next scan. Listed sites and Host pool sites are never
touched.

- **Reality Check:** REALITY targets near each node, found and checked from
  the node itself, then tested from your other nodes through a real REALITY
  connection. A node can have its own target, which an inbound can follow, and
  a Host pool for inbounds whose host is empty. Needs node v0.3.1
  ([[protocols/vless-reality#reality-check]]).
- **The report at start:** each time the panel starts, it sends one report to
  nx-panel.org, whether the update check is on or off. It carries the panel's
  version and platform, a checksum of its binary and the path it is installed
  at, and whether it holds a licence. nx-panel.org also records the address it
  came from and that address's country. The daily check now sends nothing
  about the panel. This is in clause 4 of the licence and on the install and
  update pages ([[start/install-panel#what-nx-panel-org-records]],
  [[start/update#what-nx-panel-org-records]]).
- **Switched-off accounts:** kept on their nodes, refused, for a week, so
  their apps' retries are counted as refused rather than as failed handshakes.
  Needs node v0.3.1 ([[use/users#disabling-and-enabling]]).
- **Messenger previews:** a link sent in a messenger and fetched for its
  preview gets the subscription page and no longer counts as an install
  ([[use/subscriptions#the-subscription-page]]); the device list shows each
  device's app ([[use/users#devices-and-addresses]]).
- **Renew:** on a user's row menu, adds days or calendar months and traffic
  and zeroes the usage in one step (#18); **Extend and gift** can zero the
  usage too ([[use/users#renewing-an-account]],
  [[use/user-operations#extend-and-gift]]).
- **Dates:** a dialog on the row menu with an account's timeline; an imported
  account keeps its creation date, and **Oldest first** and **Newest first**
  sort by it ([[use/users#live-connections]],
  [[use/users#search-filters-and-sort]]).
- **Xray apps:** the Xray subscription writes its outbounds in the flat form
  that Xray apps now need, and WireGuard entries carry the noise, with `exp`
  packets and a reset after silence ([[use/endpoints#app-noise]]).
- **Addons:** **Change settings** for an addon the panel installed
  ([[use/addons#changing-its-settings]]).
- Every table keeps its rows per page in the browser
  ([[use/index#how-list-pages-work]]); Persian is drawn in Vazirmatn, which
  the panel serves itself ([[addons/sub-themes#what-a-theme-is]]); high
  contrast reaches every component ([[use/index#theme-colour-and-density]]);
  Escape closes only the topmost dialog, and a user dialog closes while its
  request runs ([[use/index#how-dialogs-behave]]); amount fields send what was
  typed, such as 1.5 GB; dns-01 propagation is checked on the zone's own
  nameservers ([[use/certificates#acme-challenges]]); multipath TCP is off;
  updated dependencies and Go 1.27.5.

### v0.3.0 — 4 December 2026 {#panel-v0-3-0}

Installs from the update button ([[use/panel-update]]). Take a backup first,
and update the panel before the nodes: this panel works with nodes on v0.2.1,
and node v0.3.0 reports its tailnet. If a route rule in a template sets
`fallback_delay`, update that template's nodes straight after: this panel
sends it as a duration such as `300ms`, which a node on v0.2.1 refuses. NX
Mesh needs this panel.

- **AI clients:** an assistant — Claude in claude.ai or its apps, ChatGPT,
  Claude Code, Cursor, VS Code — can read and run the panel through MCP, as
  the account it is connected for and no more. It is off until a main admin
  turns it on under **Services → AI clients**; bulk operations and config
  changes are previewed first, and a config change can be undone for an hour
  ([[use/ai-clients]]).
- **Each node's tailnet:** the node's row menu → **Tailnet** shows its
  tailnet addresses and how it reaches each peer, and a Tailscale endpoint
  with no hostname joins under each node's name. The NX Mesh addon runs the
  control server ([[use/endpoints#tailscale]], [[addons/mesh]]).
- **Masks for Xray apps:** the fragment and noise Xray apps receive, set per
  inbound, per node and for the whole panel, and sent as `fm` in share links
  ([[use/subscriptions#app-masks]]).
- **Fronts:** no limit on how many you add or how many one inbound carries
  ([[use/fronting]]).
- **Resellers:** the form offers every domain a subscription route answers
  on, or only the domains of a route bound to that reseller
  ([[use/resellers#a-subscription-domain-per-reseller]]).
- **AnyTLS:** the padding scheme has a **Default** / **Random** / **Custom**
  switch ([[protocols/more#anytls]]).
- A route rule's fallback delay is a duration; saves through the API keep the
  editors' rules; editing a plan no longer drops its device limit and reset
  cycle; the API reference names the keys of NX's own protocols
  ([[reference/api#own-protocols]]).

### v0.2.1 — 25 November 2026 {#panel-v0-2-1}

Installs from the update button ([[use/panel-update]]). Take a backup first,
and update the panel before the nodes: this panel works with nodes on v0.2.0,
and node v0.2.1 counts paths more exactly. NX Insight v0.0.2 needs it.

- **Licence check:** the panel reads the licence service's answer, not only
  that it answered, so a refused contributor key is held as refused until the
  next check instead of shown as sent. The key goes with every licence check,
  and a panel whose licence is refused sends the free check-in too
  ([[use/licence#contributor-key]]).
- **Fronts:** with **Allow insecure** on, vless and trojan links carry
  `allowInsecure=1`, which current Xray based apps refuse to connect; the
  form, the front's row and its save now warn and name the inbounds affected
  ([[use/fronting]]).
- **Addons page:** **Edit** and **Open** stay on each row and the rest is in
  its menu; a signed addon's **Edit** holds its entry link
  ([[use/addons#the-registered-list]]).
- The path readout reads the templates' shapes through a one-minute cache;
  updated dependencies.

### v0.2.0 — 23 November 2026 {#panel-v0-2-0}

Installs from the update button ([[use/panel-update]]). Take a backup first,
and update the panel before the nodes: this panel works with nodes on v0.1.2,
which only lack the path counting below, and node v0.2.0 works with an older
panel. Nothing changes until an addon that reads path data is installed.

- **Path telemetry, for addons:** nodes on v0.2.0 can count how client
  connections fare, per inbound and per client network — accepted,
  authenticated, failed and how, or cut short soon after they began; on Linux
  also round-trip time and retransmissions — and tunnel links, WireGuard
  peers, OpenConnect and OpenVPN clients. It is off until an addon holds a
  token with the new `telemetry:read` scope, and the panel never stores a
  client address or network ([[use/tokens#scopes]]). Measured on Linux: no
  measurable slowdown.
- **Best link first:** an addon holding `telemetry:write` can order every
  subscription's links by the user's network, so a link that works from there
  comes first.
- **Contributor key:** an addon that shares path data with NX registers a key;
  the **License** page shows it, and nothing is sent while none is registered
  ([[use/licence#contributor-key]]).
- Through the API, a user or admin name already taken answers 409 in the
  panel's words; the login page takes a signed-in admin to the dashboard;
  updated dependencies.

### v0.1.2 — 12 November 2026 {#panel-v0-1-2}

Installs from the update button ([[use/panel-update]]). Take a backup first,
and update the panel before the nodes: this panel works with nodes on v0.1.1,
and node v0.1.2 brings OpenConnect DTLS back and the WARP+ licence key. A node
from before refuses a WARP outbound that carries a key, so update the nodes
before you set one. **Over HTTPS, everyone logs in once more** after the
update, because the login cookie changed ([[how/security#sessions]]).

- **Signed releases:** from this release on, the update button installs only
  releases NX has signed, and checks the signature before it takes a backup.
  A release published but not signed yet is shown as available and refused
  (*not signed yet*), and the panel is left untouched
  ([[use/panel-update#only-signed-releases]]).
- **The daily release check asks nx-panel.org first**. Without an answer it asks
  GitHub.
- **Import outbounds and endpoints:** paste share links to get outbounds; drop
  a WireGuard `.conf` or an `.ovpn` to get an endpoint; or sign in to NordVPN or
  PIA and pick servers from their live list to get WireGuard endpoints. Every
  row is shown before anything is saved, and credentials are not stored
  ([[use/outbounds#import]], [[use/endpoints#import]]).
- **ShadowTLS** serves through a detour set in the inbound's
  **Listen options** ([[protocols/more#shadowtls]]); **Shadowsocks 2022** keys
  fit their method, and a key of the wrong length is refused
  ([[protocols/shadowsocks]]); **MTProxy** has a FakeTLS site per inbound, and
  users get a Telegram link ([[protocols/more#mtproxy]]).
- **Add or remove a template on many users** at once, from the selection menu
  or on the current filter ([[use/user-operations#add-or-remove-a-template]]).
- **An inbound's place in subscriptions** is set by an order number on its
  Basic tab ([[use/inbounds#client-settings]]).
- **Usage by month, and as CSV**, for a node's per-user usage and a user's
  usage by node; per-user traffic older than 30 days is kept per day
  ([[use/nodes#stats-health-history-and-uptime]]).
- **Config files keep their extension** on Safari and Chrome on Android, which
  saved a `.conf` or an `.ovpn` as `.conf.txt` or `.ovpn.txt`
  ([[addons/sub-themes]]).
- **WARP:** a **WARP+ licence key** on a WARP outbound (needs node v0.1.2); a
  template whose WARP outbound names one profile on two or more nodes is
  warned of; no generate button on the WARP key fields
  ([[use/endpoints#warp]]).
- **OpenVPN:** sing-box subscriptions pin the server certificate's name, as
  the `.ovpn` does, and a certificate with no name is pinned by its
  fingerprint, so users download their file again after a renewal
  ([[protocols/openvpn]]).
- **Safer by default:** the panel refuses writes sent by a page on another
  origin, and over HTTPS the login cookie is `Secure`, bound to its route's
  path and `SameSite=Strict`; changing a route's prefix signs everyone out
  there ([[how/security#sessions]]). Nothing in a config can start a program
  on a node: OpenConnect's wrapper paths, Tor's executable path, extra
  arguments and plugins, and Tailscale's SSH server are refused on save
  ([[use/endpoints#connecting-out]]). A template that selects one tag twice is
  refused, and so is an update that drops a row its routing still names
  ([[use/templates#checked-on-save]]).
- A weekly reset anchored on Sunday stays on Sunday. Accounts and plans
  created with a Sunday anchor before were stored with Monday; check them
  ([[use/users#reset-cycles]]).
- Node health history is folded again on panels with a long history, and an
  outbound check through a server that never answers says *timed out*.
- Built with Go 1.27.4, which fixes a security issue in its HTTP library.

### v0.1.1 — 5 November 2026 {#panel-v0-1-1}

Installs from the update button ([[use/panel-update]]). Take a backup first,
and update the panel before the nodes: this panel works with nodes on v0.1.0,
and node v0.1.1 is needed only for the new certificate features on a node.

- **OpenVPN:** `.ovpn` files now verify in OpenVPN Connect, with a Let's Encrypt
  certificate and with the panel's self-signed one. **Users download their file
  again** ([[protocols/openvpn]]).
- **Tunnel addresses:** each origin of a tunnel can choose the addresses it
  dials, in failover order, including the node's management address, and
  **Node addresses for tunnels** on the Tunnels page sets them per node. Editing
  a node's addresses resyncs its tunnels at once
  ([[use/tunnels#which-addresses-are-dialed]]).
- **Tunnel status** is drawn as a diagram of the relay, the origins and the
  addresses between them, coloured by what each side reports, and a tunnel's
  usage graph shows only its own ends ([[use/tunnels]]).
- **Verify peer cert by name** in a certificate's or an inbound's client
  settings: names Xray apps check the server's certificate against instead of
  the SNI, so a link can send another SNI and still verify an ACME certificate
  without a pin. Links carry it as `vcn`; sing-box and Clash apps have no such
  option ([[use/inbounds#client-settings]]).
- **Certificates:** dns-01 gains ArvanCloud, Selectel, Tencent Cloud (DNSPod)
  and Huawei Cloud. Names are checked before the authority is asked, and a
  wildcard over http-01 or tls-alpn-01 is refused at once. A node's ingress
  inbound answers tls-alpn-01 on its own port, so the inbound keeps serving
  while a certificate is issued
  ([[use/certificates#checked-before-the-authority-is-asked]]).
- **Hysteria2 gecko obfuscation:** **Obfs type** offers *gecko* beside
  *salamander*; it also splits the opening handshake into randomly sized,
  padded pieces. Only newer apps speak it, so add a gecko inbound beside the
  salamander one. Xray subscriptions now carry obfuscated Hysteria2 entries
  ([[protocols/hysteria2#obfuscation]]).
- **Theme catalogue:** **Settings → Subscriptions → Catalogue** installs,
  updates and removes subscription page themes from the public catalogue. In
  Docker, `./sub-themes` must be mounted writable
  ([[use/subscriptions#theme-catalogue]]).
- **Resellers:** spent traffic stays spent. Deleting an account or handing it to
  another owner no longer gives a reseller its traffic back; the upgrade keeps
  every reseller's current figure ([[use/resellers#traffic-allowance]]).
- **WireGuard:** the node's warnings say when an endpoint's range has no room
  for an account, and new WireGuard, OpenVPN and OpenConnect endpoints start at
  a /16 ([[protocols/wireguard]]).
- **The free tier** serves 50 users and 2 nodes ([[use/licence#the-free-tier]]).
- A Hysteria2 or Hysteria link to a self-signed certificate carries
  `insecure=1` beside the pin, so the official Hysteria app connects; the pin
  is still checked ([[use/certificates#pins-in-links]]).
- An error the panel did not explain now says whether no answer came or the
  answer was not the panel's own.

### v0.1.0 — 30 October 2026 {#panel-v0-1-0}

The move to the NX name. **The update button cannot install this release**: it
fails on purpose and changes nothing. Run the new install script once, as
root, on the panel's server; it moves the existing install, keeping admins,
users, nodes, templates and settings, and puts the old install back if a step
fails ([[start/move-to-nx]]).

- **Before you update:** take a backup and keep it, because older backup
  archives cannot be restored into this version. Do not go back to an older
  version over this one. Update the panel first, then the nodes.
- **The move:** the panel lives in `/opt/nx-panel` and `/var/opt/nx-panel` and
  runs as `nx-panel`; environment variables are `NX_*`; everyone is logged out
  once. Nodes and addons show *Needs migration* until you update them from the
  Nodes and Addons pages. Users download their OpenVPN profile or their
  subscription again; tunnels reconnect by themselves; the licence carries over.
- **Addresses:** **Settings → Addresses** replaces the address settings of the
  General page. The panel can listen on several ports, each with its own TLS,
  and choose per host and path what it serves: the panel, subscriptions, the
  API, a static site, a redirect, a fixed answer or another program behind it.
  A change applies at once and is put back unless confirmed within two minutes
  ([[use/ingress]]).
- **A node's own configuration is gone.** A node no longer carries outbounds,
  endpoints or routing of its own; a server that needs something different gets
  a template of its own. The upgrade makes those copies by itself, so each node
  serves what it served before ([[use/templates]]).
- **Limit configs** on a user serves the account only on the inbounds and
  endpoints that match its rules: by protocol, tag, TLS or transport
  ([[use/users]]).
- **Nodes page:** **Test outbounds** measures each outbound the node runs, and
  **Usage graph** opens the node's traffic over time.
- **Interface:** ordered lists are reordered by dragging or from the keyboard,
  hints beside each field's label, a routing rule's inbound picked from the
  template's own inbounds.

### v0.0.6 — 25 October 2026 {#panel-v0-0-6}

**Update the panel before your nodes**: node v0.0.6 refuses a configuration
with a route rule using the `direct` action. This panel works with nodes on
v0.0.3 to v0.0.6.

- **Route rules with the `direct` action are removed.** The action never did
  anything: a rule using it matched, and routing went on to the next rule. The
  panel no longer offers it and removes the stored ones on its first start, so
  routing does not change. To send traffic out directly, use the action
  **route** with the `direct` outbound ([[use/routing]]).
- Built with Go 1.27.3, which fixes a security issue in certificate
  verification; interface libraries updated.

### v0.0.5 — 17 October 2026 {#panel-v0-0-5}

Panel and nodes can be updated in either order; this panel works with nodes on
v0.0.3 and v0.0.4.

- **Resellers limited to chosen templates.** Turn on **Only chosen templates**
  on the admin and pick the **Allowed templates**: its users are put only on
  those templates and reach only their nodes. Removing a template takes the
  users off it as soon as you save, with no node restarts ([[use/resellers]]).
- **OpenVPN and OpenConnect endpoints:** the forms cover routes, DNS servers
  and ping timers pushed to clients, control channel protection (`tls_auth`,
  `tls_crypt`, `tls_crypt_v2`, with a client key per user), a list of servers
  for an OpenVPN client, and a one-time-password secret for OpenConnect
  clients ([[use/endpoints]]).
- **Cloudflare WARP preset** for outbounds: each node registers its own WARP
  device on first start, so nothing is typed and no account is shared between
  nodes ([[use/outbounds]]).
- **Nodes:** warnings no longer list items the panel has since removed;
  installing after a port change moves the node to the new port; the install
  button saves the node first.
- The Docker image runs on Alpine 3.24.

### v0.0.4 — 14 October 2026 {#panel-v0-0-4}

Panel and nodes can be updated in either order. Node v0.0.4 has an important
crash fix, so update your nodes too. A port in a subscription domain setting
(`sub.example.com:2095`) is removed on upgrade; links take the port the panel
listens on.

- **Users and owners:** every admin and operator sees every user; an operator
  owns the users it creates, and the users page opens on **My users only**. A
  main admin can hand users to another operator or reseller, one at a time or
  for a selection ([[use/users]]).
- **Nodes:** a node is marked disconnected only after two missed heartbeats in
  a row; the node install command works with the panel's self-signed
  certificate; a node with no name, a scheme or port in its address, or a port
  outside 1–65535 is refused.
- **Subscriptions:** a Persian subscription page shows dates in the Solar Hijri
  calendar and numbers in Persian digits.
- **Interface:** date fields use your language's calendar; after you change the
  panel's address, port, base path or HTTPS, the restart sends your browser to
  the new address; the help button on each page opens that page in this
  documentation; rule sets get a **From a preset** button.

### v0.0.3 — 9 October 2026 {#panel-v0-0-3}

Update the panel first, then your nodes: nodes on v0.0.3 expect this panel.
This panel still works with older nodes, but live configuration changes and
clean quota cut-offs need nodes on v0.0.3.

- **Changes reach nodes without restarts.** Editing a template, routing, DNS or
  rule sets is applied to a running node; it restarts only when it must
  ([[how/config-sync]]).
- **Rule sets come from the panel.** The panel downloads every list and sends
  it to the nodes, so one unreachable list can no longer stop a node.
- **Warnings instead of failures.** Items a node cannot run are listed on the
  node and the rest keeps working; accounts missing the credential an inbound
  needs are left out of that inbound with a warning.
- **A node you switch off stops serving**, and deleting a node stops it too.
- **Addons on the panel's own server**, without SSH, with an HTTPS certificate
  the panel issues ([[addons/directory]]).
- **Subscriptions** load and connect on current Xray-based apps and sing-box
  apps; options that only matter to client apps are no longer offered on the
  server side; VLESS Encryption on outbounds.
- **Interface:** a getting-started card on the dashboard, addresses blurred
  until you hover them, a notice when a node is behind the newest node release.

### v0.0.2 — 5 October 2026 {#panel-v0-0-2}

- **Services menu:** Telegram and email notices for admins, delivery logs,
  backup destinations (S3-compatible, SFTP, Telegram) and single sign-on
  (Google, Microsoft, GitHub, GitLab, Keycloak, Authentik, Okta, Auth0, any
  OpenID Connect or OAuth 2.0 provider). Webhooks moved under Services.
- **Addons:** browse the [addon directory](https://addons.nx-panel.org),
  install with a claim code or over SSH, suspend, watch health, approve an
  update only when it asks for more.
- **Route test:** ask a node which rule and outbound a connection would take.
- **Users and resellers:** an account an admin switches off stays off; an
  expired reseller can no longer use the panel; new routes to read, patch and
  renew one user; a `public_address` setting for links.
- **Interface:** a menu that can be pinned, a second built-in subscription page
  theme (amber).
- **Security:** the panel can no longer be framed by another site.
- **Removed:** the rule-set download mirror and its setting (nodes get rule
  sets by push, so update nodes to v0.0.2 as well), the old `/module/*` API,
  and the per-addon user and admin tables.

### v0.0.1 — 27 September 2026 {#panel-v0-0-1}

The first stable release. From this release on, the panel updates itself from
its **Update** page ([[use/panel-update]]).

## Node

### v0.4.2 — 28 December 2026 {#node-v0-4-2}

Update the panel first, then the nodes ([[start/update]]).

- **MTProxy fixes.** The node could crash when a client left in the middle of
  the handshake. A user sync could stay stuck, and a removed user could still
  be served. Memory grew while a client read slowly. One user with an invalid
  secret took the whole inbound down: that user is now left out alone and named
  in a warning. The last bytes Telegram sent before it closed a connection are
  now delivered: the client has up to 10 seconds to take them.
- **MTProxy: `doppelganger_urls` and `auto_update` now do something.** Both are
  off unless you set them, and until now neither ever made a request. If you had
  set them, your node sends this traffic for the first time after the update:
  it fetches the pages of **Doppelganger URLs**, and with `auto_update` it reads
  Telegram's list of server addresses from `core.telegram.org`. To stop it,
  empty **Doppelganger URLs** and remove `auto_update` on the inbound's JSON tab
  ([[protocols/more#mtproxy]]).
- **Port hopping works over IPv4 again.** A Hysteria or Hysteria2 inbound with
  a hop range on the default listen address, `::`, never saw a client that
  came over IPv4, on the main port or on the hop ports.
- **Multiplexed clients keep working when an inbound's settings change.** A
  client that kept one connection open for many requests, with the multiplexing
  of sing-box apps, what Xray-based clients call Mux, or AnyTLS, had every new
  request refused until it reconnected. Its new requests are now admitted by the
  inbound's current users.
- **A removed user is disconnected at once, also when the inbound's settings
  changed in the same save.** The same holds for a user whose password or UUID
  changed. Until now this happened only when the users alone changed. Everybody
  else stays connected. A user who is still on a WireGuard, OpenVPN,
  OpenConnect, IKEv2, SSTP or MASQUE endpoint keeps those sessions. On
  Hysteria, Hysteria2 and TUIC a changed inbound still reconnects every client,
  as before.
- **Credentials stay out of the log.** Hysteria, TUIC, VLESS and OpenConnect no
  longer write a password, a UUID or an auth string to the node's log.
- The node reports its public IPs, for the panel's dashboard.
- **Path telemetry counts more inbounds**, for [[addons/insight|NX Insight]]:
  Hysteria, Hysteria2, TUIC, MTProxy, TrustTunnel, naive, ShadowTLS, Mieru over
  TCP, and the socks, http and mixed inbounds now report each client connection
  as accepted, authenticated or failed. Not counted yet: Mieru over UDP, and
  naive and http over HTTP/3 ([[addons/insight#what-it-needs]]).

### v0.4.1 — 25 December 2026 {#node-v0-4-1}

A newer core release. Update the panel to v0.4.1 first ([[start/update]]).

- **MASQUE client:** the context ID option has a new name,
  `disable_capsule_context_id`; the old one, `capsule_include_context_id`, is
  still read.
- **The Docker image starts on ARM (arm64) servers.** The arm64 images
  published so far ended at once with `/app/nx-node: not found`. The amd64
  image and the script install were not affected.
- **Naive outbounds work in the Docker image.** The image carried a library its
  base system could not load, so the node skipped every naive outbound with a
  warning. Naive inbounds and the script install were not affected.
- **New engines for WireGuard and Tailscale.** A Tailscale login carries over:
  the node keeps its device and its addresses in the tailnet. A tailnet without
  a relay, such as one made with NX Mesh, reads as running once the node has
  joined, where it stayed at starting. The node no longer reports when a peer
  last shook hands ([[addons/mesh]]).

### v0.4.0 — 23 December 2026 {#node-v0-4-0}

A new core release. Update the panel to v0.4.0 first ([[start/update]]).

- **HTTP, Mixed and Naive inbounds take the client's address from the
  connection.** Until now they believed an `X-Forwarded-For` header, which any
  client can write, so an account could pass its address limit under a false
  address. If such an inbound of yours is behind your own proxy or a CDN, all
  its users now count as that proxy's address: check their **Address limit**
  before you update ([[how/accounting#the-address-limit]]).
- WireGuard, OpenVPN and OpenConnect run on a lighter network stack inside
  the node.
- WARP is a `masque-client` endpoint, on the core's own MASQUE client, which
  with a server named is a plain MASQUE client; a panel
  still on v0.3 can send the old `masque` outbound for this release. The node
  keeps its WARP device across the update.
- Obfuscated hysteria and hysteria2 inbounds (salamander, gecko, XPlus) keep
  their obfuscation on the new QUIC stack.
- Half-closed connections out of an endpoint are still closed after 30
  seconds of silence.
- Serves `ikev2-server`, `sstp-server` and `masque-server` endpoints, whose
  users change without a restart: the others stay connected, and a removed
  user is disconnected at once.
- Connects out through `ikev2-client` and `sstp-client` endpoints.
- HTTP/2 and HTTP/3 on `http` inbounds and outbounds.
- Xray apps with **Mux** on connect over Trojan, Shadowsocks, SOCKS and HTTP
  too, TCP and UDP, not only over VLESS and VMess. Each connection inside is
  routed, counted and limited as the user's own, and a user removed from the
  inbound opens nothing more over a Mux connection that is still up.
- **Routing rules on a sniffed domain or protocol now hold for Trojan and VMess
  over WebSocket and gRPC.** Until now a `sniff` rule read nothing on these
  connections, so a rule that blocks or reroutes a domain or a protocol passed
  over any connection that arrived with an address alone. Look through your
  rules before you update: users on these transports may find a site blocked,
  or going out another way, for the first time ([[use/routing]]).
- With a `sniff` rule, services whose server speaks first, such as SSH and
  SMTP, are reachable over TrustTunnel, multiplexed Sudoku, and Trojan and
  VMess over XHTTP.
- **The end of a download reaches the app at once.** When a website or server
  closed the connection first, an app on Shadowsocks, on VMess, on Trojan over
  WebSocket or XHTTP, or on any protocol over gRPC waited 30 seconds or longer
  before it saw the end. The same held for Sudoku in `stream` and `poll` mode,
  whose client also went on asking the node without a pause.
- **A user cut off on gRPC is disconnected.** An account that was removed,
  switched off or out of traffic kept a connection it already had over gRPC,
  and went on using it.
- A speed limit no longer cuts an upload when the other side has finished
  sending, and a SOCKS app with one is told when its destination cannot be
  reached.
- UDP works over a Sudoku outbound with multiplex on.
- Reports the server's CPU use to the panel, for its CPU alert
  ([[use/webhooks#host-alerts]]).
- **Sudoku in `stream` and `poll` mode:** a long download is no longer cut after
  30 seconds or 2 minutes, a slow destination no longer ends an upload, a
  proxy's passing error no longer ends the tunnel, and mihomo 1.19.31 and later
  connect, with `multiplex` off or on but not `auto`. Its replay protection
  uses a bounded amount of memory.
- Uploads over mKCP no longer stall, an upload over XHTTP that ends in a close
  arrives whole, and an XHTTP outbound with ALPN `http/1.1` uses TLS.

### v0.3.1 — 15 December 2026 {#node-v0-3-1}

**Update the panel to v0.3.1 first**, then every node straight after:
Reality Check's answer changed between the two, and a node built from source
before this release can make a scan drop found sites that are not listed
until the next scan. Until a node is on v0.3.1, a switched-off account is
taken off it at once, as before.

- **Reality Check:** the node finds sites near its own addresses and checks
  each one from its own network, keeping nothing; its answer says how a run
  ended, so a run cut short removes nothing
  ([[protocols/vless-reality#reality-check]]).
- **Switched-off accounts:** refused for a week and counted apart from failed
  handshakes ([[use/users#disabling-and-enabling]], [[addons/insight]]).
- **Half-closed connections** close after 30 seconds of silence, instead of
  piling up when a peer never finishes closing (#19).
- **Fixes:** a second GET on a live XHTTP session is refused; a client feeding
  QUIC fragments can no longer hold a connection in sniffing; UDP sessions'
  queues are bounded; multipath TCP is off on every listener; dns-01
  propagation is checked on the zone's own nameservers
  ([[use/certificates#acme-challenges]]).
- Updated dependencies and Go 1.27.5.

### v0.3.0 — 4 December 2026 {#node-v0-3-0}

**Update the panel to v0.3.0 first**, then each node from the Nodes page. A
node on v0.2.1 keeps working with it, without the tailnet report. If a route
rule in a template sets `fallback_delay`, update the panel and its nodes in
one go: a node on v0.2.1 refuses the duration the new panel sends.

- **Each node reports its tailnet:** for every Tailscale endpoint, its
  addresses and how each peer is reached, directly or through a relay. The
  panel shows it under the node's **Tailnet**, and NX Mesh uses it to let one
  node dial another ([[use/endpoints#tailscale]], [[addons/mesh]]).
- **Inbound fixes:** Hysteria pacing and obfuscated Hysteria 2 packets;
  header and handshake limits on HTTP, mixed, WebSocket, HTTPUpgrade and
  ShadowTLS; multiplexing with VMess and VLESS; Shadowsocks UDP.
- **OpenVPN:** renegotiation, the `tls-cipher` and `tls-groups` names, the
  Netscape certificate type and static-key mode.
- **Outbounds and DNS:** a failed REALITY verification no longer holds up the
  dial, and DNS over TCP or TLS no longer stalls on a dead connection.
- Updated dependencies.

### v0.2.1 — 25 November 2026 {#node-v0-2-1}

**Update the panel to v0.2.1 first**, then each node from the Nodes page. A
node on v0.2.0 keeps working with it.

- **Path counting is more exact:** a connection counts at most one failure,
  and nothing while counting is off. OpenConnect counts a login once its
  cookie is issued and closes a refused tunnel; OpenVPN keeps its UDP
  sessions in a share of their own; WireGuard leaves out what happened while
  counting was off.
- Updated dependencies, among them `mieru` v3.40.0.

### v0.2.0 — 23 November 2026 {#node-v0-2-0}

**Update the panel to v0.2.0 first**, then each node from the Nodes page. A
node on v0.1.2 keeps working with it, without the path counting.

- **Failed handshakes look like a real server's.** A TLS inbound closes a
  failed handshake as a stock HTTPS server does instead of resetting it, and
  every other protocol keeps reading until the prober gives up instead of
  closing after a fixed number of bytes or on the first one. XHTTP,
  HTTPUpgrade and TrustTunnel over TLS no longer hang after a failed
  handshake. Authenticated connections behave as before.
- **Path counting**, off until the panel asks: connections per inbound and
  client network, replayed handshakes, tunnel links, WireGuard peers,
  OpenConnect clients and OpenVPN sessions, in bounded memory, and none while
  off. The node never acts on what it counts.
- Updated dependencies, among them `pion/dtls` v3.1.16; OpenConnect DTLS
  resumes as before.

### v0.1.2 — 12 November 2026 {#node-v0-1-2}

**Update the panel to v0.1.2 first**, then each node from the Nodes page. A
node on v0.1.1 keeps working with it, without OpenConnect DTLS and the WARP+
licence key.

- **OpenConnect DTLS connects again.** DTLS sessions resume, a client that
  leaves without saying so is noticed after 30 seconds, an idle one is dropped
  after 70, and a failed handshake is logged as a warning naming the user
  ([[protocols/openvpn#openconnect]]).
- **WARP+ licence key**, put on the node's own WARP device without
  registering a new one; a refused key is logged with Cloudflare's reason and
  the node stays on free WARP. A WARP outbound that names an existing profile
  by id and token now enrols ([[use/endpoints#warp-plus]]).
- **Nothing in a config can start a program:** the node refuses a
  configuration with OpenConnect's wrapper paths, Tor's executable path, extra
  arguments and plugins, or Tailscale's SSH server, naming the option.
- A Tor outbound's data directory and a log file named in the core settings
  are kept in the node's `cache/` directory
  ([[reference/files-and-ports#node-files]]).
- An outbound check has its full time on the node, so a server that never
  answers reads *timed out*.
- Built with Go 1.27.4, which fixes a security issue in its HTTP library.

### v0.1.1 — 5 November 2026 {#node-v0-1-1}

**Update the panel to v0.1.1 first.** A node on v0.1.0 keeps working with it.

- **OpenConnect clients stay connected.** Each packet now goes out in one TLS
  record; before, every client built on libopenconnect dropped the session
  right after connecting. DTLS does not connect yet, so traffic runs over TLS.
- The ingress inbound answers the tls-alpn-01 challenge on the port it holds,
  so the node issues and renews a certificate while the inbound keeps serving.
- dns-01 gains ArvanCloud, Selectel, Tencent Cloud (DNSPod) and Huawei Cloud.
- Fixes a crash in the tls-alpn-01 path.

### v0.1.0 — 30 October 2026 {#node-v0-1-0}

The move to the NX name. **Update the panel to v0.1.0 first**, then update each
node from the Nodes page, where it shows *Needs migration*, or run the install
command shown there on the node ([[start/move-to-nx]]).

- The node lives in `/opt/nx-node` and `/var/opt/nx-node` and runs as `nx-node`
  (`ghcr.io/nx-panel/node` for Docker). The install script moves a node
  installed under the old name, by script or in Docker, keeping its address and
  certificates, and puts the old node back if a step fails.
- Environment variables are `NX_*` (`NX_STATE_DIR`, `NX_NODE_LISTEN`, …).
- The protocols and features are those of v0.0.6.

### v0.0.6 — 25 October 2026 {#node-v0-0-6}

**Update the panel to v0.0.6 first**: this node refuses a whole configuration
with a route rule using the `direct` action, and older panels can still send
one.

- **urltest outbounds work.** The node picks the fastest member and switches
  when one fails; before, an outbound of this type stopped the whole
  configuration from starting.
- **QUIC and UDP sessions stay up on large packets**: Hysteria, Hysteria2 and
  TUIC sessions, and UDP relayed by other protocols, no longer close when a
  packet is too large for the network path.
- Tested with current Xray-based and sing-box apps on every protocol and
  transport.
- Built with Go 1.27.3, which fixes a security issue in certificate
  verification.

### v0.0.5 — 17 October 2026 {#node-v0-0-5}

No panel update is needed. In Docker with a Tailscale endpoint, keep
`/app/cache` on host storage, as the shipped `docker-compose.yml` does.

- **MikroTik (RouterOS) clients connect to the OpenVPN server.**
- **Tailscale endpoints keep their device** across restarts and new
  containers, and a one-off auth key stays logged in after it is spent.
- **Start warnings clear themselves** as soon as the panel adds, fixes or
  removes the item.
- The Docker image runs on Alpine 3.24.

### v0.0.4 — 14 October 2026 {#node-v0-0-4}

No panel update is needed. **Do not skip this one**: a crafted QUIC packet
could crash the whole node when a routing rule sniffs traffic, such as the
torrent-blocking preset.

- More input-validation fixes: a size cap on HTTP transport requests, the gRPC
  frame length check, a Trojan multiplex memory leak, a race in multi-user
  Shadowsocks.
- Changing an outbound updates the detours, selectors, URL tests and DNS
  servers that use it.
- Removed inbounds really stop serving: connected clients are cut off.
- Removing an OpenConnect endpoint while a client is connected no longer
  freezes the node; a refused configuration leaves nothing running.
- UDP fixes for Hysteria, Hysteria 2 and TUIC.

### v0.0.3 — 9 October 2026 {#node-v0-0-3}

- Routing, DNS, logging and rule-set changes apply without dropping
  connections.
- A refused configuration leaves the previous one running; items the node
  cannot run are reported as warnings.
- Adding or removing users on OpenVPN, OpenConnect, SOCKS, HTTP, mixed and
  naive inbounds no longer touches other users' connections.
- A node serves only while its panel is reachable: switched off in the panel,
  it stops; with the panel unreachable for three minutes, it stops until the
  connection returns ([[how/node-lifecycle]]).
- VLESS, VMess and Trojan outbounds can use XHTTP and mKCP; VLESS Encryption on
  outbounds.
- Faster transfers for Shadowsocks, VMess, Trojan and gRPC.

### v0.0.2 — 4 October 2026 {#node-v0-0-2}

Rule sets arrive from the panel by push. Pair it with panel v0.0.2 or later.

### v0.0.1 — 25 September 2026 {#node-v0-0-1}

The first stable release, paired with panel v0.0.1. Nodes are installed and
updated from the panel ([[start/add-node]]).

## Addons and tools

| Release | Date | Notes |
|---|---|---|
| NX Mesh v0.1.1 | 15 December 2026 | Package updates, among them Tailscale 1.106.5; the admin has its own icon and serves its Persian font; multipath TCP is off; Go 1.27.5 ([[addons/mesh]]) |
| NX Mesh v0.1.0 | 3 December 2026 | First release, free and open source; needs panel v0.3.0, and nodes v0.3.0 for the **Tailnet** drawer ([[addons/mesh]]) |
| NX Insight v0.0.8 | 28 December 2026 | A theme that follows the system, or stays light or dark; inbounds shown with their remark, with panel v0.4.2; inbounds removed from the panel hidden until you ask for them ([[addons/insight#overview]]); package updates |
| NX Insight v0.0.7 | 23 December 2026 | A switch for the subscription ordering, and nodes and inbounds left out of it, under **Settings → Ordering** ([[addons/insight#subscriptions-best-link-first]]) |
| NX Insight v0.0.6 | 15 December 2026 | Clients on a node's own internal networks get a table of their own on the overview and are never judged; the matrix shows the connections a node refused, which needs panel and nodes v0.3.1 ([[addons/insight#overview]]); reads the newer form of NX's report; serves its Persian font; multipath TCP is off; package updates and Go 1.27.5 |
| NX Insight v0.0.5 | 4 December 2026 | Needs panel v0.2.1. Mode B shares only the countries ticked on the **NX network** page, of Iran, Russia and China; NX's two feeds — hourly, how each client network and region fared, and daily, for licensed panels, how each protocol shape fared — in the **NX** tab of the AI analysis page; a node or inbound with too little traffic of its own for a network is placed in the subscription order by the daily feed ([[addons/insight]]) |
| NX Insight v0.0.2 | 25 November 2026 | Needs panel v0.2.1. **Mode B**, off until turned on: hourly batches to NX and NX's report back ([[addons/insight]]); a **Settings** page for alerts, the AI model, the metrics token and the account |
| NX Insight v0.0.1 | 23 November 2026 | First release; needs panel and nodes v0.2.0 ([[addons/insight]]) |
| NX Shop, next version | not released yet | **Cancel** on a payment page in the bot cancels the order too ([[addons/shop-payments#money-and-the-wallet]]); a rejected receipt opened again, a reason for rejecting, and an end to the 30-day wait ([[addons/shop-payments#reopen]]); a question before the wallet pays, off by default ([[addons/shop-payments#confirm-wallet]]); a page for automatic renewal in the bot, with what the wallet is short of ([[addons/shop#auto-renew-in-the-bot]]); one reminder of an unpaid order, off by default ([[addons/shop#unpaid-reminder]]); discount codes for a first purchase only ([[addons/shop-promotions#discount-codes]]); the sale post names the kind of purchase, the service and how it was paid ([[addons/shop-support#group-reports]]); receipts name who decided them, and their post in the group writes the amount as the bot does; the traffic notices offer extra traffic only when some is sold; `.Trial` in the notices' texts ([[addons/shop#bot-texts]]); tests and mistakes left out of the reports ([[addons/shop#tests]]); several services in one order and one payment, off by default ([[addons/shop#several-at-once]]); a rating asked of customers, off by default ([[addons/shop-support#ratings]]); `nx-shop move` between SQLite and PostgreSQL ([[addons/shop-backup#change-database]]) |
| NX Shop v0.5.1 | 28 December 2026 | Needs panel v0.4.2: update the panel first, and approve the update on its **Addons** page. The customers' list filtered, sorted and counted over every customer ([[addons/shop#customers-list]]); card receipts, automatic renewal and a message for many customers at once ([[addons/shop#many-customers]]); orders found by customer and date; CSV exports of customers, orders and reports ([[addons/shop#csv]]); support tickets switched off per storefront ([[addons/shop-support#tickets-off]]); a message with the renew button before the panel's automatic delete removes an expired account, not sent when it would arrive after the service was renewed, deleted or moved ([[addons/shop#before-a-deletion]]); the **Nearest end** column shows the end the panel last gave for every service, or says why there is none; a CSV export is listed in the activity log ([[addons/shop-staff#activity]]); on SQLite the search finds a name in any script whatever its case; cards used in an order of your own instead of in turns ([[addons/shop-payments#card-order]]); a card payment goes to the next card when the chosen one fills up; a button back to the main menu in the bot's `/admin`; package updates |
| NX Shop v0.5.0 | 25 December 2026 | An account and a role for each person, Support, Sales or Manager, in the admin, the bot and the group, and a log of who did what; remove Support and Sales before you go back to an older version ([[addons/shop-staff]]); a service handed to another customer by a one-time link, off until you turn it on, and moved by an admin ([[addons/shop-support#transfer]]); a limit on how many of a product are sold ([[addons/shop#stock]]); help pages for customers, with a picture and a video link ([[addons/shop-support#help]]); Telegram is paired on **Security**, and pairing another Telegram account takes the earlier one off ([[addons/shop-telegram#pair-your-telegram]]); a seller's storefront keeps as its approver only the Telegram account paired with its admin, older ones removed at the upgrade ([[addons/shop-storefronts#the-sellers-set-up]]); backups through Shop's bot go to Managers and to Telegram accounts with no account in Shop, not to Support or Sales ([[addons/shop-staff#receipts-only]]); the automatic renewal on a customer's page, turned off by an admin, the customer told; under Fresh it runs at the expiry itself, no day dropped ([[addons/shop#auto-renew-timing]]); the renewed notice no longer counts the days a Fresh renewal drops, and with panel v0.4.0 the panel's own message to the admin names the right date and traffic too; the wallet's notes in the statement; a service named as the customer sees it, and imported customers named after their panel accounts ([[addons/shop#account-names]], [[addons/shop-import#from-this-panel]]); card groups: which cards a customer is offered ([[addons/shop-payments#card-groups]]); card receipts in three states, as the rule says, trusted always or always ask, with the counts on the customer's page, and a receipt turned down afterwards setting always ask ([[addons/shop-payments#approved-by-themselves]]); under Fresh the period starts as the plan does, at the next connection when the plan counts from the first one, with panel v0.4.1 or later, and days left are dropped on every panel ([[addons/shop#fresh-start]]); a renewal from a plan sets the plan's **Limit configs** too, with panel v0.4.1 or later ([[addons/shop#renewing-from-a-plan]]); a trial renewed with a paid product becomes a normal account, with the paid name and the plan's group, or is not renewed at all, and an ended trial is deleted even when its customer bought another service ([[addons/shop#renewing-a-trial]]) |
| NX Shop v0.4.0 | 18 December 2026 | A new subscription link beside New configs ([[addons/shop-support#new-link]]); renewal behaviour, classic, add or fresh, for the shop and per product ([[addons/shop#renewal-behaviour]]); templates for the names of new panel accounts, and the customer's Telegram username kept, shown and searched ([[addons/shop#account-names]]); the customer buttons: More traffic only with a traffic product, New configs and New link switched off for customers, the trial button kept ([[addons/shop-support#customer-buttons]]); a customer trusted for card receipts ([[addons/shop-payments#approved-by-themselves]]); card payments at the plain price ([[addons/shop-payments#plain-amounts]]); automatic renewal when the traffic runs out ([[addons/shop#auto-renew-on-traffic]]) |
| NX Shop v0.3.1 | 15 December 2026 | A switch that keeps customers in the chat, without the Telegram Mini App ([[addons/shop-portal#one-app-two-places]]); your own storefront's new accounts given to a panel operator or reseller ([[addons/shop-storefronts#making-a-storefront]]); accounts made on the panel before Shop: imported from the panel's contact field ([[addons/shop-import#from-this-panel]]), linked by hand on a customer's page, or added by the customer with the subscription link ([[addons/shop#accounts-from-before-shop]]); a storefront's own domain served behind a trusted proxy, such as the panel's addresses ([[addons/shop-storefronts#own-domain-behind-the-panel]]); fixes to matching phones when adopting accounts: Persian and Arabic digits, a trunk prefix after the country code, and a phone gate with several codes ([[addons/shop-import#from-this-panel]]); price fields take Persian digits and the minus sign; long field notes moved behind an ⓘ; Go 1.27.5 |
| NX Shop v0.3.0 | 14 December 2026 | Storefronts: an agent sells your products under its own Telegram bot, name, colour, logo and prices, with its own admin and web app at `/s/<slug>/app/` or a domain of its own; its customers pay its own cards and gateways from its prepaid wallet, or yours with its margin to its wallet ([[addons/shop-storefronts]]). A bot serves one storefront: a token another storefront has is refused. A product made while Shop was registered with another panel is no longer sold ([[addons/shop#a-product]]). Support tickets in the bot, the web app and your group; new configs and last online for a service; the group's daily report and sale and error messages; a phone gate; a flood guard ([[addons/shop-support]]). Daily caps per card, receipts approved by themselves, USDT on TRON to your own address, the epay protocol for a gateway ([[addons/shop-payments]]). Agency applications, end dates and monthly minimums ([[addons/shop-agents]]). Import from MirzaBot ([[addons/shop-import]]). The admin's language and theme menus, as in the panel: light, dark or high contrast, five colours, a compact density, kept in the browser ([[addons/shop#the-admin]]) |
| NX Shop v0.2.1 | 3 December 2026 | The admin opens inside Telegram when Shop's public address already ends with the admin's path ([[addons/shop-telegram#admin]]); `/receipts` in the bot's chat lists the receipts waiting; **🛠 Admin** in the bot's menu for a bound admin; a Telegram account that approves receipts only is told how to bind it; the pairing message names `/admin` and `/find` |
| NX Shop v0.2.0 | 3 December 2026 | Product categories ([[addons/shop#categories]]); a plan sold as a renewal too, with its limits ([[addons/shop#renewing-from-a-plan]]); cancel, resume and delete a service with a full, pro-rata or typed refund, partial refunds, product archive, customer delete ([[addons/shop#cancel-and-delete]]); the admin in Telegram: pairing bound to your admin account, the admin as a mini-app, `/admin` and `/find` ([[addons/shop-telegram]]). Telegram accounts paired before approve receipts only until paired again |
| NX Shop v0.1.4 | 25 November 2026 | Package updates; its own icon in the browser tab |
| NX Shop v0.1.3 | 12 November 2026 | Package and security updates |
| NX Shop v0.1.2 | 7 November 2026 | Refuses writes sent from another origin; asks for trusted proxies and a listen address at install ([[addons/shop#install]]) |
| NX Shop v0.1.1 | 30 October 2026 | Install from the panel's **Addons** page or with `ghcr.io/nx-panel/shop:0.1.1` ([[addons/shop]]) |
| NX Shop v0.1.0 | 30 October 2026 | The move to the NX name: update it on its host from the **Addons** page, where it shows *Needs migration* |
| NX Shop v0.0.3 | 24 October 2026 | Package and security updates |
| NX Shop v0.0.2 | 9 October 2026 | |
| NX Shop v0.0.1 | 4 October 2026 | First release |
| Notifier v0.4.7 | 28 December 2026 | Needs panel v0.4.2: update the panel first, and approve the update on its **Addons** page. A notice before the panel's automatic delete removes an expired account, with the date as `{delete_date}`; a notice that waited is dropped when the account was renewed in the meantime ([[addons/notifier#notices]]) |
| Notifier v0.4.6 | 16 December 2026 | The dashboard no longer shows the panel's version, which it recorded at registration and never updated |
| Notifier v0.4.5 | 15 December 2026 | Package updates; serves its Persian font; multipath TCP is off; Go 1.27.5 |
| Notifier v0.4.4 | 25 November 2026 | Package updates; opening an SMTP connection over TLS stops when its send is cancelled; its own icon in the browser tab |
| Notifier v0.4.3 | 12 November 2026 | Package and security updates |
| Notifier v0.4.2 | 7 November 2026 | Refuses writes sent from another origin; asks for trusted proxies and a listen address at install ([[addons/notifier#install]]) |
| Notifier v0.4.1 | 30 October 2026 | `ghcr.io/nx-panel/notif:0.4.1` ([[addons/notifier]]) |
| Notifier v0.4.0 | 30 October 2026 | The move to the NX name: update it on its host from the **Addons** page, where it shows *Needs migration* |
| Notifier v0.3.1 | 24 October 2026 | Package and security updates |
| Notifier v0.3.0 | 9 October 2026 | |
| Notifier v0.2.0 | 4 October 2026 | |
| Notifier v0.1.0 | 4 October 2026 | First release |
| nx-migrate v0.1.6 | 25 December 2026 | A MASQUE server of 3x-ui, x-ui or PasarGuard becomes an NX endpoint and keeps its users; before, it was listed as something NX does not have ([[start/migrate]]). A transport named by `method`, the other name of `network`, comes across as what it is and not as plain TCP, and an HTTP header set in `rawSettings` is reported when it is dropped |
| nx-migrate v0.1.5 | 15 December 2026 | Package updates and small fixes ([[start/migrate]]) |
| nx-migrate v0.1.4 | 11 December 2026 | Users are created in the order of their ids in the old panel (Marzban: the order its API lists them) and keep the date they were created there (every panel except Hiddify, and older 3x-ui and x-ui versions that record none); a Marzban or PasarGuard date written without a time zone no longer stops the user list from being read; the wizard ships its own Persian font; Go 1.27.5 with security fixes ([[start/migrate]]) |
| nx-migrate v0.1.3 | 25 November 2026 | Package updates and small fixes found by a linter ([[start/migrate]]) |
| nx-migrate v0.1.2 | 22 November 2026 | Works with panel 0.1.1 and later. The old panel's subscription addresses (3x-ui's random path on port 2096, s-ui's and x-ui's path, Marzban's prefix) can become redirects in NX's Addresses, so customers' existing links keep working; they are off unless ticked, since they change NX's own addresses. An account or admin NX already has is reported as existing rather than failed; Go 1.27.4 and SQLite driver updates ([[start/migrate]]) |
| nx-migrate v0.1.1 | 5 November 2026 | Works with panel 0.1.1. Users keep the inbounds they had (all panels except Hiddify, Marzneshin and Remnawave); PasarGuard's WireGuard comes across; Hysteria2 obfuscation, 3x-ui weekly renewals and Hiddify's reset cycle are carried; nodes are switched off during a transfer by default only on a panel with no users ([[start/migrate]]) |
| nx-migrate v0.1.0 | 30 October 2026 | The move to the NX name; package and security updates ([[start/migrate]]) |
| nx-migrate v0.0.2 | 9 October 2026 | Windows, Linux and macOS builds |
| nx-migrate v0.0.1 | 23 September 2026 | First release |
