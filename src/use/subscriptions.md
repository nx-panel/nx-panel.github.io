---
title: "Subscriptions and the subscription page"
description: "Choose where subscription links point, what each entry is called, what apps are told, and what users see when they open their link in a browser."
order: 18
group: settings
tags: [subscriptions]
---

# Subscriptions and the subscription page

Every [[~user]] has one [[~subscription]] address. Their app fetches it and
gets every way they can reach your fleet, in the format the app reads. Opened
in a browser, the same address shows the
[[~subscription-page|subscription page]]. This page covers the settings that
shape both. How the entries are put together is in [[how/subscriptions]].

<NxShot page="subscriptions" alt="The Subscriptions settings page: cards for client detection, the subscription page and its theme, link names with a preview, and the base configuration for each format" />

Where links point is set on [[use/ingress]], and everything else here, on
**Settings → Subscriptions**. Changes apply on users' next fetch; nothing is
sent to nodes.

## Where links point {#subscription-domains}

Links are built on a **Subscriptions** route of **Settings → Addresses** with
**Publish links here** on. Until one does, links are built on the address the
request came in on, or on the panel route's **Public address**. The panel's
first address always serves subscriptions too, whatever else you add.

### Subscription domains

A **Subscriptions** route's **Hosts** are the host names users' links are built
on, such as `sub.example.com`.

- **New links use the first host.** Every host on the route keeps serving the
  links already handed out.
- To replace a domain that stopped working, add the new one, move it to the
  top, and keep the old one on the route while users' apps refresh onto the
  new links. Removing a host from the route is what cuts its links off.
- Write each one as a host alone, with no port and no path. Links use the
  port of the route's listener, or none when the route has a
  **Public address**.
- Each domain needs a DNS record pointing at the panel, and a place on the
  certificate of the route's listener. The panel's own certificate is reissued
  to cover every host on a listener that serves it; a certificate you manage
  yourself needs them added by you.
- **Path prefix** is the path links are built under, such as `/s`.

A **Subscriptions** route takes only `/sub`, so the panel route after it still
answers the panel on the same host at its own path. The page refuses a change
that would leave the address you are working from without the panel.

### A hostname per subscriber

Write a host with a wildcard, `*.sub.example.com`, and every subscriber gets
their own host name under it, such as `k4m2xr8qvp.sub.example.com`. One name
that stops working then affects one customer, not your whole book.

- The name is worked out from the user's account, so it stays the same on
  every refresh. It cannot be traced back to the subscription, and the same
  user gets an unrelated name under each wildcard domain.
- **You need a wildcard DNS record**, `*.sub.example.com`, pointing at the
  panel. Without it the names resolve for nobody.
- The panel's own certificate covers the wildcard automatically.
- Exactly one level is served: `abc.sub.example.com`, not
  `a.b.sub.example.com`.

The main admin can also give each [[~reseller]] its own subscription domain,
so its customers' links use that domain: a **Subscriptions** route bound to
that reseller ([[use/ingress#accounts-bound-to-hosts]]), or the
**Subscription domain** on its account ([[resellers]]).

### Behind a CDN or a proxy

When people reach the subscriptions through a CDN or a proxy in front of the
panel, set the route's **Public address**, such as `https://sub.example.com`.
Links are then built on it, with no port. See [[use/ingress#behind-a-cdn]].

## Formats for each app

The panel answers each app in the format it reads, and recognises most apps by
themselves:

| Format | Apps |
| --- | --- |
| Share links, base64 (`v2ray`) | Happ, v2RayTun, INCY, Streisand, v2rayN, v2rayNG, Shadowrocket, NekoBox, V2Box |
| Clash (`clash`) | Clash Meta, mihomo and Stash based apps |
| sing-box profile (`singbox`) | sing-box apps (SFA, SFI), Hiddify, Karing |
| Xray JSON profile (`xray`) | Xray-based apps that import a full JSON profile |
| Plain share links (`plain`) | Anything that wants the links one per line |

An app the panel does not recognise gets the
**Subscription fallback format**, under **Client detection**. A link can also
name its format: the address followed by `/clash`, `/singbox`, `/xray` or
`/plain`.

Not every app can use every inbound. An inbound an app's format cannot express
is left out of that app's file rather than included half-working; the
protocol pages say which.

**Subscription defaults** holds the base configuration each of the Clash,
sing-box and Xray formats is built from, one tab each. The generated entries
are merged into it. Leave a tab empty to use the built-in base.

### sing-box apps by version {#app-versions}

sing-box apps (SFA, SFI, SFM) write their version in each request, and the
panel answers each one in the shapes that version reads: an app on 1.15 or
later gets the TLS fragment as one choice, and the entries for IKEv2, SSTP
and MASQUE servers ([[protocols/ikev2-sstp]]). Any other app that reads the
sing-box format, an older version or one that names none (Hiddify, Karing),
gets the shapes every version reads, without those entries, because an app
refuses a whole profile over one entry it does not know.

## Naming the entries

**Link names** sets what every entry in a subscription is called. Empty, the
default, keeps the names the panel has always produced. Apps remember a
user's chosen server by its name, so changing names on a running service moves
everyone's selection.

The **Name template** is text with variables:

```
{USER} · {ROUTE} · {REMAINING}        →   ali · CDN · 42.1 GB
{INBOUND}-{NODE}                      →   vless-ws-de-1
```

| Variable | |
| --- | --- |
| `{USER}`, `{USER_REMARK}` | The account's name and remark |
| `{INBOUND}`, `{PROTOCOL}`, `{NETWORK}` | The inbound's or endpoint's remark, or its tag when it has none; its protocol; its transport |
| `{NODE}`, `{NODE_REMARK}` | The node; empty on a front entry |
| `{ROUTE}` | The label of the node address or of the front the entry uses |
| `{SERVER}`, `{PORT}` | What the entry dials |
| `{USED}`, `{REMAINING}`, `{TOTAL}` | Traffic; `∞` with no limit |
| `{DAYS_LEFT}`, `{EXPIRE}` | Days left and the expiry date; `∞` with no expiry |
| `{EXPIRE_JALALI}` | The expiry date in the Solar Hijri calendar |

- Anything not in the list is left exactly as written, so a misspelt variable
  shows instead of vanishing. A template with no known variable is refused.
- An empty variable takes its separator with it: `{USER}-{NODE}-{INBOUND}` on
  a front entry gives `ali-vless-ws`.
- Dates and amounts match the subscription page, in the panel's timezone.
- **Preview** shows the result on a sample account, rendered by the panel
  itself.

The **Remark** of an inbound or an endpoint can hold the same variables, for
example `Germany {NODE_REMARK}`. They are filled in for each entry, with or
without a name template. In a remark, `{INBOUND}` stays as written. With no
name template the node's name is still added after the remark.

App config files (`.conf`, `.ovpn`) keep their own file names.

## Masks for Xray apps {#app-masks}

**Masks for Xray apps** on this page sets the fragment and the noise that Xray
apps such as v2rayN and v2rayNG receive, for every node and inbound at once.
The fields are the ones an inbound has ([[use/inbounds]]): the fragment applies
to vless, vmess and trojan entries, the noise to hysteria2 and WireGuard
entries.

Each level wins over the one after it:

1. the inbound's own masks, or a WireGuard endpoint's own noise
   ([[use/endpoints#app-noise]]);
2. the node's, under **Masks for Xray apps** in the node form;
3. this page.

A fragment field left empty is taken from the next level, and noise comes whole
from the nearest level that has any. On a node or an inbound, **No fragment
from above** and **No noise from above** take nothing from the levels after it.

Xray apps get the masks through the Xray subscription and, as the `fm`
parameter, through vless, trojan and hysteria2 share links; other apps ignore
the parameter. Nothing is sent to the nodes: a change shows up on the users'
next subscription fetch.

## What apps are told

A subscription answer also carries headers that many apps show without the
user opening anything:

| Setting | Sent as | Shown by |
| --- | --- | --- |
| **Profile title** (or the user's remark) | `Profile-Title` | Happ, v2RayTun |
| The user's quota, usage and expiry | `Subscription-Userinfo` | Happ, v2RayTun, Clash Meta |
| **Client refresh interval** | `Profile-Update-Interval` | Happ, v2RayTun |
| **Announcement** | `Announce` | Happ, v2RayTun |
| **Support link** | `Support-Url` | Happ |
| **Offer a link back to the subscription page** | `Profile-Web-Page-Url` | Happ |

- **Client refresh interval** is in hours; empty means 12. `0` sends no header
  and leaves each app on its own default.
- Switching off **Offer a link back to the subscription page** removes the
  header rather than sending an empty one.
- Text in Persian, Russian or Chinese is sent encoded so apps show it
  correctly. An announcement is one line: line breaks become spaces.
- Happ shows about 25 characters of a title and about 200 of an announcement.

## The subscription page

Opened in a browser, the subscription address shows a page with the user's
usage, expiry, the history of their traffic, and each way to connect with a QR
code, a copy button and buttons that import the subscription into common
apps. WireGuard, OpenVPN, OpenConnect, IKEv2 and SSTP users also get their app
config files there, one block per protocol
([[use/endpoints#app-config-files]]). The list of apps, and the IKEv2 files,
open on the system the user's browser runs on. The page follows the user's
browser language.

A link sent in a messenger (Telegram, WhatsApp, Signal, Viber, Discord and the
like) is fetched by the messenger to draw its preview. That fetch gets the page
too, the way a browser does, and never counts as the subscription being
installed: it raises no **Subscription installed** notice and is not the
user's last fetch.

**Settings → Subscriptions → Subscription page**:

| Setting | |
| --- | --- |
| **Theme** | **Built-in page · Violet** (the default), **Built-in page · Amber**, or one of your own themes |
| **Catalogue** | Opens the theme catalogue: themes made by others, installed with one click |
| **Themes directory** | Where your own themes are read from. Main admin only |
| **Theme catalogue address** | Where the catalogue is downloaded from; empty is GitHub. Main admin only |
| **Profile title**, **Support link**, **Announcement** | Shown on the page, and also sent to apps as headers |
| **Serve raw configuration to browsers** | Turns the page off: a browser gets the same answer an app does |

### Themes from the catalogue {#theme-catalogue}

**Catalogue** next to **Theme** lists the themes accepted into the public
[`nx-panel/sub-themes`](https://github.com/nx-panel/sub-themes) repository,
each with a screenshot, its author and its version.

1. Click **Refresh**. The panel downloads the latest list and screenshots
   to its own server. Until you refresh again, opening the catalogue shows
   that copy and reaches nothing on the internet.
2. Click **Install** on a theme. Its files are copied into the themes
   directory; nothing else changes.
3. Pick it under **Theme** and save.

A new version of an installed theme shows only after a refresh: the theme
gets **New version** and an **Update** button. Nothing updates by itself. If
you changed one of its files on the server, the update names the files and
asks before replacing them.

- **Remove** deletes a theme the catalogue installed. It is refused while
  **Theme** or a branding uses it.
- A folder of your own with the same name is never touched: the catalogue
  shows **Name taken** and offers no install.
- A theme that needs a newer panel says which, and cannot be installed until
  you update.
- Only the main admin can refresh, install and remove. Other admins see the
  list.
- What a theme does once installed is yours to judge, as for one you copy in
  by hand. Themes are reviewed before they are accepted, and the files are
  on your server to read.

**Docker:** the compose files used to mount `./sub-themes` read-only, and an
install there is refused with a message saying so. Change the line to
`- ./sub-themes:/app/sub-themes` (no `:ro`) and run `docker compose up -d`.

The catalogue comes from GitHub's release downloads. Where GitHub is slow or
blocked, set **Theme catalogue address** to a mirror that serves the same
two paths: `latest/download/catalog.tar.gz` and
`download/<build>/<theme>-<version>.tar.gz`.

### Your own theme

A theme is a directory in the themes directory holding an `index.html` (or
`sub.html`) and any files it uses. The default directory is
`/var/opt/nx-panel/sub-themes/` on a standard install, and `./sub-themes` next
to the compose file in Docker. Drop a directory in, click
**Rescan the themes directory**, and pick it under **Theme**. No restart.

- Directory names may use letters, digits, `.`, `_` and `-`.
- Edits show within a few seconds.
- A theme that fails to load or render falls back to the violet page, so a bad
  edit never costs a user their subscription. The panel log says why.
- A commented starter theme and copies of the two built-in pages are in
  [`nx-panel/sub-themes`](https://github.com/nx-panel/sub-themes).

To preview a theme, open a user's subscription address with `/page` added.

To write your own, see [[addons/sub-themes]]: every value the page receives,
the helper functions and the app import links.

### Encrypted import links

INCY and V2RayTun can import a subscription from an encrypted link that does
not show the subscription address. On the **INCY** and **V2RayTun** tabs of
**Subscription defaults**, **Fetch key from INCY** or
**Fetch key from V2RayTun** stores each app's key, and the page's import
buttons for that app switch to the encrypted form. Remove the key to go back
to plain links.

## Device limit, strict mode

A user's device limit counts the devices that identify themselves when they
fetch the subscription. Most apps, and every browser, send no device id.

**Device limit refuses clients without a device id** decides what happens to
them:

- **Off** (default): apps without a device id are served, and the limit
  governs only those that identify themselves.
- **On**: a user with a device limit gets their subscription only on devices
  that say who they are.

Turn it on only when all your users run apps that send a device id. See
[[users]].

## Mux in Xray apps

Xray-based apps (v2rayNG, v2rayN, Streisand) have a **Mux** switch, which
sends the app's connections inside one. Users can leave it as they like: from
node v0.4.0 it works over every proxy protocol these apps reach, TCP and UDP.
Each connection inside is routed, counted and limited like any other of the
user's. WireGuard is the exception, in the app itself and whatever the server:
the Xray app looks up the Mux connection's internal name inside the tunnel,
finds none, and the connection fails.
A node still on v0.3 takes it over VLESS and VMess only, and over Trojan,
Shadowsocks, SOCKS or HTTP the connection fails: update the node. The
multiplexing settings in sing-box and Clash apps are a different feature, set
on the inbound's **Multiplex** tab.

## v2rayNG updates the group on screen

**Update subscription** in v2rayNG refreshes only the group shown on screen. A
user who imports your link and updates while another group is open sees an
empty list and no error. Tell them to open the new group's tab first.

## Related

- [[how/subscriptions]]: how entries are built from nodes, addresses and
  fronts.
- [[fronting]]: CDN fronts, which add entries.
- [[nodes]]: link addresses, which add entries.
- [[users]]: a user's subscription link and QR code.
