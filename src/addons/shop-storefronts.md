---
title: "Shop: storefronts"
description: "Let an agent sell under its own bot, brand and prices from your Shop: the two money modes, the seller's set-up, the price floor and its own domain."
order: 6.5
group: shop
tags: [addons, resellers]
---

# Shop: storefronts {#shop-storefronts}

A storefront is a shop of a seller's inside your [[shop|Shop]]. The seller
has its own Telegram bot, its own name, colour and logo, its own prices and
its own admin, and it sells your products: every account it sells is made on
your panel. Your own shop is the first storefront, and nothing in it changes.

A seller is one of your [[shop-agents|agents]]. Its level price is the
**wholesale** price you charge it; the price its customers pay is its own.

## How a storefront works {#how-a-storefront-works}

- **Its own bot.** The seller makes the bot and keeps its token. A person who
  talks to your bot and to a seller's bot is two customers, with two wallets.
  One free trial per Telegram account or phone number still holds across all
  storefronts.
- **Its own customers.** A seller sees its storefront's customers, orders and
  receipts, and nothing of yours or of another seller's.
- **One bot failing stops one storefront.** When Telegram refuses a seller's
  token (the bot was deleted, or the token revoked), the storefront shows
  **Telegram refuses the token** on your **Storefronts** page and on the
  seller's **My shop**, and the other bots go on. With a new bot, its
  customers must press **Start** in it.
- **Your products only.** A seller sells the products you made, at prices it
  sets. It makes no products, discount codes, gift codes or referral rewards
  of its own, and yours do not apply in its storefront.

## The two money modes {#the-two-money-modes}

Each storefront takes its customers' money in one of two modes, which you
choose. The examples below use a product the seller sells at **170,000** whose
wholesale is **150,000**.

| | **The seller's own** | **The operator's** |
| --- | --- | --- |
| Customers pay | the seller's cards and gateways | your cards and gateways |
| Receipts are approved by | the seller | you |
| A sale | takes the wholesale from the seller's prepaid wallet | puts the seller's margin in its wallet |
| In the example | the seller collected 170,000 and its wallet goes down by 150,000 | you collected 170,000 and the seller's wallet goes up by 20,000 |

**The seller's own.** The customer's 170,000 goes to the seller's card and
into the customer's wallet in that storefront. The sale moves it out of the
wallet into what the seller collected, and moves 150,000 from the seller's
wallet to your sales. The seller tops its wallet up the way any of your
customers does, in your bot or web app. An order is refused before payment
when the seller's wallet does not cover the wholesale, and the seller is told.
If two orders get past that check at once, the second waits, paid, until the
seller tops up; the seller and you both see it waiting.

**The operator's.** The customer's 170,000 goes to your card and into their
wallet. The sale moves 150,000 to your sales and 20,000 into the seller's
wallet. Paying the seller its margin is up to you: record it as a payout from
its wallet on the **Customers** page.

Both are in the seller's **Statement** on **My shop**, by month: its sales,
the wholesale and its margin.

**Refunds.** You refund, cancel and delete a seller's customers' services as
you do your own; the seller cannot. A refund reverses the sale in proportion:
a full refund gives the whole wholesale back to the seller's wallet in the
seller's own mode, and takes the whole margin back in the operator's. In the
seller's own mode the customer's money goes back to their wallet in that
storefront, never through your methods.

A storefront's mode changes only while it has no open checkout, no payment
of one of its customers waits for a person, and none of its customers holds
money in a wallet. Orders not yet paid follow the change: they are booked in
the new mode. A payment page opened before the change can no longer be paid;
the customer opens a new one. If money is reported later for such a page (a
late gateway callback, a bank SMS, a receipt or a USDT transfer), nothing is
booked: it is listed on the **Backup** page with the accounts that do not
match, for you to settle with the customer and with whoever was paid.

## Making a storefront {#making-a-storefront}

1. Make the customer an agent on a level ([[shop-agents#making-an-agent]]).
   The level's price for each product is the seller's wholesale.
2. On **Storefronts**, press **New storefront** and choose:
   - the **Seller**, a **Name**, and a **Slug**: lower-case letters, digits
     and dashes, which names its web app's address;
   - the seller's admin **username** (empty takes the slug);
   - **Whose money** (above);
   - **Panel account**: a panel operator or [[~reseller]] its new accounts
     are given to. Their subscription page then shows that account's
     branding, and that reseller's cap counts them. **The panel (none)**
     keeps them yours;
   - whether **Its bot hands out your trial**, and whether **The seller may
     broadcast to its customers**.
3. Press **Make it**. The seller's admin password is shown once: give it to
   the seller with the username.

On the storefront's **Edit** you switch it off and on, change its mode, its
panel account and its switches, give its admin a new password (which also
turns off its two-step sign-in, ends its sessions and unpairs its Telegram,
as on **Staff**: [[shop-staff#add-a-person|Add a person]]), and set its
domain.
When the panel refuses a storefront's new account because that reseller's cap
is full, the order's money goes back to the customer's wallet and the seller
is told; your own sales are not paused.

**Your own storefront** is the first row. Its pencil sets one thing: the
**Panel account** the new accounts of your own bot and web app are given
to, as for a seller's. Accounts made before keep their owner; the panel's
change owner moves them. When the panel refuses one of your own new
accounts because that account's cap is full, your sales pause as when the
licence is full, and the admins' message names the panel account.

## The seller's set-up {#the-sellers-set-up}

The seller signs in to Shop's admin, at the same address as yours, with its
username and password. It sees its own pages only.

1. **The bot.** In Telegram, the seller sends `/newbot` to BotFather, picks a
   name and a username, and copies the token. On **Bot** it pastes the token,
   chooses the language of the bot's posts and presses **Save**. The bot runs
   at once. Its name and picture are set at BotFather. A bot serves one
   storefront: a token your shop's bot or another storefront already has is
   refused, since Telegram hands a bot's messages to one reader only. The
   token is never shown again once it is saved: an empty field keeps it, and
   pasting a new one replaces it. To take the bot off the storefront, use
   **Remove the bot** on the **Bot** page; an empty token field alone keeps
   the token.
2. **Its Telegram.** On **Bot**, **Pair my Telegram** opens its own bot;
   pressing **Start** there pairs it. From then on `/admin` in its bot opens
   this admin inside Telegram, and its account approves its receipts
   ([[shop-telegram]]). To have receipts in a group, it adds the bot to a
   group of its own and sends `/receipts` there. Only the Telegram account
   paired with the storefront's admin now approves its receipts and chooses
   its group: an older account that v0.4.0 or an earlier version left on the
   list does nothing, and is removed by itself at the first start after the
   upgrade. Under **Receipts in a group** on **Bot**, each listed account has
   **Remove**; removing the one paired now unpairs it too.
3. **Prices.** On **Prices**, a price per product and currency, and **Sold**
   on for each product it sells. A product with no price, or switched off, is
   not sold in its storefront.
4. **Payment methods** (the seller's own mode only). On **Payment methods**,
   its cards and gateways, its bank's SMS address and secret
   ([[shop-payments#by-your-bank-s-sms]]), its own **Receipts approved by
   themselves** ([[shop-payments#approved-by-themselves]]) and **USDT on
   TRON** ([[shop-payments#usdt-on-tron]]).
5. **Brand.** On **Bot**, its name, colour and logo for its web app, and the
   support contact and channel its bot names in place of yours. For a
   channel to join first, its bot must be an admin of that channel.
   It also chooses whether its bot offers the **Mini App**, **accounts
   customers already have** and transfers of a service
   ([[shop-support#transfer]]): as your shop does, or its own choice.
6. **Texts.** On **Help**, its own help for its customers
   ([[shop-support#help]]). On **Bot texts**, its own wording of any message;
   what it leaves alone is your wording. A text, the seller's or yours, can use the
   values listed under the editor and `if`, but no loops or formatting
   functions ([[shop#bot-texts]]).
7. **Support and the group.** On **Tickets**, its own customers' support
   tickets ([[shop-support#tickets]]), which it can switch off on **Bot**
   ([[shop-support#tickets-off]]); on **My shop**, the group's reports
   and the phone gate ([[shop-support#group-reports]]).

Its first sale: a customer presses **Start** in the seller's bot, buys and
pays. The seller sees the order on **Orders** and, in its own mode, the
receipt on **Receipts** and in Telegram.

## The price floor {#the-price-floor}

A seller's price is never below its wholesale: a lower one is refused when it
is saved, naming the floor. When you raise a level's price or a product's
price above a seller's price, that product is hidden in its storefront until
the seller raises its price, and the seller is told in your bot, where it is
your agent.

## The seller's web app {#the-sellers-web-app}

Each storefront has the [[shop-portal|web app]] of its own at
`https://shop.example.com/s/<slug>/app/`, in its name, colour and logo. Its
customers install it on their phones under that name, and its bot's menu
button opens it inside Telegram, as your bot does yours. A seller's customers
sign in through the seller's bot only: there is no sign-in by email or SMS in
a storefront. A storefront switched off serves no web app.

### Its own domain {#its-own-domain}

A storefront's web app can be served on a domain of its own, such as
`https://shop.brand.example.net/app/`, in either of two ways:

- **Shop holds the certificate.** Shop gets its certificate by ACME: the
  install's `https` is `acme` or `acme-http` ([[shop-portal#https]]), and the
  domain's A or AAAA record points at Shop's server.
- **A reverse proxy holds it.** Shop runs behind a reverse proxy that ends TLS
  for the domain — the panel's addresses, nginx, a CDN — and the proxy's
  address is in the install's `trusted_proxies`
  ([[shop-portal#behind-a-reverse-proxy]]). Shop's own `https` does not
  matter then. The domain points at the proxy, and the proxy forwards it to
  Shop with the host it was asked for in `X-Forwarded-Host`.

With neither, the domain field says what to set.

On the storefront's **Edit**, type the domain and press **Check and save**.
Shop opens the domain from outside, as a customer would, and saves it only if
the domain reaches this Shop; with ACME it gets the certificate on the way. That domain then serves the storefront's web app
and nothing else; your admin never opens there. Clear the field and save to
take it away. Only you set a domain.

#### Behind the panel's addresses {#own-domain-behind-the-panel}

When the panel is the proxy in front of Shop:

1. Set Shop's `trusted_proxies` to the panel's address as Shop sees it, such
   as `127.0.0.1` on the same server, and restart Shop.
2. Point the domain's A or AAAA record at the panel's server.
3. Get a certificate for the domain by ACME on [[use/certificates]], and add
   it to the listener's **More certificates**.
4. On **Settings → Addresses**, add an **Another program** route on the
   domain with **Proxy to** set to Shop ([[use/ingress#another-program]]). If
   a panel route on that listener matches every host, add the domain to its
   **Except hosts**.
5. In Shop, type the domain on the storefront's **Edit** and press **Check
   and save**.

## What a seller cannot do {#what-a-seller-cannot-do}

A seller's admin reaches its dashboard, orders, customers, receipts, tickets,
prices, payment methods, bot, brand, texts, help, **My shop** with the group's
reports, the phone gate and, when you allow them, broadcasts, and its own
security. It cannot reach products, levels, agents, codes, the panel,
settings, reports, backup, set-up, staff or other storefronts, and it cannot
refund, cancel, delete or resume a service, move one to another customer, or
credit or pay out a wallet. These stay yours. It approves the transfers its own
customers ask for ([[shop-support#transfer]]).
