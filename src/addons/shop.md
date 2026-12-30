---
title: "NX Shop"
description: "Sell your panel's plans through a Telegram bot and a web app: install Shop, set it up, and find your way around its admin."
order: 3
group: shop
tags: [addons, plans]
---

# NX Shop

NX Shop is the official [[~addon]] that sells your panel's
[[~plan|plans]] to customers: products, orders, a wallet, card-to-card and
gateway payments, a Telegram bot, a web app, discount and gift codes,
referrals and agents. This page covers installing Shop and its admin; the
pages after it cover each part in depth.

## How Shop fits with the panel

Shop is separate software with its own database. The money is in Shop's
database and the accounts are in the panel's:

- A customer buys in the bot or the web app and pays into their **wallet**.
- Shop asks the panel to create, renew or top up the account, through the
  token you approved at install.
- The customer gets their [[~subscription]] link from Shop.

Shop checks no licence of its own; the panel does. When the panel refuses a
new account because its [[~licence]] is full, Shop returns the order's money
to the customer's wallet at once, tells the customer why, tells your admins'
Telegram topic, and pauses new services and trials for an hour. Renewals and
extra traffic go on. Upgrade the licence or make room, then press **Reopen
sales** on Shop's dashboard.

## Install

The recommended way is from the panel: **Addons → Browse**, pick **NX
Shop**, answer its questions, and let the panel install it on its own
server, over SSH, or give you a command to run. The panel registers Shop
once it answers. Every way to install is in [[directory]].

By hand, on a Linux server, as root:

```bash
curl -fsSLO https://raw.githubusercontent.com/nx-panel/shop/main/install.sh
sh install.sh --method script --opt port=8095 \
  --panel-url https://panel.example.com --claim-code XXXX-XXXX-XXXX-XXXX
```

`--method script` runs the binary under the systemd unit
`nx-addon-shop`; `--method docker` runs Shop's compose stack. Everything
lives in `/opt/nx-addons/shop`: the answers in `.env`, the data in
`data/`.

### The install's questions

| Option | Default | What it sets |
| --- | --- | --- |
| `port` | `8095` | The port Shop listens on. With HTTPS on, its only port. |
| `database` | `sqlite` | `sqlite` keeps everything in `data/`; `postgres` uses a server you run. |
| `database_dsn` | | The PostgreSQL connection, asked only for `postgres`. |
| `admin_username` | `admin` | Shop's own admin account. |
| `admin_password` | | Its password, 10 characters to 72 bytes. Change it in Shop afterwards. |
| `base_path` | drawn at random | The path Shop's admin and API are under. Customers' pages (`/app/`, `/pay/`) stay at the root and never show it. Empty puts the admin at the root. |
| `public_url` | | Where customers reach Shop, `https://<host>:<port>`. With HTTPS on it names Shop's port (443 when it names none). |
| `https` | `panel` in the panel's form, `off` by hand | How Shop serves HTTPS: `panel`, `acme`, `acme-http`, `self-signed` or `off`. See [[shop-portal#https]]. |
| `trusted_proxies` | | Only behind a reverse proxy — the panel's ingress, nginx, a CDN: its addresses or ranges, such as `127.0.0.1`. Shop then reads the visitor from their `X-Forwarded-For` and HTTPS from their `X-Forwarded-Proto`, so limits count each visitor apart. Empty trusts no header. |
| `listen` | | Empty: every interface. `127.0.0.1` only when a reverse proxy on the same server stands in front, so nothing reaches Shop around it; the panel, customers and gateways then reach it through that proxy. In Docker the port is published on this address. |

Give Shop an address of its own, never one beside the panel's. Telegram opens
the mini-app only over HTTPS.

### Update and remove

- **Update**: run `sh install.sh` again, or press **Update on its host** in
  the panel. The answers and the data are kept.
- **Remove**: `sh install.sh --uninstall`, adding `--purge` to delete the
  data too. Take a [[shop-backup|backup]] first.

## Set-up

Open Shop's admin at its address and base path: `install.sh` prints it, and
the panel opens it from Shop's row. **Set-up** is a checklist of Shop's own
work, and nothing forces its order:

1. **Telegram bot**: make a bot with BotFather and paste its token. Use a bot
   of Shop's own, not the panel's or the notifier's.
2. **Your Telegram, as an admin**: open the link or scan the QR code and
   press Start. The Telegram account is bound to the admin you are signed in
   as: it approves receipts, opens the admin inside Telegram and uses the
   bot's admin commands ([[shop-telegram]]). Other people get accounts of
   their own on **Staff** ([[shop-staff]]).
3. **Receipts group**: add the bot to your admins' group and send `/receipts`
   in the topic you want receipts in.
4. **Cards for card-to-card**, if you take them ([[shop-payments]]).
5. **Products**, picked from the panel's plans.
6. **Sign-in by email or SMS**, optional ([[shop-portal]]).
7. **Customers' subscription address**.

What the panel's install did, the registration and the public address with
HTTPS, appears on the checklist only when something is wrong.

## The admin

Shop's admin is in English, Persian, Russian and Chinese. Everything Shop
does is operated from it. The two menus at the top pick its language and its
theme, as in the panel. The theme is the system's, light, dark or high
contrast, with one of five colours and an optional compact density. Both
choices are kept in this browser.

| Page | What it is for |
| --- | --- |
| **Dashboard** | Today's and the last 30 days' sales, receipts waiting for a person, failed orders, customers and what their wallets hold, paused sales, accounts that no longer match the panel. |
| **Orders** | Every purchase. Refund a failed or fulfilled order to the wallet, all that is left of it or a part; cancel an unpaid one; or **Send again** a paid order whose panel call stopped. Find them by customer and by date, and export them ([[shop#csv]]). |
| **Receipts** | Card-to-card receipts to approve or reject, the same queue as the Telegram topic; a receipt approved by itself can be turned down afterwards ([[shop-payments#approved-by-themselves]]). |
| **Tickets** | Customers' support tickets: answer and close them ([[shop-support#tickets]]). |
| **Customers** | Find a customer by name, Telegram id, email or phone; edit details, credit or pay out their wallet, read their statement, place an order for them; **Cancel**, **Resume** or **Delete** a service; delete the customer ([[shop#cancel-and-delete]]); **Move to another customer**, and the transfers waiting for approval ([[shop-support#transfer]]). Filters, sorting and work on many customers at once: [[shop#customers-list]]. |
| **Agents** | Levels and agents ([[shop-agents]]). |
| **Storefronts** | Your agents' own shops: their bot, prices, brand and admin, and whose money they take ([[shop-storefronts]]). |
| **Reports** | Sales per period and currency, new against renewal, the renewal rate, top products and agents, what promotions and refunds cost, what the wallets hold. |
| **Products** | Categories; new services from a panel plan, which may be sold as a renewal too; renewals (by days or calendar months, with optional traffic and cycle reset), extra traffic; prices per currency; how many may be sold; take one off sale, or delete it ([[shop#categories]], [[shop#stock]], [[shop#renewing-from-a-plan]]). |
| **Payment methods** | Cards and their daily caps, receipts approved by themselves, USDT on TRON, gateways (Shop's contract or epay) with their health, payment settings, the bank-SMS address and secret, exchange rates ([[shop-payments]]). |
| **Codes** | Discount codes, gift codes, the referral reward ([[shop-promotions]]). |
| **Bot texts** | Every message the bot sends, in your own words. |
| **Help** | What customers read under **❓ Help** in the bot and the web app ([[shop-support#help]]). |
| **Settings** | The bot (currency, trial, a channel to join first, top-up amounts, support, reminders, auto-renew, agency applications), customers' languages, reminders, broadcasts, the group's reports and the phone gate ([[shop-support]]), sign-in by email and SMS. |
| **Set-up** | The checklist above. |
| **Staff** | An account and a role for each person who works in the shop, and the log of what they did ([[shop-staff]]). |
| **Security** | Your password, two-step sign-in, and the Telegram account bound to you ([[shop-telegram]]). |
| **Backup** | The schedule, the archives, the key, and the check after a panel restore ([[shop-backup]]). |
| **Import** | Customers, wallets, agents and services from MirzaBot ([[shop-import]]). |

::: warning Subscription links and the admin path
The dashboard warns when the panel hands customers subscription links on
the panel's admin path. Publish them on a **Subscriptions** route with a
**Path prefix** of their own, on **Settings → Addresses**, so customers never
see it ([[use/subscriptions]]).
:::

### Bot texts

Each message and button of the bot can be reworded in each language you
turned on. A text may use the values its step offers, shown as chips under
the editor (<code v-pre>{{.Name}}</code>, <code v-pre>{{.Amount}}</code> and so on). The editor previews it
with sample values, and Shop checks it before keeping it, so a mistake never
reaches a customer. A text may use those values and `if`, with comparisons,
and nothing more: no loops, no formatting functions, no variables of its own
and no `with`. A text that uses one of them is refused when it is saved or
previewed. Messages use Telegram's HTML: `<b>`, `<i>`, `<code>`,
`<a href="…">`. **Back to the built-in** returns to Shop's own wording.

The notices about a service's expiry, deletion and traffic have the value
`.Trial`, true for a free trial. Use it with `if` to leave out what a trial does
not have, such as automatic renewal. The preview shows the text of a service
that is not a trial.

### Reports

A **sale** is an order paid in the chosen window and not refunded; a trial
is not a sale. The **renewal rate** is the share of accounts sold before the
window (not trials, still on the panel) that were renewed or topped up
within it. **Held in wallets** is what the shop owes its customers now.
Money is shown per currency and never converted.

### Tests and mistakes {#tests}

The orders of a shop's first days, or a credit given by mistake, need not stay
in its figures. **Mark as test** is beside each order on **Orders**, beside an
approved receipt under **Receipts → Decided**, and beside a payment in the
wallet's lines on a customer's page. Only a Manager has it.

What is marked stays in the books, in the lists and in the customer's wallet.
It is left out of **Reports**, the dashboard, the group's daily report and the
exports. The total held in wallets leaves out the test money still in them.
Marking an order marks the payments made for it too.

**Count it again** takes the mark off. **Tests and mistakes** in the orders'
status filter shows the marked ones, and exports them.

## The customers' list {#customers-list}

**Customers** lists every customer, the newest first. Search by name, username,
Telegram id, email or phone. The buttons under the search narrow the list, and
each shows how many customers it finds:

- **Receipts: always trusted**, **Receipts: always ask** and **Receipts: as the
  rule says**: how their card receipts are decided
  ([[shop-payments#approved-by-themselves]]). Support does not see these three.
- **Has bought**, or **Trial only**: a trial and no purchase.
- **Money in the wallet**, **Agents** and **Blocked the bot**.

Buttons of different kinds work together: **Trial only** with **Blocked the bot**
finds the customers who are both.

**Sort** has two more orders. **Nearest end first** puts the customer whose
service ends soonest at the top; those whose services have all ended come after,
the latest first. **Latest purchase first** starts with the last buyer. Both
dates are shown as columns.

**Nearest end** is the end the panel last gave Shop, for every service the
customer has, whatever it was sold from. Where there is no date, the column says
why: **Not started** for a plan that waits for its first connection, **No end**
for a service that never expires, and **Not known yet** until the panel has told
Shop that service's end. The CSV has the same.

### Many customers at once {#many-customers}

Tick customers in the list, and a bar with these actions appears:

- **Card receipts**: pick how their receipts are decided and press **Set**.
- **Turn auto-renew off**: on every service they have. Press it twice; the bot
  tells the customers.
- **Send a message**: the bot of each customer's own storefront sends it. A
  customer who never started the bot, or blocked it, gets none.

A Manager has all three. A seller has them for its own customers: the first only
when customers pay into the seller's own cards, and the message only when you
allow it to broadcast. A trust you set yourself is left as it is when a seller
changes many. Deleting, cancelling and moving a service stay one at a time.

### CSV exports {#csv}

**Export CSV** on **Customers**, **Orders** and **Reports** downloads a sheet for
your bookkeeping. The sheets of customers and orders hold everything the search
and the filters find, with no limit on the number of rows, while the page of
orders shows the newest 500. Times in these two are UTC.

The sheet of reports holds the figures of the period you chose, with the top 10
products and the top 10 agents. Its days, weeks and months follow the time zone
of Shop's server.

A Manager exports all three, and a seller its own storefront's customers and
orders. The sheet of customers holds their contacts, so keep it safe. Each
export of your staff is listed in the activity log ([[shop-staff#activity]]).

## Categories {#categories}

Products can be grouped in categories, one level deep: a product is in one
category or in none. Make them on **Products**, above the list: a name in each
of your customers' languages, an optional emoji, an order, and **Shown to
customers**. Pick a product's category in its form.

Where two or more groups have something of one kind to sell to a customer
(new services, renewals or extra traffic), the bot asks for a category first,
and the web app shows the categories as chips above the list. Products in no
category are under **Other**, last. With one group there is no category step.

A hidden category takes its products off sale: customers neither see nor
order them. Deleting a category moves its products to none; Shop says how many
before it deletes.

## How many may be sold {#stock}

A new service's product can have a limit. In its form on **Products**, set
**How many may be sold**:

- **No limit**, the default.
- **Total sold** counts the sales from the moment the limit is set. An order
  refunded in full gives its place back; a service that ends does not.
  **Count from now again** starts the count over, after a restock for
  instance.
- **Active at once** counts the services that run now, by the panel's dates,
  which Shop reads once an hour. One that ended keeps its place for 3 days,
  for a late renewal; then the place is free.

**Places** is the number, and **When full** says what customers see: the
product marked **sold out**, or no product at all. The list of products shows
how many places are taken.

Only new services take a place. A renewal and extra traffic are never refused,
also on a full product. Free trials, accounts linked by hand and imported
accounts are not counted.

An unpaid order holds a place only while its payment is under way: until the
payment's deadline, or while a receipt waits for a person. A customer holds
one unpaid place of a limited product at a time; asked for another, Shop shows
the first order, to pay or to cancel. Agents may hold several.

A payment that comes after the deadline, when no place is left, stays in the
customer's wallet: the order is cancelled and the customer is told. On a card
receipt you see this before you approve it.

Every storefront that sells the product shares its number. An order you place
for a customer takes a place too: raise the number to sell one more. Customers
never see how many places are left, and a seller sees only **Sold out** beside
the product on **Prices**.

## Several services in one order {#several-at-once}

**Most services in one order** under **Settings**, 1 by default and up to 10,
lets a customer buy for a family or a small office at once. Above 1, the bot and
the web app ask how many of a new service they want, and ask for one payment.

- Until they are paid, the services go together: the wallet pays all of them or
  none, and a cancel cancels them all.
- Once paid, each is a service and an order of its own, with its own link. It is
  renewed and refunded alone, and has its own line on **Orders**.
- Of a [limited product](#stock) they get all their places or none.
- A percent code takes its share off each service. An amount comes off once.
  Either way the code is used once.
- The name an agent gives is numbered: `Ali 1`, `Ali 2`.

## Renewing from a plan {#renewing-from-a-plan}

A new service's product can be sold as a renewal too: turn on **Sell it as a
renewal too** in its form. Customers then find it among the renewals in the
bot, in the web app and in the automatic renewal's choice, beside your renewal
products. On a customer's page, pick it with one of their services to renew
that service.

Renewing from a plan:

1. adds the plan's days to the account, counted from its expiry, or from now
   when it has expired;
2. starts the traffic cycle over;
3. sets the plan's volume, speed, IP and device limits, reset cycle and
   templates on the account, and its **Limit configs** rules when it has any.
   A plan without them leaves the account's own limit as it is; to lift it,
   edit the account on the panel.

A customer moves to a bigger or a smaller plan in one purchase. The order
keeps a copy of the plan as it was: editing the plan on the panel later does
not change what was bought. A plan that never expires (0 days) cannot be sold
as a renewal.

If the panel refuses the limits, for instance because a template the plan
names was deleted, the account still gets its days and the order is done.
**Backup** lists it as *renewed, but the plan's limits were refused*, for you
to set them on the panel ([[shop-backup]]).

### Renewing a trial {#renewing-a-trial}

A trial renewed with a paid product becomes a normal account, and its
subscription link stays the same:

- **It is no longer a trial.** The customer can turn on its automatic renewal
  and transfer it, and it is never deleted as an ended trial.
- **It takes the name of a bought account**, by your template
  ([[shop#account-names]]). An account you renamed on the panel keeps your name.
- **It takes the plan's group**, and the trial's **Limit configs** rules are
  lifted when the plan has none. A renewal product has no plan, so it leaves
  the group and the limits.

With the new name, protocols that sign in with the account's name need their
configs fetched again: OpenVPN, OpenConnect, IKEv2, SSTP, MASQUE, Naive, HTTP,
SOCKS, Mixed, SSH and Mieru; a TrustTunnel client, which gets no config from
the panel, is given the new name by hand. Extra traffic alone leaves a trial a
trial.

To sell only new services to a customer with a trial, turn off **Trials can be
renewed** under **Settings**. The bot and the web app then offer **Buy** on a
trial in place of renewal and extra traffic.

A trial is deleted some days after it ends, as set on **Settings**, unless
something was bought for that account. A second service the customer bought
does not keep it.

## Renewal behaviour {#renewal-behaviour}

What a renewal does with the days and traffic an account has left is set on
**Settings** for the shop (**Renewal**) and, when one product should differ,
on the product:

| Behaviour | Days | Traffic |
| --- | --- | --- |
| **Classic** (the default) | Added from the expiry, or from now when it has passed | A plan sets its volume and starts the cycle over; a renewal product adds its traffic and starts over when it says so |
| **Add** | Added from the expiry, or from now | The renewal's traffic is added to what is left; nothing starts over |
| **Fresh** | The period starts over: the days left are dropped | The renewal's volume, the cycle started over |

A customer with 10 days and 10 GB left who renews a 30-day 30 GB plan has
40 days and 30 GB under Classic, 40 days and 40 GB under Add, and 30 days
and 30 GB under Fresh. An order keeps the behaviour it was placed under.
The bot and the web app tell the customer what Add and Fresh do before they
pay.

### When a Fresh period starts {#fresh-start}

It follows the plan, as a new account does. When the panel's plan has **Start
on first connection**, the new period starts at the customer's next connection,
at once if they are connected. With any other plan, and for a renewal product,
it starts at the renewal, and an account that was counted from its first
connection no longer is.

An account that has never connected keeps the days it was sold: the renewal is
added to them, and the clock still starts at the first connection.

Starting at the next connection needs panel v0.4.1 or later. On an older
one every Fresh period starts at the renewal.

### When the traffic runs out {#auto-renew-on-traffic}

A customer's automatic renewal, paid from the wallet, runs at the expiry.
Tick **Auto-renew also when the traffic runs out** under **Settings** and it
also runs when the panel cuts an account off for its traffic, so a customer
on a volume plan is not left without service until the expiry. Only a
renewal that brings traffic back is made: a plan renewal, or a renewal
product that adds traffic or starts the usage over; otherwise the customer
is told as before. With Classic or Add nothing left is lost; with Fresh the
days left are dropped. A wallet that is short is told, and the customer
renews by hand once it is topped up.

### When an automatic renewal runs {#auto-renew-timing}

At the expiry, Classic and Add renew on the account's last day, so the
service never stops. Fresh renews at the expiry itself, so no day is
dropped: the account may be off for a few minutes, and for at most an hour
if the panel's notice of the expiry is lost. A customer whose Fresh renewal
is coming is not reminded to renew on the last day; one whose wallet is short
of it is told so that day, while the service still runs.

A customer's page under **Customers** shows each service's automatic
renewal, off or with its product, and **Turn auto-renew off** stops it (a
seller: for its own customers); the customer is told by the bot. Only the
customer turns it on, since it spends their wallet. For the operator, the
wallet's lines on the same page show the note given with each credit or
payout.

A renewal the panel refused, or never answered until Shop stopped trying, is
not paid a second time while its money is still with its order: the customer is
told the service expired. Refund the order, or use **Send again** on one the
panel never answered. A renewal bought by hand more than seven days before the
expiry does not count: the automatic renewal is made and charged at its time.
After a refund, a renewal the customer had bought by hand
is made by the automatic renewal within the hour, if the service expired less
than a day ago. An automatic renewal that failed at its date is not tried again
for that date: renew the service by hand.

### Auto-renew in the bot {#auto-renew-in-the-bot}

When a service's automatic renewal is on, **Auto-renew** in the bot opens a
page with the product it buys and its price, and the buttons **Change** and
**Turn off**. When the wallet is short of the price, the page says by how much
and offers **Top up** for that amount. The web app shows the shortage under the
service.

## Account names {#account-names}

Shop names the panel accounts it makes `shop-<order>-<3 characters>` until
you give it a template on **Settings**: one for a bought account, one for a
trial, one for an account an agent buys for its own customer. A template
holds your text and these values:

| Variable | Is |
| --- | --- |
| `{tg}` | The customer's Telegram id (the order number for a customer without Telegram) |
| `{username}` | Their Telegram username, else the id |
| `{order}` | The order number |
| `{storefront}` | The storefront's slug (`main` for yours) |
| `{rand}` | Three random characters |
| `{tag}` | The agent's tag |

`vm-{tg}` names a customer's first account `vm-123456789` and the second
`vm-123456789-2`: a name the panel or Shop already has gets the next
suffix, asked of the panel before the account is made. Only letters, digits,
`.`, `_` and `-` are kept. The form shows the name a sample customer would
get. Accounts made before keep their names.

On a customer's page, the pencil beside a service gives it the name the
customer sees in the bot and the web app, in place of the panel's (a
seller: for its own customers); empty shows the panel's name again. The
panel is not changed, and a rename on the panel does not reach Shop. An
agent's name for its own customer is this same name.

## Accounts from before Shop {#accounts-from-before-shop}

A customer who had an account on the panel before you installed Shop
renews that account, rather than buying a second one, once Shop has it.
Three ways give it to Shop:

- **The import.** The panel's accounts whose contact card names the
  customer ([[shop-import#from-this-panel]]).
- **By hand.** On a customer's page, **Link a panel account** searches the
  panel by name, sub id, Telegram id or phone; **Link** makes the account
  theirs. An account in another book on the panel than the one the
  customer's storefront gives its accounts to shows **Link anyway**, which
  only you, not a seller, can press, and which asks for a second press to
  confirm: its renewals are then paid in this storefront. A seller's
  storefront with no panel account fits no account: the panel's own accounts
  belong to your own storefront.
- **The customer.** Turn on **Customers add an account they had before
  Shop** on **Settings**. **My services**, in the bot and the web app, then
  offers **An account I already have**, and the customer sends the
  account's subscription link. Any working form of the link does: Shop
  reads the id after `/sub/` in it, so the link of the subscription page or
  of one format works too, and so does the link of an account moved from
  another panel, whose id may be a short name or hold a `.` or an `@`. The
  id alone works when it looks like one the panel makes (6 or more letters,
  digits, `-` and `_`). A text that is no link is asked for again and is
  not counted as a try. An account with no sub id on the panel, whose link
  carries its token, cannot be added this way yet: link it by hand. When the
  panel's contact card has a Telegram id, it must be the customer's own;
  otherwise the customer is told to write to support.

  A customer has five tries an hour; the next one waits an hour. A try is
  given back when it adds the account, when the account is already the
  customer's own, when an order of the customer it was unlinked from is
  still open on it (the customer is asked to try again later), and when
  the panel or Shop failed for another reason than the panel running out
  of time. Every other try counts: a link no account has, an id made only
  of `_` and `%`, an account recorded for another Telegram account or
  already someone else's, and an account of another book than the
  storefront's, which the customer is told about exactly as about a link
  no account has. A try also counts, whatever came of it, when the panel
  was slow to answer, or had to be searched past its first thousand
  accounts.

An account Shop already has is refused, with whose it is; a seller is not
told whose when the customer is another storefront's. One you unlinked from
Shop can be linked again. It brings none of its earlier customer's orders:
a refund reads only what its new customer paid since. Unlinking cancels the
service's orders still waiting for money; while one has a receipt waiting
for review, or is being made on the panel, the unlink is refused until that
is settled. Linking an account again is refused the same way while an order
of its earlier customer is still open. The earlier customer's money never
renews the new customer's service: such an order is not paid from the
wallet, and its money stays there. A linked account renews, takes
more traffic and shows its usage like any other.

## Cancel and delete {#cancel-and-delete}

### A service {#a-service}

On a customer's page, each service has **Cancel** and **Delete**.

- **Cancel** switches the account off on the panel and stops its automatic
  renewal. The panel never switches it back on by itself. The customer sees it
  as cancelled and cannot renew it or add traffic. **Resume** switches it on
  again and leaves the money as it is.
- **Delete** deletes the account on the panel and takes it out of the
  customer's services. Its orders stay in your books. Tick **Only unlink it
  from Shop** to leave the account on the panel.

Both can give back money from the service's last order: **No refund**, **Pro
rata**, **All of it** or **An amount**. Pro rata is what is left of the order
times the smaller of two shares: the share of its time left and the share of
the traffic left. The money goes to the customer's wallet. When the order was
paid through a gateway that refunds, **Back through the gateway** sends it on
to the customer. The customer is told by the bot, or by email when they have
no Telegram.

Shop asks the panel first. If the panel does not answer, nothing changes in
Shop; try again. A cancel also waits while an order of the service is still
being made on the panel. When the panel no longer has the account, or does
not answer, the dialog says so: delete, unlink and the other refunds still
work, but pro rata and cancel need the panel.

A refund on **Orders** can be part of an order too: the order shows how much
is back, and is *Refunded* once all of it is.

### A product {#a-product}

**Delete** removes a product that no order names. A product that orders name
is archived instead: it is off sale and out of the list, under **Archive**
below it, and **Restore** brings it back. Automatic renewals set to it stop,
and their customers are told.

A product belongs to the panel Shop was registered with when it was made. If
Shop is later registered with another panel (a new install of the panel
counts as another, even on the same server; a panel moved with its backup
does not), the product is marked *another panel's, not sold*: customers do not see it, and no order or payment
is taken for it, since its account could not be made. To sell it on the
panel Shop is registered with now, make the product again.

### A customer {#a-customer}

**Delete the customer** on their page erases their name, phone, email and
Telegram id and ends their sign-ins. Their orders, payments and statement stay
in your books. Shop refuses while their wallet is not empty, a service is not
deleted or unlinked, an order or a payment is still open, or a refund through
a gateway is still on its way. If the same
Telegram account writes to the bot again, it is a new customer.

## Customers' languages

Shop speaks Persian, English, Russian and Chinese. Under **Settings**, turn
on the ones your customers use. Each customer is served in their own
(their Telegram's language, or the one they pick) when it is on, otherwise
in English or the first language on. A product asks for a name in each
language that is on.

## Shop's reminders, or the notifier

By default Shop tells its customers about their accounts: reminders before
expiry, and the panel's warnings when an account expires, runs out of
traffic, is renewed or deleted. If you run the [[notifier]], which does this
for every account on the panel, turn off **Shop tells customers about
expiry, traffic, renewals and deletions** under **Settings** so nobody hears
it twice. Shop still tells customers about what it does itself: purchases,
receipts, the wallet, an automatic renewal the wallet could not pay.

### Before an expired account is deleted {#before-a-deletion}

When the panel's [[use/user-operations#automatic-delete|automatic delete]] is
on, the bot tells a customer some days ahead that their expired service will be
deleted, with a button to renew it and keep the same link. A customer whose trial
ended is told too; where **Trials can be renewed** is off, they are offered a
service to buy instead. This message is one of Shop's
reminders: it stops with the switch above. It is not sent when it would arrive
after the service was renewed, deleted or moved to another customer.

Shop hears of the deletion through an event it did not ask for before. After you
update Shop, approve the update on the panel's **Addons** page
([[use/addons#updates-and-approval]]).

### An unpaid order {#unpaid-reminder}

**Payment reminder (hours)** under **Settings** sends the customer one message
in the bot when an order is still unpaid after that many hours, with **Pay** and
**Cancel** buttons. It takes up to 36 hours; 0, the default, sends none. Only
the customer's newest order is reminded of, and not while a payment or receipt
for it is being checked. The switch above does not stop this message.
