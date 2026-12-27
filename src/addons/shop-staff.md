---
title: "Shop: staff and activity"
description: "Give each person who works in your shop their own account with a role, Support, Sales or Manager, and read who did what in the activity log."
order: 8.7
group: shop
tags: [addons, security]
---

# Shop: staff and activity {#shop-staff}

Each person who works in your [[shop|Shop]] can have their own account, with
the role their work needs. The role holds everywhere: in the admin, in the bot
and on the buttons of your receipts' group. **Staff**, in the admin, is where
a Manager adds people and reads what everybody did.

## The three roles {#roles}

| | Support | Sales | Manager |
| --- | --- | --- | --- |
| Read, answer and close tickets | yes | yes | yes |
| Find a customer, open their page and their services | yes | yes | yes |
| Orders | read | read | everything |
| New configs, a new link, a service's name, lifting a flood ban | yes | yes | yes |
| Approve or refuse a transfer ([[shop-support#transfer]]) | yes | yes | yes |
| See, approve and turn down card receipts | no | yes | yes |
| Turn a receipt down after its approval, refund, credit or pay out a wallet, cancel or delete a service | no | no | yes |
| Link a panel account to a customer, move a service to another customer | no | no | yes |
| Work on many customers at once, CSV exports ([[shop#customers-list]]) | no | no | yes |
| Products, prices, settings, cards, broadcasts, reports, storefronts, backup, staff | no | no | yes |

- **Sales** decides the receipts paid to your own cards, those of a seller's
  customers included when the seller sells for you. A receipt on a seller's
  own card is the seller's ([[shop-storefronts]]).
- **Support** sees a customer's contacts and wallet balance, but not their
  statement, payments or receipts.

After signing in, Support lands on **Tickets** and Sales on **Receipts**. The
menu shows only the pages of the role.

The admin accounts you had before Shop v0.5.0 are Managers. Staff are your
own: a seller has one account for its storefront.

## Add a person {#add-a-person}

1. On **Staff**, type a username, pick the role and press **Add**.
2. Shop shows a password, once. Give the person the username and the
   password.
3. They sign in, change the password on their **Security** page, turn on
   two-step sign-in there and pair their own Telegram
   ([[shop-telegram#pair-your-telegram]]).

The list shows each person's role, their last sign-in, whether two-step
sign-in is on and their Telegram account.

- **A role** is changed in the list and holds at once, for a session already
  open too.
- **New password** makes another one, shown once, signs the person out,
  turns their two-step sign-in off and unpairs their Telegram account, which
  no longer opens the admin from the bot or approves receipts. One press
  covers a lost password, a lost authenticator app and a lost phone. Shop
  says all this when you press the button, and asks you to press again. The
  person signs in with the new password, turns two-step sign-in on again on
  their **Security** page and pairs their Telegram there
  ([[shop-telegram#pair-your-telegram]]). A password they change themselves
  on **Security** keeps their Telegram paired. A Manager gives one to any
  other member, another Manager too.
- **Remove** ends their sessions and unpairs their Telegram. What they did
  stays in the activity log.

The last Manager can be neither removed nor given a smaller role. Nobody
changes their own role, removes themselves or resets their own password on
this page.

### A Manager's lost password {#manager-password}

Another Manager gives the new password with **New password**, as for anyone
else. When there is no other Manager to ask, set one on Shop's server, as
root:

```bash
systemd-run --quiet --pipe --collect --description=nx-shop \
  --property=EnvironmentFile=/opt/nx-addons/shop/.env \
  /opt/nx-addons/shop/bin/nx-shop admin reset-password -user NAME -pass …
```

With Docker, in `/opt/nx-addons/shop`:

```bash
docker compose run --rm shop admin reset-password -user NAME -pass …
```

- Run it as written. `systemd-run` hands the command the install's answers
  in `.env`, as the service gets them. Started bare from a shell,
  `bin/nx-shop` does not read them: on PostgreSQL it would open a new, empty
  database in `data/` and make the account there, not in your shop.
- The password is at least 10 characters. The command also turns the
  account's two-step sign-in off, ends its sessions and unpairs its Telegram,
  as **New password** does. Sign in, then pair again on **Security**.
- Type the username as **Staff** lists it. A name Shop does not know is made
  a new Manager, and the command says so: `there was no admin "NAME"`. After
  a typing mistake, sign in and remove that account on **Staff**.

## Staff in Telegram {#staff-in-telegram}

Everyone pairs their own Telegram account, and the role is checked each time a
command or a button is used, on an old message too:

- `/admin` shows a Manager the sales, and Support and Sales what waits for
  them. It opens the admin with the pages of the role.
- `/find` works for all three. Only a Manager's card of a customer has the
  buttons that move money or cancel a service.
- `/receipts` and the buttons under a receipt are for Sales and Managers.
- **↩️ Answer** under a ticket and the buttons under a transfer are for all
  three.
- Choosing the group's topics is a Manager's
  ([[shop-telegram#group-commands]]).
- A backup sent through Shop's bot goes to Managers only, and to the accounts
  below ([[shop-backup]]).

### Telegram accounts with no account in Shop {#receipts-only}

A Telegram account paired in a version before v0.5.0 may belong to nobody's
account. Such an account still approves and turns down every receipt, chooses
where the group's posts go ([[shop-telegram#group-commands]]) and receives the
backups the bot sends. It does not open the admin. **Staff** lists these under
**Paired in Telegram, with no account**, each with the tag **No account**.
Make an account for each person and have them pair from it, or press
**Remove**.

From v0.5.0 a pairing link is always tied to the admin who is signed in, and
pairing another Telegram account takes the earlier one off.

## The activity log {#activity}

**Activity**, below the staff, lists what the staff did in the admin, *in the
bot* and *in the group*: when, who, what, for which customer and the amount.
Filter it by person, action and dates. A customer's page shows a Manager the
same list for that customer.

- Everything that changes something is listed, not only money: answers to
  tickets, new links, products, codes and sign-in settings too.
- A change of settings is listed by its page. The values, passwords and tokens
  are never kept.
- A CSV export is listed too, under **CSV exports**: which sheet, how many rows,
  and whether a filter or a search narrowed it. The text of the search is not
  kept.
- What Shop does by itself is not listed: a receipt approved by the bank's SMS
  or by the rule, or an automatic renewal.
- What a seller does in its own storefront is not listed.
- A row is kept for a year. The log starts empty when you update to v0.5.0.

The books stay the source for money: a customer's statement and the orders
name who approved, refunded and credited, from before the log too.

## Before you go back to an older version {#downgrade}

::: danger Remove Support and Sales first
Shop v0.4.0 and older know no roles: there, a Support or Sales account has
full access to the admin. Before you install an older version, remove these
people on **Staff**, or make them Managers if that is what you want.
:::
