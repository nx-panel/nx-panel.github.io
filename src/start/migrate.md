---
title: "Move from another panel"
description: "Copy users, inbounds, routing and admins from another VPN panel into NX with the nx-migrate wizard."
order: 7
tags: [migration, install]
---

# Move from another panel

**nx-migrate** is a small program that copies the users and settings of
another VPN panel into NX: credentials, remaining traffic, expiry dates,
inbounds, outbounds, routing, DNS and admins. Where the old panel's link shape
allows it, your customers keep the subscription link they already have.

It runs as a local web wizard on your computer or on a server, reads the old
panel, and writes into your NX panel through its API.

## Which panels

| Panel | Read from | What comes across |
| --- | --- | --- |
| **s-ui** | its database file, or the running panel | users, inbounds, outbounds, endpoints, routing, DNS, admins |
| **3x-ui** | its database file, or the running panel | users, inbounds, WireGuard and MASQUE as endpoints, outbounds, routing, DNS, admins |
| **x-ui** (the original and its forks) | its database file, or the running panel | the same as 3x-ui |
| **Marzban** | the running panel | users, admins, inbounds, outbounds, routing, DNS |
| **PasarGuard** | the running panel | the same as Marzban, plus WireGuard and MASQUE as endpoints; each core configuration becomes its own template |
| **Hiddify** | the running panel | users and admins |
| **Marzneshin** | the running panel | users and admins |
| **Remnawave** | the running panel | users |

s-ui, 3x-ui and x-ui keep everything in one SQLite file, which you can copy off
the server and drop on the page; the old panel does not have to be running.
3x-ui and x-ui both call their file `x-ui.db` but store routing differently:
choose **3x-ui** for 3x-ui and **x-ui** for the original x-ui and its forks. With
the wrong choice, users still come across but routing and outbounds arrive
empty, and the wizard warns you.

The other panels are read through their own API, with a sudo admin's login or
an API key.

## Run it

Download it for your system from
[the releases page](https://github.com/nx-panel/nx-migrate/releases/latest)
(Windows, Linux and macOS). On Linux:

```bash
curl -LO https://github.com/nx-panel/nx-migrate/releases/latest/download/nx-migrate-linux-amd64.tar.gz
tar -xzf nx-migrate-linux-amd64.tar.gz
./nx-migrate
```

On Windows, unzip it and double-click `nx-migrate.exe`. On macOS, remove the
download quarantine once with `xattr -d com.apple.quarantine nx-migrate`.

It prints a link such as `http://127.0.0.1:8787/?key=…`. Open it in your browser.
The key works once, and the wizard listens only on `127.0.0.1`. To run it on a
server, do not open a port; reach it through an SSH tunnel and open the link on
your own computer:

```bash
ssh -L 8787:127.0.0.1:8787 root@203.0.113.10
```

`-listen 127.0.0.1:9000` picks another port and `-no-browser` only prints the
link.

## The five steps

1. **Source panel.** Choose the old panel, then give its database file or its
   address. Paste the address exactly as you open it, including any secret path.
2. **Review and select.** Every converted item is listed in groups. Tick
   everything, a group or single rows. A yellow row comes across with a change
   its note explains. A red row cannot come across and is listed so you know.
3. **Connect NX.** Your NX panel's address, and a username and password
   or an API token. With two-factor sign-in, also the current code.
4. **Preview.** Exactly what will be created, the room left in your licence, and
   names that already exist. Nothing has been written yet.
5. **Transfer.** Progress is shown live. At the end you can save a report.

## What to know before the transfer

- **Subscription links.** Every user keeps their old token, and NX answers it
  at `/sub/{token}`. The old panel's subscription address (its host, port and
  path, such as 3x-ui's random path on port 2096) is a row under **Old
  subscription links**. The transfer adds it to NX's [[use/ingress|Addresses]] as a
  redirect route, after the users: an old link then answers with a redirect to
  the same token on NX's own subscription address. NX's existing addresses do
  not change, and each redirect is a route you can delete later. This step needs
  the main admin. These rows are **not ticked** to begin with: they change NX's
  own addresses, which can upset its other settings (the Settings page and an
  admin's subscription domain stop editing the addresses, and a self-signed
  panel certificate gains the old names). Setting the redirects up yourself on
  NX's Addresses page is the better way; tick them only if you want the tool to
  do it. Point the old domain and port at NX before you switch off the
  old panel. For s-ui, 3x-ui, x-ui, Marzban and PasarGuard, existing links keep
  working. Marzneshin, Hiddify and Remnawave users get new links; the wizard
  says so per user. A format name NX spells differently (s-ui's
  `?format=json`, Marzban's `clash-meta`) gets NX's link list, and the row says
  so.
- **One set of credentials per user.** NX keeps one UUID and one password per
  user. Where the old panel had one per protocol, the UUID comes from
  VLESS/VMess and the password from Trojan/Shadowsocks, and the row names what was
  dropped.
- **Inbounds are converted into NX's format.** Settings with no equivalent
  in NX, such as fallbacks, mux and TCP header obfuscation, are dropped with
  a note on the row. A REALITY inbound without a private key gets a new key, so
  its users need new links. Hysteria2 obfuscation (salamander and gecko) comes
  across. An inbound whose transport NX does not have, such as XDRIVE, is listed
  red: its clients could not reach it. Check each inbound before you put it on
  a node.
- **Each user keeps its inbounds.** Where the old panel (s-ui, 3x-ui, x-ui,
  Marzban, PasarGuard) put a user on only some of its inbounds, the NX user is
  limited to those with [[users#limiting-configs|Limit configs]], by their tags.
  A user that was on all of them is not limited. In PasarGuard this follows the
  user's enabled groups.
- **The `direct` outbound.** NX gives every node a `direct` outbound itself,
  so the old one is not created again and rules that named it use NX's.
- **WireGuard peers** come across on their endpoint as written. They do not
  become NX users. PasarGuard's WireGuard, where the panel gave every user a
  peer, becomes an NX WireGuard endpoint that does the same: each user keeps
  its key, but NX gives it a new tunnel address, so users need their new
  WireGuard config.
- **MASQUE servers** of 3x-ui, x-ui and PasarGuard become an NX
  [[protocols/ikev2-sstp#masque|MASQUE endpoint]], and their users stay users.
  This needs panel and node v0.4.0. A 3x-ui or x-ui customer's profile keeps
  working over HTTP/3 while the address, port, certificate, name and password
  stay the same. NX serves no MASQUE over HTTP/2, so a profile held to it needs
  the new link; so does every PasarGuard customer, because PasarGuard signs an
  account in with its number and NX with its name.
- **Switching the nodes off during the transfer** avoids thousands of updates:
  they are synced once at the end and switched back on even if the transfer
  fails. A node switched off in NX serves nobody, so the box is ticked by
  default only when your NX panel has no users yet. On a panel that already
  has users it is unticked, and ticking it shows how many would be
  disconnected until the transfer ends.
- **Creation dates.** A user keeps the date it was created in the old panel,
  shown under **Dates** on its row menu in NX (see [[use/users]]). Hiddify
  records no such date, and neither do older versions of 3x-ui and the x-ui
  line; those users are dated the day of the transfer.
- **Admin passwords cannot be moved.** Imported admins get a generated password,
  shown once on the last page and saved nowhere. Write it down.

## After the move

The imported inbounds, outbounds and rules are grouped in an NX
[[~template]]. Assign that template to your nodes, then check that the nodes
connect and the links work ([[first-user]]).

While it runs, the program holds the logins of both panels. It keeps nothing
afterwards: a dropped database file is deleted when it closes, and the report is
saved only when you ask.
