---
title: "Shop: support and service"
description: "Support tickets in the bot, the web app and your group; new configs and last online for a service; the group's daily report; a phone gate; the flood guard."
order: 6.6
group: shop
tags: [addons]
---

# Shop: support and service {#shop-support}

What Shop does for a customer after the sale, and what your admins' group
hears. Each part works per storefront: a seller's customers write to the
seller, and a seller's group hears its own sales ([[shop-storefronts]]).

## Support tickets {#tickets}

A customer opens a ticket instead of writing to a person:

- **In the bot**, every customer's menu has **💬 Support**. It lists their
  tickets and shows your support handle, if you set one. The next message
  is the ticket: text, or a picture with a caption, sent as a photo or as
  a file. A reply is written the
  same way, and the customer may close a ticket.
- **In the web app**, the **Support** tab does the same, in text.

A customer has at most three tickets open at once; a message is up to 4,000
characters. A customer writes at most 10 messages in 10 minutes across their
tickets; past that, the web app tells them to write again in a few minutes.

You answer in either of two places:

- **Tickets** in the admin lists them by state (waiting, answered, closed)
  and shows a ticket's thread with its pictures. Your reply reaches the
  customer through their own storefront's bot.
- **The group.** Each customer message is posted in your receipts' group
  with an **↩️ Answer** button. Press it and the bot asks for the answer in
  your private chat with it; your next message there is the answer. Only an
  admin bound to that storefront may answer ([[shop-telegram#pair-your-telegram]]).
  Send `/tickets` in a topic of that group to put the tickets there.

The customer never sees which admin answered: an answer is signed
"Support". A customer's new message opens an answered or closed ticket
again; a closed ticket opened this way counts toward the three.

## New configs {#new-configs}

A customer who thinks their config was shared presses **🔄 New configs**
on the service, in the bot or the web app. You can do the same from the
customer's page in the admin.

The account gets new credentials on the panel. Every device holding the old
configs stops, and the customer imports them again from **the same link**:
the subscription address does not change. New configs can be made once in
ten minutes per service.

## A new subscription link {#new-link}

When the link itself was shared, posted in a group or left on a lost phone,
new configs are not enough: whoever has the link takes the new ones at their
next update. **🔗 New subscription link**, beside New configs in the bot,
the web app and the customer's page in the admin, gives the service a new
link and new configs at once. The old link stops working, and the new one
is shown straight away. New configs and a new link share the ten minutes:
one or the other, once in that time.

## The customer buttons {#customer-buttons}

**➕ Extra traffic** shows on a service only when the customer has a traffic
product to buy, so a shop that sells none never shows it.

Under **Settings**, **Customer buttons** decides the rest, for the bot and
the web app:

- **Customers may make new configs** and **Customers may make a new
  subscription link**, both on by default. Off, the button is gone and a
  customer cannot make them; you still can, from the customer's page. A
  button the bot sent before shows the service again instead.
- **Keep the trial button after it is used**, off by default. On, a customer
  who took the trial still sees the button; pressed again, it answers with
  the text `trial.used`.

A seller sets its own on its **Bot** page, or follows yours.

## Last online {#last-online}

A service shows when it last carried traffic ("online now" within a minute
and a half) and when a client last took its configs, with the client's
name. Both come from the panel.

## The group's reports {#group-reports}

Under **Settings** (a seller: **My shop**), the reports your receipts'
group hears, each off until you switch it on:

- **A daily report** at an hour you choose (UTC): the last 24 hours' sales,
  new customers, payments by method, refunds, trials, tickets opened, and
  what your customers' wallets hold.
- **A message for every sale**, in the topic where you send `/sales`.
- **A message for every failed order**, in the topic where you send
  `/errors`.

A message whose topic you have not set goes to the receipts' topic.

## Phone gate {#phone-gate}

On the same card, you can ask customers for their phone number before they
buy, before a trial, or both. The bot shows Telegram's own **📱 Send my
number** button. The number is kept only when the contact is the sender's
own, and, when you list country codes such as `+98 +7 +86`, only when it
starts with one of them. The customer then goes on.

A customer of the web app is told to send the number in the bot first.

## The flood guard {#flood-guard}

The bot answers one chat at most 20 messages and presses in any ten seconds;
commands in a group and the receipt buttons are counted too.
Past that it stops answering that chat for a few seconds and says so once.
After the third flood within an hour the chat is silenced for an hour; the
customer's page shows it, with **Lift** to end it early. Nobody else's
answers slow down.
