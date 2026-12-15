---
title: "Update"
description: "Update the panel from its Panel update page, the installer or Docker, then update the nodes."
order: 9
tags: [install, panel, node]
---

# Update

The [[~panel]] and the [[~node|nodes]] are released and updated separately.
**Update the panel first, then the nodes.** A newer node may no longer answer a
request an older panel relies on, such as taking an account off the node the
moment it expires.

<NxShot page="update" alt="The Panel update page: installed and newest version, the update button and the nodes section" />

## The panel, from its own page

The panel checks once a day for a newer release and shows a banner when there is
one. **Settings → Panel update** shows the installed version, the newest
release, how this panel was installed, and the release notes.

On an install made with the script, **Update now** does the whole upgrade:

1. **Taking a backup** of the database into your backup directory. Before it,
   the panel checks that the release's checksum list (`SHA256SUMS`) carries
   NX's signature.
2. **Downloading** the release.
3. **Verifying** that the archive matches that signed list, and running it once
   to be sure it starts on this server.
4. **Installing** it, keeping the old binary as
   `/opt/nx-panel/nx-panel.previous`.
5. **Restarting.** You stay logged in, unless the release notes say otherwise:
   after the update to v0.1.2 a panel reached over HTTPS asks everyone to log
   in once more, because its login cookie changed. The panel is unreachable for a few seconds, and the page
   says when it is back.

Only releases NX has signed are installed. A release is published a little
before it is signed; in that window the page shows it as available, and the
update stops with *not signed yet* before the backup, leaving the panel
untouched. Try again later.

If the new build does not come up, the previous binary is put back
automatically within about ten seconds, and the page shows **Rolled back**.

::: warning The database is not rolled back
Database changes only go forward. If something looks wrong after an update, the
backup taken in step 1 is the way back. It restores only into the version that
took it: install the previous version again (`install.sh --version vX.Y.Z`),
then restore it under **Settings → Backup** (see [[use/backup]]).
:::

::: danger Going back to an older version
From the release that brings **Settings → Addresses** ([[use/ingress]]), the
panel keeps its ports, domains, paths and HTTPS in a new form, and the old
settings are removed from the database. An older version started on that
database finds none of them: it comes up on port 2095, in plain HTTP, with no
domain or path.

- **Take a backup before you update, and keep it.** **Update now** takes one in
  step 1; the installer copies a SQLite database to `nx.db.bak`.
- **Do not go back** by installing an older version over the new one.
- If an update from this page fails and the previous version is put back by
  itself, the same happens. Run the update again, from the server if needed,
  or restore the backup taken before the update with
  `nx-panel restore FILE -keep-web-settings=false` and restart the panel.
:::

**Check for releases daily** turns the daily check off. With it off, the
panel asks only when you press **Check now**, and the button still works.

The daily check asks nx-panel.org first, and sends nothing about the panel
with it. If nx-panel.org does not answer, the panel asks GitHub.

### What nx-panel.org records

Install, update and the new-version check go through nx-panel.org. Each
time the panel starts, it sends a report that records the panel's version and
platform, a checksum of its binary and the path it is installed at, whether it
holds a licence, and the address it came from with its country. An install or
an update records the version and platform downloaded and the address it came
from with its country. The daily new-version check sends nothing about the
panel and is not recorded. They are used for licence and release statistics.
Addresses and paths are deleted after 12 months; the counts are kept.
Switching off the update check (**Check for releases daily** on
**Settings → Panel update**) stops the panel's daily request; the report at
start is still sent.

## The panel, from the command line

Run the installer again. It finds the existing install and updates it in place:

```bash
bash <(curl -fsSL https://nx-panel.org/install.sh)
```

To update straight from GitHub instead, without nx-panel.org (see
[[install-panel#straight-from-github]]):

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/nx-panel/panel/main/install.sh) --github
```

It stops the service, copies a SQLite database to `nx.db.bak`, keeps the
previous binary, updates the database and starts again. Your settings and admin
accounts are untouched. On PostgreSQL, take your own database dump first.

## The panel in Docker

A container cannot replace its own image, and the Panel update page says so.
In the directory of your compose file:

```bash
docker compose pull && docker compose up -d
```

## The nodes

The **Nodes** section of the **Panel update** page shows the newest node
release and how many nodes are behind it.

- **Update all nodes** updates each node in turn over SSH. A node the panel has
  no authorised SSH key for is skipped.
- **One node:** open its **Install** drawer, switch to **Automatic (SSH)** and
  press **Update**. The panel uploads the new binary (or pulls the new image)
  and restarts the node.
- **By hand:** run the node's install command again on its server. It finds the
  existing install, keeps its configuration and certificates, and replaces only
  the binary.
- **Node in Docker:** `docker compose pull && docker compose up -d`.

An update keeps the node's certificates, so the panel still recognises it and
nothing has to be registered again.

The panel uploads the node binary it keeps (**Downloaded on this panel**). When
that copy is older than the newest node release, **Download newest node**
refreshes it, and updating a node meanwhile takes the newest one from GitHub.

## During an update

A node keeps serving while the panel restarts: a panel update costs nobody their
connection. A node that cannot reach its panel for three minutes stops serving
until the panel is back, so do not leave a panel down for long.
