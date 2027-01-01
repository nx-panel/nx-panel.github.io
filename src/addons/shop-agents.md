---
title: "Shop: agents"
description: "Let customers resell through Shop: price levels, prepaid agent wallets, their statement, and how their accounts show on the panel."
order: 6
group: shop
tags: [addons, resellers]
---

# Shop: agents

An agent is one of your [[shop|Shop]] customers who resells. It buys services
for its own customers at its **level's** price, from a wallet it tops up
first, and hands each link over itself. Set agents up on the **Agents** page
of Shop's admin.

An agent lives in Shop only. It is not a [[~reseller]] on the panel and has
no panel account. If you want a reseller who logs in to the panel and
manages its own users there, see [[use/resellers]]. An agent who sells under
its own bot, brand and prices gets a storefront ([[shop-storefronts]]).

## Levels

A level is the price for a group of agents:

- **A percent off** the shop's price of every product.
- **Its own price** for any product you name, in place of the percent.
- **A referral reward**, what the agent's referral link pays it for the
  customers it brings. One of four:
  - the same as the shop: the shop's own percent and fixed amount, as for any
    customer;
  - no referral reward: nothing, not even the fixed amount;
  - the level's own percent, on the first order only;
  - the level's own percent, on every order.

  With its own percent, the shop's fixed first-order amount still applies
  ([[shop-promotions#referrals]]). A level made before this choice existed
  keeps what it did: its own percent on every order when one was set, the
  shop's terms when not.

Changing a level changes the prices of every agent on it from their next
order. A level some agent is on cannot be deleted.

## Making an agent

Pick a customer (one who has started the bot or signed in to the web app), a
level and a **tag**. An empty tag takes the customer's name. The customer is
an agent at once. Ending the agency makes it an ordinary customer again; it
keeps its wallet and its services. Ending it by hand also clears its end
date: an agent made again starts with none.

The customer is told when they become an agent and when the agency ends; untick
**Tell the customer** to do either quietly. Moving an agent to another level or
changing its tag tells nobody.

## Applying {#applying}

Switch on **Settings → Take agency applications** and the main shop's
customers see **🤝 Apply for agency** in the bot (and on the web app's
**Wallet** page). A few lines about themselves become an application; your
group is told. On **Agents**, approve it with a level or turn it down. The
customer is told either way.

## End date and monthly minimum {#terms}

- **An end date** per agent: the agent is told a week before and on the day,
  and then the agency ends.
- **A monthly minimum** per level, in your shop's currency: on the first
  day of each month Shop measures each agent of the level on the month
  before. One month short, the agent is warned; a second month short in a
  row, the level's action applies: **End the agency** or **Move down a
  level**. For a seller, what its storefront sold counts too, at the
  wholesale price, beside what it bought itself.

An agency that ends this way, if the agent is a seller, switches its
storefront off; its money stays in its wallet ([[shop-storefronts]]).

## What an agent sees

- **In the bot**, the menu has **Agent panel**: its level, its tag, its
  wallet and the last movements of it. The lists show its prices. Buying a
  new service asks which customer it is for (or no name), and the services
  list names each service that way.
- **In the web app**, the buy page has the same name field, the prices are
  its own, and the Wallet page shows its level and statement.

The rules:

- An agent pays from its wallet only; nothing is sold on credit. It tops up
  like any customer, or you credit its wallet on the **Agents** page.
- A discount code does not apply to an agent's price: the level is its
  discount.
- Renewals, extra traffic and automatic renewal of its services are at its
  price too.

## On the panel

The agent's customers are not Shop's customers, and the panel learns nothing
about them. Each account an agent buys carries the agent's **tag** as its
**group** label, so on the panel's [[use/users|users page]] you can filter,
count and bulk-edit one agent's accounts. Shop writes the label right after
the account is made, replacing the plan's group on that account.

## The statement

An agent's statement is on the **Agents** page, in the bot's agent panel and
on the web app's Wallet page. It is read from the wallet's own ledger: every
top-up, purchase, refund, payout, gift and referral reward, with the balance
after each. The last balance is the wallet.
