---
title: "Shop: import from MirzaBot"
description: "Move customers, wallets, agents, services, products and codes from MirzaBot or Faoxima into Shop, from the bot's MySQL dump."
order: 8.5
group: shop
tags: [addons, migration]
---

# Shop: import from MirzaBot {#shop-import}

Shop reads the MySQL dump of a MirzaBot (or Faoxima) bot and moves what it
keeps into your shop.

## Before you start {#before}

1. **Move the panel first** with nx-migrate ([[start/migrate]]). MirzaBot keeps no expiry or
   traffic of its own: it reads them from its panel. Shop finds each service
   on your NX panel by the account's name, which the migration keeps.
2. **Register Shop with the NX panel**, so it can read the accounts and the
   plans.
3. **Take the bot's dump**: `mysqldump <database> > mirza.sql`, or the
   backup your host makes. A `.sql.gz` works as it is.

## Look, then import {#run}

On **Import** in the admin, choose the dump and press **Look first**. Shop
shows what it found and what it would do:

- customers, and how many have a phone;
- agents, and how many are advanced ones;
- the wallets to credit, and the balances below zero;
- the services found on the panel, and the ones not found;
- the products with a panel plan of the same volume and days, and the ones
  without;
- gift and discount codes;
- the tables it left alone because they hold secrets.

Then press **Import**. One import, or its preview, runs at a time.
Comments, Windows line ends and `` `db`.`table` `` names in the dump are read.

## What moves {#what-moves}

Everything goes to your own shop, storefront 1.

| From MirzaBot | In Shop |
| --- | --- |
| Users | Customers, by Telegram id, with their name, phone and language; who referred whom |
| A balance above zero | The customer's wallet, in tomans |
| A balance below zero (an advanced agent's credit) | Left at zero and listed, for you to settle outside Shop: Shop's agents are prepaid |
| Agents and advanced agents | Agents on two levels, **MirzaBot n** and **MirzaBot n2**, priced from MirzaBot's products for that tier; the agency's end date |
| Services still on the panel (active, warned, on hold, ended, disabled) | Services bound to the panel account of the same name, with the customer's note as the label |
| Products of the customers' tier | Products from the panel plan of the same volume and days, at their price, **switched off** so you can look them over first |
| Gift codes and discount codes | Gift codes and percent codes, with their uses |

A phone is imported only when it has 8 to 15 digits, as the bot takes a shared contact. When MirzaBot has
several products of the same volume and days, a level takes the lowest
price. When a tier's prices cannot make a level, the result's **Skipped**
list says so and its agents stay ordinary customers.

Not moved: payment history, MirzaBot's per-user discount, texts and
settings. MirzaBot's panel passwords, gateway keys, admin passwords and
reseller bot tokens are never read.

Running the import again changes nothing already imported: a customer, a
wallet credit, a service, a product or a code is made once.
