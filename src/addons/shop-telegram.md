---
title: "Shop: the admin in Telegram"
description: "Pair your Telegram with your Shop admin account, open the admin inside Telegram, and use /admin and /find in the bot."
order: 9
group: shop
tags: [addons, security]
---

# Shop: the admin in Telegram

You can run [[shop|Shop]] from Telegram: the whole admin opens inside
Telegram, and the bot has two commands for the daily work.

## Pair your Telegram {#pair-your-telegram}

1. Sign in to Shop's admin in a browser, with your own account.
2. On **Set-up**, under **Your Telegram, as an admin**, press **Pair my Telegram**. Open the
   link or scan the QR code, and press **Start** in the bot.

The Telegram account is now bound to your admin account. It approves receipts
as before, opens the admin inside Telegram as you, and reaches the bot's admin
commands. Each admin pairs their own Telegram; one Telegram account belongs to
one admin.

Telegram accounts paired before this release approve receipts only. **Set-up**
marks them *receipts only*: pair again from your own sign-in to bind one to
you.

**Security** shows the Telegram account bound to you, and **Unpair** ends the
binding, and every sign-in made inside Telegram with that account. Removing an
approver on **Set-up** ends both too.

::: warning
Inside Telegram, Shop does not ask for your password or your two-step code:
the bound Telegram account is the key. Keep it as safe as your Shop account,
and unpair a Telegram account you no longer control.
:::

## The group's commands {#group-commands}

Send these in your admins' group, by an approver:

| Command | Where | What it does |
| --- | --- | --- |
| `/receipts` | the topic for receipts | Receipts are posted there, and the group is the shop's group |
| `/tickets` | a topic of that group | Support tickets are posted there ([[shop-support#tickets]]) |
| `/sales` | a topic of that group | A message per sale goes there ([[shop-support#group-reports]]) |
| `/errors` | a topic of that group | A message per failed order goes there |

`/sales`, `/errors` or `/tickets` sent in the group's General topic posts
there, not in the receipts' topic. Sending `/receipts` in a different group
moves everything to that group, and the other three commands must be sent
again there.

The daily report ([[shop-support#group-reports]]) is sent at its hour or,
when Shop was down or Telegram refused it then, at the next hour that day
Shop is running. A report sent late covers the same 24 hours it would have
covered at its hour. Its payment lines name the methods in the group's language.

## The admin inside Telegram {#the-admin-inside-telegram}

Send `/admin` to the bot. Its answer has **Open the admin**, which opens Shop's
admin as a mini-app, signed in as you. It works on a phone, in Telegram Web and
in Telegram Desktop. On a narrow screen the menu is behind the button at the
top, tables scroll sideways and dialogs take the screen's width. Telegram's
back button goes back a page.

A sign-in inside Telegram lasts a day, and only while your Telegram account is
bound to you. The word Telegram gives the admin to sign in with is good for an
hour after you opened it: when a sign-in fails after that, open the admin from
the bot again.

This needs what the customers' mini-app needs: a public address with HTTPS and
a certificate a CA vouches for ([[shop-portal]]). Without one, `/admin` says
so, and the commands below still work.

## /admin {#admin}

`/admin` shows today's and the last 30 days' sales per currency, the receipts
waiting, the open mismatches, and whether new sales are paused. Its buttons
open the admin, find a customer, and list the receipts waiting, each with
approve and reject. `/receipts` sent to the bot lists the receipts waiting
too (in a group it picks where receipts go). Once your Telegram is bound,
the bot's main menu has **🛠 Admin**, which opens the same screen.

A Telegram account that only approves receipts and is bound to no admin gets
an answer saying how to bind it when it sends `/admin`, `/find` or
`/receipts`.

The admin opens at Shop's public address with the admin's path after it. If
the public address you set already ends with that path, Shop does not add it
again.

## /find {#find}

`/find` followed by a name, an email, a phone number, a Telegram id, or `#` and
the customer's number finds a customer. `/find` alone asks for it; you can also
share the customer's contact instead. Several matches give a short list to pick
from.

A customer's card shows their contacts, wallet, services and last five orders,
with these buttons:

| Button | What it does |
| --- | --- |
| **Credit the wallet** | Adds an amount you type, in the shop's currency or one the wallet holds. |
| **Cancel** / **Resume** | Cancels a service with the part not used back in the wallet, or switches a cancelled one on again ([[shop#cancel-and-delete]]). |
| **Refund order** | Puts what is left of the last order back in the wallet. |
| **Open in the admin** | Opens the customer's page in the admin, for anything else. |

Each button checks that your Telegram account is still bound when you press
it. Every action is the one the admin web makes: money moved is booked under
your admin name, and the other actions are in Shop's log under it. The commands work in the private chat with the bot only; a Telegram
account that is not bound gets the customers' bot.
