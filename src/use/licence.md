---
title: "Licence"
description: "See what your licence allows, buy, renew or move one from the License page, and know what happens at the cap and at expiry."
order: 26
group: access
tags: [licence]
---

# Licence

The [[~licence]] sets how many users and nodes the panel serves. Everything
else, every protocol and every feature, is the same on every install, licensed
or not. This page covers the **License** page, which only the main admin can
open.

<NxShot page="license" alt="The License page: the status, the buy or renew button, the limits and usage table, and the licence key field" />

## The free tier

Without a licence the panel runs on the free tier: **50 users and 2 nodes**.
A banner at the top of every page says so, with a link to the **License**
page.

## The License page

| Part | Shows |
| --- | --- |
| **Status** | **Licensed**, with the name it was issued to, or **Free tier** with the reason, such as *No license installed* or *License expired* |
| **Recheck online** | asks the licence service now and says what happened |
| **Last verified check-in** | when the licence service last confirmed this licence, or that the panel is still [waiting for its first answer](#first-check-in) |
| **Buy a licence** / **Renew or upgrade** / **Move the licence to this machine** | opens the checkout (below) |
| **Limits & usage** | for users and nodes: how many you have (**Used**) and how many the licence covers (**Allowed**). A count over the limit is shown in red. The expiry date is under the table. |
| **License key** and **Activate** | for a key you received by hand |
| **Buyers' Telegram group** | an invitation to the buyers' private group, on a licensed panel ([below](#buyers-group)) |
| **Contact about the licence** | a form that writes to the vendor, once a licence is installed ([below](#contact)) |
| **Contributor key** | only while an addon has registered one: its fingerprint, how it is sent and since when ([below](#contributor-key)) |

## Buying a licence

1. Open **License** and press **Buy a licence**. The vendor's checkout page
   opens in a new tab, in the panel's language.
2. Choose a plan and pay with one of the methods the page offers. There is no
   account to create; for a first licence the page asks for a Telegram
   username or an email address, so the vendor can reach you.
3. Come back to the panel. It says
   *Waiting for the payment — the licence installs itself once it is confirmed*.

There is no key to paste. Once the payment is confirmed, the licence installs
itself within a minute or two and the page says **Licence installed**. A
payment by receipt waits until the vendor has approved it; the page says so,
and you can close the tab meanwhile.

If the browser blocked the new tab, use the link the page shows instead
(**Open the checkout page**). The checkout link works only for the panel that
opened it.

A key the vendor sends you by hand still works: paste it into
**License key** and press **Activate**.

## Renewing and upgrading

On a licensed panel the button reads **Renew or upgrade**. The checkout page
shows every plan this licence can move to, already priced:

- **Renewing** the same plan adds a period after the current expiry, so
  renewing early loses nothing.
- **Upgrading** to higher caps charges the difference for the days you have
  left, and keeps the expiry.
- **Upgrading to higher caps on a longer period** (monthly to yearly) charges
  that difference plus the new plan's price, and adds its period after the
  current expiry: a yearly upgrade gives you a year.

An expired licence renews the same way, and is back as soon as the payment is
confirmed.

## Moving to a new server

A licence is tied to the server it was installed on. To take it to a new
server, use the **Move** action:

1. On the old server, open **License** and press **Release the licence**. This
   panel falls back to the free tier at once and the licence is held for the
   move. Skip this and the move waits until the old server has been silent for
   72 hours, or for the vendor to approve it.
2. Install the panel on the new server and restore your backup in the setup
   wizard (**Moving from another server? Restore a backup**). See
   [[use/backup]]. The new panel starts on the free tier.
3. Open **License** and press **Move the licence to this machine**. Confirm
   the move on the checkout page. Moving is free.

A released licence moves at once, within two moves a year. Otherwise some moves go through at once and
others wait for the vendor to approve them, and the page says which; the
licence installs itself once the move is approved. Two moves a year go through
without the vendor. After a move the old server falls back to the free tier.

If **License** says *Clone detected* after you restored a backup or reinstalled
the panel on the same server, nothing was banned: the licence service saw an
older copy of the panel's data. Write to the vendor with the contact form on
the same page and the flag is cleared.

## At the cap and at expiry

Past a cap, nothing is deleted:

- The rows beyond the cap are listed and marked **Outside licence**. The
  first users and nodes, by the order they were created, stay inside the
  licence.
- A row outside the licence is served on no node and cannot be edited. You can
  open it to view it and you can delete it.
- Delete rows to make room, or license more, and the marked rows are served
  again.

The same happens when a licence expires: the panel falls back to the free
tier's 50 users and 2 nodes, and marks the rest. There is no grace period after
the date. The panel warns before it:

- a banner on every page from seven days before the expiry;
- the `panel.license_expiring` event 30, 14, 7 and 1 days before, which you
  can send to [[use/telegram|Telegram]], [[use/email|email]] or a
  [[use/webhooks|webhook]].

Creating a user or a node past the cap is refused with a message saying the
licence limit was reached.

## Staying in contact

The panel needs to reach `license.nx-panel.org` over HTTPS. If it cannot
for 14 days, it runs on the free tier until it can again, and a banner warns a
week before that happens. If the server sits behind a firewall, allow
outbound HTTPS to that address. **Recheck online** tries straight away.

### The first check-in {#first-check-in}

A licence counts for 14 days from the day it was issued, renewed or changed,
and after that only once the licence service has confirmed it to this panel.
Until then **Last verified check-in** reads
*Not yet: waiting for the licence service's first answer*. You meet it in
three places:

- after you paste a key by hand;
- after you restore a backup on another server;
- once, on the first start after updating from v0.4.2 or older.

With the service in reach the panel asks as it starts, or as you press
**Activate**, and there is nothing to do. If it cannot reach the service and the
licence is older than 14 days, the panel runs on the free tier and asks again
every minute until it gets its answer. So before you update, check that the
server can reach `license.nx-panel.org`.

## Contact about the licence {#contact}

Once a licence is installed, the **License** page has a form under
**Contact about the licence**. Use it for problems with the licence only:
activation, payment, a move or a clone verdict. It stays open when the licence
has expired or was refused, which is when you need it. To report a fault of
the panel or ask for a feature, open an
[issue on GitHub](https://github.com/nx-panel/panel/issues) instead.

1. Write what happened and since when, and press **Send**. The message is text
   only, up to 4,000 characters.
2. The answer appears on the same page. While one waits for you, a banner on
   the other pages says so.

These go with every message: the licence key itself, this install's id, this
server's hardware ID and the panel's version. The text of the message also
reaches the vendor over Telegram, so do not write passwords or other keys in
it.

The panel does not store the conversation. It is kept by the licence service
and belongs to this install, so after a reinstall or a move to another server
the form starts empty.

The form is closed for a licence that has not been paid for yet, and opens once
the payment is confirmed. A panel that never had a licence has no form: the
vendor's contact details are at the bottom of the checkout page.

## Buyers' Telegram group {#buyers-group}

A private group for people who run NX with a licence. To join:

1. Open **License** and press **Get an invitation link** under
   **Buyers' Telegram group**. Right after a purchase, the checkout page has a
   button for it too.
2. Open the link. It starts a chat with the group's bot, works for one Telegram
   account and expires within a day.
3. Press the bot's button and ask to join.

| Who opens the link | What happens |
| --- | --- |
| The Telegram account you gave when you bought the licence | gets in at once |
| Any other account: a colleague, or yours if you gave an email address | waits until the vendor approves it; the bot sends the answer |

For one more person, press **Get a link for another account** and send them the
new link. Whoever opens it is tied to your licence.

The bot writes to members three days before the licence ends. Without a
renewal, everyone who joined on it leaves the group three days after the end.
After renewing, send `/start` to the bot to come back.

Joining needs a licence in force with a confirmed payment. If the page says the
licence needs the vendor's attention first, write to them with
[the form](#contact).

## Contributor key

An addon that shares path data with NX — NX Insight, once its sharing is
turned on — registers a key with the panel. While one is registered:

- a licensed panel sends the key's public half with each licence check, which
  carries nothing else new;
- a panel without a licence sends it to `license.nx-panel.org` in a check-in
  of its own — the key, this install's id and the panel's version — every six
  hours, and once more when the key is removed;
- a panel whose licence the check refuses sends both, so the key still
  arrives. A key the licence service refuses is held as refused until the
  next check.

NX uses it to tell which licence, or none, stands behind what the addon
shares; the addon never sees the licence. Nothing is sent while no addon has
registered a key. Deleting the addon or its API token removes the key within
a minute, and the licence service is told. The **License** page shows the
key's fingerprint, how it is sent and since when.

## Questions and refunds

For a question about your licence, use [the form](#contact) on the **License**
page. There is no refund button in the panel or on the checkout page. The vendor's
Telegram, email address and phone number are at the bottom of every checkout
page.

## Related pages

- [[use/users]] and [[use/nodes]]: the rows a licence counts.
- [[use/backup]]: moving the whole panel to a new server.
- [[use/dashboard]]: the **License** tile.
