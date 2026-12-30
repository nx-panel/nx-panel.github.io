---
title: "Shop: backup"
description: "Back up Shop's own database, keep its key safe, move Shop to a new server, and settle accounts after a panel restore."
order: 8
group: shop
tags: [addons, backup]
---

# Shop: backup

The money is in [[shop|Shop's]] database and the accounts are in the
panel's, so there are two databases to keep. The panel backs up its own
([[use/backup]]); Shop backs up its own, under **Backup** in Shop's admin.
This page covers both sides: Shop's archives, and what to do when the panel
is restored.

## What a backup is

An archive of Shop's database (a consistent copy, taken while Shop runs) and
the card-to-card receipts, encrypted with a key only you keep.

| Setting | Default | What it does |
| --- | --- | --- |
| Every how many hours | `24` | `0` turns the schedule off. |
| Archives kept | `7` | On this server; older ones are deleted. |
| Send a copy off the host | on | To the panel's backup chat, or through Shop's bot. |

Archives are written to `data/backups/` as `shop-<date>-<time>.nxsb`, and
each can be downloaded from the same page. **Back up now** takes one at
once.

**The copy off the host** goes to the Telegram chat you chose for backups on
the panel ([[backup-destinations]]), through the panel's own bot; Shop never
sees that chat. When that is off on the panel, the copy goes through Shop's
bot to each Manager paired with it ([[shop-staff#staff-in-telegram]]), and to
the Telegram accounts with no account in Shop ([[shop-staff#receipts-only]]).
Telegram takes files up to 50 MB: a larger
archive stays on the host, and the page says so. Neither the panel nor
Telegram can read an archive.

On **PostgreSQL** the database is yours and so is its backup: use `pg_dump`
as for the rest of that server. Shop's archives then hold the receipts only,
and say so.

## The key

**Show the key** shows the key that opens every archive (`nxsb-…`). An
archive opens with it and nothing else. The key does not change, so an
archive made with it opens with it forever.

::: danger Keep the key off this server
Copy the key somewhere safe, away from Shop's server. A lost server takes its
copy of the key with it, and without the key no archive can be restored.
:::

## Moving to a new server

1. Install Shop on the new server as usual ([[shop#install]]), then stop it:
   `systemctl stop nx-addon-shop`, or `docker compose stop shop`.
2. Copy an archive into `/opt/nx-addons/shop/data/backups/` and restore it
   with the key, as root:

   ```bash
   systemd-run --quiet --pipe --collect --description=nx-shop \
     --property=EnvironmentFile=/opt/nx-addons/shop/.env \
     /opt/nx-addons/shop/bin/nx-shop restore \
     -i /opt/nx-addons/shop/data/backups/shop-20261004-120000.nxsb -key nxsb-…
   ```

   `systemd-run` hands the command the install's answers in `.env`, as the
   service gets them; started bare from a shell, `bin/nx-shop` does not read
   them and would not find your database.

   With Docker, in `/opt/nx-addons/shop`:

   ```bash
   docker compose run --rm shop restore -i /data/backups/shop-….nxsb -key nxsb-…
   ```

3. Start Shop again.

The restore checks the key, and that the database inside is Shop's, before
it touches anything. It keeps what it replaced as `shop.db.before-restore`
and `receipts.before-restore`. A wrong key or a damaged archive changes
nothing.

The panel's registration is not in the archive. If the new server keeps the
old address, copy `data/nx-credentials.json` along. Otherwise remove Shop
on the panel's **Addons** page and register it again ([[directory]]).

The same command with `backup` in place of `restore` and what follows it
takes an archive by hand, with the same key. With Docker:
`docker compose run --rm shop backup`.

## Moving between SQLite and PostgreSQL {#change-database}

SQLite is enough for most shops: it needs no server, and Shop's archives hold
all of it. PostgreSQL is worth it when you already run and back up a PostgreSQL
server, or want the database on another host.

`nx-shop move` carries everything over: customers, wallets, orders, settings and
texts. The receipts' files stay where they are. To move to PostgreSQL:

1. Take a backup, and make an empty PostgreSQL database for Shop.
2. Stop Shop:

   ```bash
   systemctl stop nx-addon-shop
   ```

   With Docker, in `/opt/nx-addons/shop`: `docker compose stop shop`.

3. Move, as root:

   ```bash
   systemd-run --quiet --pipe --collect --description=nx-shop \
     --property=EnvironmentFile=/opt/nx-addons/shop/.env \
     /opt/nx-addons/shop/bin/nx-shop move -to postgres \
     -dsn 'host=127.0.0.1 port=5432 user=shop password=… dbname=shop sslmode=disable'
   ```

   With Docker, where the host is the server's address as the container sees it:

   ```bash
   docker compose run --rm shop move -to postgres -dsn 'host=… user=shop password=… dbname=shop'
   ```

4. Write the new database in `/opt/nx-addons/shop/.env`:

   ```ini
   NX_OPT_DATABASE='postgres'
   NX_OPT_DATABASE_DSN='host=127.0.0.1 port=5432 user=shop password=… dbname=shop sslmode=disable'
   ```

5. Start Shop again:

   ```bash
   systemctl start nx-addon-shop
   ```

   With Docker: `docker compose up -d`.

The new database is read back before it is kept. Every table must hold the same
rows and the wallets the same money, or nothing is moved.

To go back to SQLite, use `-to sqlite` without `-dsn` in the same steps, and
write `NX_OPT_DATABASE='sqlite'` in `.env`. An older `shop.db` in its place is
kept as `shop.db.before-move`.

::: warning One set of books
Shop does not start on the database it was moved from, so that a shop is not
sold from two databases by mistake. If you give the move up, stop Shop, put the
old `NX_OPT_DATABASE` and `NX_OPT_DATABASE_DSN` back in `.env`, and then run
`nx-shop move -cancel` the same way: it works on the database `.env` names. What was sold on the new
database is not in it.
:::

**A move that was cut off**, by a power cut for example, never leaves two
databases that Shop starts on. Leave `.env` as it was and start Shop:

- It starts: the move was not finished, and you go on with the old database. To
  try again, give it a new, empty database, or put the unfinished `shop.db`
  aside when you were moving to SQLite.
- It says that Shop was moved from this database: everything is in the new one.
  Write the new one in `.env`, run `nx-shop move -cancel` once, and start Shop.

## After a panel restore

When the panel is restored from a backup, its accounts are as they were
then, and what Shop sold since may be gone from it. The panel tells Shop,
and Shop checks every account it sold against the panel.

An account the panel no longer has, or whose date or traffic is behind what
Shop's last order left it with, is listed under **Backup → After a panel
restore** with the order that paid for it. The dashboard says how many are
open.

1. Open each entry.
2. Settle it by hand: renew the account on the panel, or refund the order.
3. Mark it **Settled**.

**Check now** runs the same check at any time. The same list also shows a
gateway refund the gateway made after refusing it, for you to settle
([[shop-payments#refund]]).
