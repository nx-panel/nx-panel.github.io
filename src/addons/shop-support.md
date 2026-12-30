---
title: "Shop: support and service"
description: "Support tickets in the bot, the web app and your group; help pages for customers; new configs, a new link and transfers of a service; the group's daily report; a phone gate; the flood guard."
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
  admin bound to that storefront may answer, in any role
  ([[shop-telegram#pair-your-telegram]], [[shop-staff]]).
  Send `/tickets` in a topic of that group to put the tickets there.

The customer never sees which admin answered: an answer is signed
"Support". A customer's new message opens an answered or closed ticket
again; a closed ticket opened this way counts toward the three.

### Switch tickets off {#tickets-off}

If you would rather have customers write to your support contact, untick
**Support tickets** under **Settings**. The bot and the web app then show the
contact alone. Write the support contact first: without one, tickets stay on.

A ticket that is already open can still be answered, by you and by the customer,
until it is closed. A closed one can no longer be opened again.

A seller sets its own on its **Bot** page, or follows yours.

## Help for customers {#help}

On **Help**, write what customers ask most, such as how to connect on each
device. Customers read it under **❓ Help** in the bot's menu, on a service and
under the message that brings a new service's link, and on the **Help** tab of
the web app. The button appears once a section is on and has a text.

1. Press **Add a section**.
2. Give it a **Title** and a **Text** in each of your customers' languages, and
   an **Emoji** if you like. The text is plain, up to 3,500 characters; web
   addresses in it become links.
3. Add a **Video link**, an address that starts with `https://`, shown as a
   button, and a **Picture**, PNG or JPEG up to 5 MB and 12.6 megapixels, so
   an ordinary 12-megapixel phone photo passes, with neither side more than
   ten times the other. Shop stores it smaller, 300 KB at most, and removes
   where it was taken. Videos are not uploaded to Shop.
4. Look at **As customers see it**, turn on **Shown to customers** and press
   **Save**.

Up to 30 sections are shown in the order you give them; a shop with one section
opens it at once. A customer whose language is left empty reads the
storefront's main language, then English, then any other the section is
written in. A
section with a title and no text is a draft: customers do not see it.

A seller writes its own on its **Help** page. While it has none, **Start from
the shop's own help** copies the sections you have on, switched off: they may
name your support, so the seller reads them before turning them on.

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

**➕ More traffic** shows on a service only when the customer has a traffic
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
- **Trials can be renewed**, on by default. Off, a trial offers a new service
  instead of renewal and extra traffic ([[shop#renewing-a-trial]]). This one is
  the same for every storefront.

A seller sets its own on its **Bot** page, or follows yours.

## Transfer a service to someone else {#transfer}

A customer can hand a service to another customer of the same storefront. Under
**Settings**, **Customer buttons**, set **Transfer by customers**: **Off** (the default), **With the shop's approval** or
**Without approval**. A seller sets its own on its **Bot** page.

1. On the service, the customer presses **🔁 Transfer to someone**, in the bot
   or the web app, and gets a link. It works once and for a day. The
   customer can cancel it until the service has moved, also while it waits
   for approval.
2. The receiver opens the link in the bot, sees the service's name and what is
   left of its traffic and days, and presses **✅ Accept, keep the link**,
   **🔗 Accept, with a new link** or **❌ Decline**.
3. Without approval the service moves at once. With approval, one of your
   staff approves or refuses it first.

Keeping the link leaves it with the earlier owner too, who can go on using it.
With a new link, the old link and configs stop and only the receiver gets the
new ones. Anyone who opens the transfer's link can take the service, so the
customer sends it to the receiver only.

The service moves with its remaining traffic and days. The wallet and past
orders stay with the earlier owner; the automatic renewal and the customer's
own name for the service are cleared. On the panel, the account's contact
details become the receiver's.

**Approval** is asked in the topic of the sales messages in your group
([[shop-support#group-reports]]) or, when you have no group, from each admin
with a paired Telegram. It also waits on **Customers**. After 7 days without
an answer the request lapses. Both customers are told how it ended: by the bot,
or by email when they have no Telegram. The group gets a message for every
service that changed hands.

A transfer is refused, with the reason, for:

- a trial, a cancelled service, or one no longer on the panel;
- a service with an order of its owner that waits for payment, or with an
  order that is being made;
- a service whose delete is unfinished: the customer is told to contact the
  shop, and the service has the tag **delete unfinished** on the customer's
  page in the admin. It takes no cancel, resume or renewal meanwhile either,
  and money that comes in for an order placed before stays in the wallet.
  When the panel turns out to still have the account, Shop drops the delete by
  itself: within the hour, or sooner, two minutes or more after it failed,
  when something is asked of the service or money comes in for the customer.
  The orders that waited are then paid from the wallet. Otherwise a Manager
  deleting the service again finishes it;
- a service on which another customer's receipt is being checked: decide that
  receipt first;
- a customer of another storefront;
- an agent, as the giver or the receiver;
- a service that was transferred less than a day ago.

Another customer's unpaid order on the service is cancelled by the transfer,
and that customer is told.

A service that has expired can be transferred. Receiving works in the bot
only, so a storefront with no bot offers no transfers.

### Move a service yourself {#move}

On a customer's page, **Move to another customer** beside a service moves it
at once, whatever the setting, for instance for someone who lost their
Telegram account. Find the other customer, choose whether to **Make a new
subscription link** and press **Move**. Both customers are told. Only a
Manager can do this ([[shop-staff#roles]]); the limit of once a day does not
apply.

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
- **A message for every sale**, in the topic where you send `/sales`: a new
  service, a renewal or extra traffic, the service's name and how it was paid.
  In your own wording under **Bot texts** these are `.Kind`, `.Service` and
  `.Method`.
- **A message for every failed order**, in the topic where you send
  `/errors`.

A message whose topic you have not set goes to the receipts' topic.

### Customers' ratings {#ratings}

**Ask for a rating (days)** under **Settings** has the bot ask a customer for 1
to 5 stars, that many days after a service was first paid for. It takes up to 30
days; 0, the default, asks nobody.

The answer is posted in the group, in the topic where you send `/sales`, with
the product and the service. It is also shown beside the service on the
customer's page. In your own wording under **Bot texts** the post is
`report.rating`.

Each service is asked about once, while it runs, and the first press counts. Of
several bought in one order, only the first is asked about.
Trials, services bought by agents and those marked as tests are not asked about.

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
