---
title: "Shop: payments"
description: "Take money in Shop: card-to-card confirmed by a receipt or your bank's SMS, a generic HTTP gateway you point at your own relay, and exchange rates."
order: 5
group: shop
tags: [addons]
---

# Shop: payments

[[shop|NX Shop]] ships **no payment gateway**. It ships ways to take
money that are not gateways at all (card-to-card, confirmed by a person from
the customer's receipt or by your bank's SMS) and one general capability: a
**generic HTTP gateway**, a small JSON contract you can point at whatever
intermediary you choose. Which intermediary that is, and whether you may use
it, is your decision and your responsibility.

Set all of this up under **Payment methods** in Shop's admin.

## Money and the wallet

Every amount is an integer in the currency's smallest unit, beside the
currency's code. Money a customer pays lands in their **wallet** first and
pays the order from there. Paying a little more leaves the rest in the
wallet, and an order the wallet already covers needs no payment at all.

An order waits 48 hours for its money and is then cancelled by itself.
**Cancel** on a payment page in the bot cancels the order at once, so money
that comes in later stays in the wallet. While a receipt for it waits for a
person, the order cannot be cancelled.

### Ask before paying from the wallet {#confirm-wallet}

Choosing a product the wallet covers buys it at once. Tick **Ask before paying
from the wallet** under **Settings**, and the bot and the web app first ask
"Pay … from the wallet?". For a Fresh or Add renewal the bot also says what
happens to the days and traffic left. Automatic renewals are not asked about.
The switch is off by default.

## Card-to-card

Add your cards (number, bank, holder, currency). Cards of one currency take
turns: each payment is given the card used longest ago, unless you put them in
an order of your own ([below](#card-order)).

Each card payment asks the customer for a **unique amount**: the price plus
a few units that no other open payment in that currency is asking. The extra
units stay in the customer's wallet. The unique amount is how a transfer is
matched to its payment.

- A payment is open for 60 minutes by default, but its amount stays held for
  a day, so a transfer that arrives late still lands on its own payment.
- A customer asking again for the same order is shown the payment already
  open.
- One customer opens at most 10 card payments a day by default, so
  abandoned taps or a script cannot hold every amount near a price.

### Plain amounts {#plain-amounts}

Under **Payment methods → Payment settings**, **Most added** is how
many amounts each price has: the price plus 1 up to that many
units. At 1 a price has one amount, so while one customer's card payment is
unpaid (up to a day, above) nobody else can pay that price by card; they are
told every amount near it is held. Keep it well above the number of customers
who may pay one price at once.

At **0** a card payment asks the plain price and holds nothing. Your bank's
SMS cannot match those payments, since it names only an amount, so each
receipt waits for a person, who matches it by its tracking number; a
tracking number already used is still refused. Approval by itself
(below) works as before. The customer's card message no longer says that
units were added; a card message you edited under **Bot texts** keeps what
you wrote.

### Daily caps {#daily-caps}

A card may have a **daily amount cap** and a **daily payments cap**: what it
is handed out for in the last 24 hours, your bank's limits on it. A card
past either is skipped by the turns. With every card full, card-to-card is
not offered to customers until one has room; **Payment methods** shows it
down, with the reason.

### Card order {#card-order}

Cards take turns unless you say otherwise. Under **Payment methods**, set
**Card order** to **By priority** and arrange the cards with the arrows: every
payment then gets the first card of its currency, and the next one only while
the cards above it are off or the payment does not fit under their daily caps. A
smaller payment may still go to the first card. The cards below one with no cap
are not used while it is on, so give the first cards a cap. A customer in a card
group still gets the group's cards first, and those cards are never given to
anyone else. A payment already open keeps its card. A seller who
takes their own money sets the order of their own cards.

### Card groups {#card-groups}

A card can be offered to some customers only. Name its **Card groups** on
the card form, separated by commas, and put customers in a group on their
page under **Customers**, or tick rows on the list and choose **Put in this
group** (the list also filters by group). A customer in a group is given the
group's cards first and, when they are all off or past their caps, the cards
for everyone: those naming no group. A customer in no group gets only the
cards for everyone. Keep long-standing customers on the card they know and
leave new ones in no group; to rest a card for a group, take the group off
it. Unique amounts, your bank's SMS and the caps work as before. A seller
sets groups on its own customers and cards while it takes its own money.

A card payment is confirmed in one of two ways.

### By a person, from the receipt

The customer sends the last four digits of the card they paid from, and a
photo or PDF of the receipt, or the bank's tracking number. The receipt
waits in **Receipts** in Shop's admin and, once the bot is set up, in a
forum topic of your admins' Telegram group with approve and reject buttons.

- In the group, only Managers and Sales with a paired Telegram can decide a
  receipt, and the Telegram accounts with no account in Shop
  ([[shop-staff#receipts-only]]).
- A receipt decided anywhere (the admin, Telegram or the bank's SMS) is
  marked on its post. Approving it twice, or from two places at once, pays
  once.
- A tracking number already used is refused, and so is the same receipt
  again, even when the first was rejected.
- A picture that only looks like an earlier receipt is let through but
  marked with the payment it resembles. A bank's receipts share a layout, so
  the comparison is yours.
- Rejecting a receipt in the admin takes an optional **Reason**, up to 200
  characters. The customer reads it in the bot and on the payment's page. The
  group's reject button asks for none.

#### A receipt rejected by mistake {#reopen}

**Open again**, under **Receipts → Decided** and under the receipt's post in
the group, puts a rejected receipt back in the queue, to approve or reject like
any other. The wait before it can be approved by itself starts again. Once approved, it pays its order if that is still unpaid; otherwise
the money stays in the customer's wallet. It is refused when another payment
has used the same tracking number since.

A rejection also makes the customer's next receipts wait for a person for 30
days. A receipt opened again no longer counts for this. **End the wait**, on
the customer's page, ends the 30 days without opening anything; a seller ends
it only for receipts on its own cards. A receipt rejected later starts them
again.

#### Approved by themselves {#approved-by-themselves}

Under **Payment methods → Receipts approved by themselves** (a seller: its
own), a receipt can be approved without a person, after a window, when
nobody decided it first. It must come from a customer with enough receipts
approved before, by a person or the bank's SMS, and ask at most the limit
you set, in your shop's currency. A receipt marked as looking like another
is never approved this way.

The window is 15 minutes by default (5 minutes to 24 hours), and a customer
needs 3 receipts approved before by default (1 to 100). The limit, like a
card's daily amount cap, is typed in whole units of the currency, as every
amount in the admin is: 100 means 100.00 USD.

Each customer's page under **Customers** has **Card receipts** in three
states (a seller: for its own customers while it takes its own money, and
not over a state you set):

- **As the rule says**: the conditions above.
- **Trusted always**: no receipts approved before are needed, for a
  customer you know from before Shop, who starts with none. The window, the
  limit and every other condition still apply.
- **Always ask**: never approved by themselves, whatever their count. Your
  bank's SMS still pays their payments.

A receipt approved by itself and turned down afterwards (below) sets its
customer to **Always ask**, so their receipts wait for a person until you
set them back; on a seller's card it covers that storefront's cards only,
unless you had set the customer's state yourself, which stays yours.
While a person turned down one of their card receipts in the last 30 days,
their receipts wait for a person too, whatever the state, unless you end the
wait ([above](#reopen)); a turn-down does not start their count over. The page
shows their card receipts approved by a person or the SMS against the number the rule asks, approved by
themselves, turned down and turned down afterwards, and until when a
turn-down holds them. Shop v0.5.0 sets **Trusted always** where the old
switch was on, and **Always ask** for every customer with a receipt turned
down afterwards.

You can still turn it down afterwards from **Receipts → Decided**: the money
is taken back out of the customer's wallet, below zero when it was spent,
and the services it paid for are switched off. When a service could not be
switched off (the panel did not answer, or the order was fulfilled only
afterwards), the admin says so, and the reversed receipt then has **Switch
its services off again** under **Receipts → Decided**. The customer is told. It is
off until you switch it on.

### By your bank's SMS

Forward your bank's SMS from your phone to Shop. The deposit's amount
confirms the one payment that asked for exactly that amount, with no person
needed. The forwarder posts each SMS to `https://<shop>/pay/hook/card`,
signed with the **SMS secret** shown under **Payment methods**
([below](#signing)).

- The body is JSON with the SMS `text`, or the SMS text itself. It may carry
  `amount` when your forwarder reads the amount itself, and `card` when one
  phone receives SMS for several cards.
- Shop reads the deposit from the usual shapes, Persian digits included, and
  never from a balance, a date, a time or a masked account number. A
  withdrawal confirms nothing.
- A card's **SMS units per unit** converts the bank's unit to the card's
  currency: banks count rials, so a card in tomans divides the SMS's amount
  by 10. Set it to 1 if your bank's SMS counts tomans.
- The same SMS forwarded twice books the payment once. An SMS whose amount
  no open payment asks for is kept for you to look at.
- An SMS for the amount of a payment whose receipt was rejected books
  nothing: the receipt goes back to **Receipts** for a person to look at.
- **Make a new secret** if one leaks; the old one stops at once.

::: warning Unsigned SMS
A forwarder that cannot sign may send the secret itself, but only once you
turn on **Also take SMS that carry the secret instead of a signature**. Anyone who sees such a
request can forge a deposit, so leave it off unless your forwarder needs it.
:::

What Shop answers:

| Status | Meaning |
| --- | --- |
| `2xx` | Taken. The same SMS signed anew after it was booked is answered `200` as already heard. |
| `401` | The signature is wrong, or not within five minutes of Shop's clock. Check the sender's clock and sign again. |
| `409` | The very same signed request after the payment was booked: read it as done. |
| `429` | The address sent twenty refused requests in ten minutes. Wait. |
| `503` | Shop could not keep or book it just now. Send it again, signed with the current time. |
| `400` | The body is not an SMS. Sending it again changes nothing. |

## USDT on TRON {#usdt-on-tron}

Customers can pay USDT on the TRON network (TRC20) straight to **your own
address**: no provider is in between. Set it under **Payment methods →
USDT on TRON** (a seller in its own money mode: its own address):

- **Your TRON address.**
- **The TRON API** Shop reads it through. TronGrid's address is the
  default; your own node, or any API of the same shape, works too. An API
  key, if the API asks one.
- **The token contract**: USDT's by default.

The API's address and the token contract are the operator's, shared by every
storefront. A seller sets only its own address and, if it wants, its own API
key; without one, the operator's is used. It sets them only while it takes
its own money. One address serves one storefront:
an address another storefront already uses is refused.

Each payment asks a USDT amount unique in its last decimals (at most a cent
more than the price). Every minute, and when the customer presses "I have
paid", Shop reads the address's confirmed transfers, and the one of a
payment's exact amount pays it. An order in tomans is converted at your
USDT rate ([below](#exchange-rates)); the method is offered only where that
rate is set. An order's open USDT payment is shown again as it was opened,
with the same amount, until it expires, even if the rate has moved. A
customer opens as many TRON payments a day as card payments:
the daily limit is card-to-card's. A transfer that could not be booked is
booked on the next read, so a paid transfer is not lost. The page lists the
last transfers read, matched or not.

## The generic HTTP gateway

A gateway in Shop is four addresses on **your** side, usually a small relay
in front of the intermediary you chose, and a shared secret:

| Address | Required | What Shop does with it |
| --- | --- | --- |
| Create | yes | Asks for a payment page. |
| Verify | | Asks whether a payment was made. |
| Refund | | Asks to send money back. |
| Health | | Checks whether the gateway can take money. |

Each gateway has its currencies and an on/off switch. Shop makes the secret
when you leave it out, and shows it once, right after the save, for you to
copy into your relay. A secret is never shown again: the form says one is
kept, and typing a new one replaces it. Shop's public address must be set, because the
gateway sends the customer back there ([[shop-portal#https]]).

A seller's gateway addresses must be public internet addresses. One that is
plainly not public (`localhost`, a private IP) is refused when the gateway is
saved, and a name that resolves inside the server's own network is refused
when the gateway is called; the gateway then shows as down. A seller's
gateway is called directly, never through a proxy set for the server. Your
own gateway may still be a relay on the same server.

### The epay protocol {#epay}

A gateway can instead speak **epay** (易支付), the protocol many payment
aggregators and self-hosted USDT tools share. Choose **epay** as its
protocol and give the address, merchant id (`pid`) and key of the one you
chose, and optionally a payment type (`alipay`, `wxpay`, `usdt`…). Shop
names none of them.

- The customer pays on a signed `submit.php` page.
- The aggregator's notify is checked by its signature, merchant and status
  and answered with the plain word `success`. Its amount is read in the
  payment's own currency.
- When the aggregator answers the order query (`api.php`), its answer has
  the last word.
- epay has no refunds: a refund goes to the wallet.

### Signing {#signing}

Every request in both directions, and every call Shop makes to a service of
yours, is signed the same way: the header `X-Nx-Timestamp` (Unix
seconds) and `X-Nx-Signature`, the hex HMAC-SHA256 of
`<timestamp>.<raw body>` under the secret. Check Shop's signature in your
relay. Shop refuses a callback whose signature is wrong or whose timestamp
is more than five minutes off its clock.

```bash
TS=$(date +%s)
BODY='{"text":"..."}'
SIG=$(printf '%s.%s' "$TS" "$BODY" | openssl dgst -sha256 -hmac "$SECRET" -hex | sed 's/^.* //')
curl -X POST https://shop.example.com/pay/hook/card \
  -H "X-Nx-Timestamp: $TS" -H "X-Nx-Signature: $SIG" \
  -H 'Content-Type: application/json' --data "$BODY"
```

### Create

```http
POST <create address>
{"checkout": "ck_9f2…", "amount": 150000, "currency": "IRT",
 "description": "order 12", "language": "en",
 "callbackUrl": "https://<shop>/pay/hook/gateway-1",
 "returnUrl": "https://<shop>/pay/return/ck_9f2…"}
```

Answer `200` with `{"payUrl": "https://…", "reference": "<your id>"}`. Shop
sends the customer to `payUrl`. Send them back to `returnUrl` when they are
done; Shop then asks `verify` and shows what it found. `language` is the
customer's own: `fa`, `en`, `ru` or `zh`.

### Callback

```http
POST <callbackUrl>
{"checkout": "ck_9f2…", "reference": "<your id>", "status": "paid",
 "amount": 150000, "currency": "IRT"}
```

`status` is `paid`, `pending` or `failed`. When the gateway has a verify
address, a callback is only a hint: Shop asks `verify` before it books
anything. Repeating a callback is safe; a checkout is paid once. The status
codes Shop answers mean the same as for the bank SMS above: `409` once the
payment is booked (stop sending it), `503` to send again signed with the
current time, `400` for a body that is not the contract's, `429` after
twenty badly signed callbacks in ten minutes from one address.

### Verify

```http
POST <verify address>
{"checkout": "ck_9f2…", "reference": "<your id>", "amount": 150000, "currency": "IRT"}
```

Answer with the same shape as the callback. Shop asks when the customer
comes back, when a callback arrives, every few minutes for three hours for a
payment whose callback never came, and every quarter of an hour for a day
about a checkout closed on Shop's side, so money paid at the gateway anyway
still reaches the customer's wallet. Money paid in a different currency
than asked waits for you to confirm it.

### Refund

```http
POST <refund address>
Idempotency-Key: shop-refund-7-3f9a…
{"checkout": "ck_9f2…", "reference": "<your id>", "amount": 50000,
 "currency": "IRT", "idempotencyKey": "shop-refund-7-3f9a…"}
```

Shop takes the amount out of the customer's wallet **before** it asks, and
names each refund with a key. **Your relay makes one refund per key**: a key
asked again is answered as it was the first time and never refunds twice.

| Your answer | What Shop does |
| --- | --- |
| `2xx` | The refund is done. |
| A `4xx` with `{"refused": true, "reason": "…"}` | Nothing was or will be refunded under the key. The money goes back to the wallet and the admin sees the reason. Send it only when that is certain. |
| Anything else | Nothing is certain. The refund stays on its way, out of the wallet, and the admin can ask again with the same key. |

Without a refund address, pay a customer back by hand with **Pay out** on
their page under **Customers**.

### Health

`health` is a `GET` that answers 2xx while the gateway can take money. Shop
asks every minute; a payment it could not open counts the same. After three
failures in a row the gateway is down: customers are offered the other ways
to pay, and your admins' Telegram group and the dashboard are told. The
first good answer brings it back. A gateway without a health address is
tried again fifteen minutes after it went down.

## Exchange rates

A **rate** says how many of one currency one of another is worth. Set it
under **Payment methods → Exchange rates**. Its source is any JSON address
you choose (Shop names none), with the **path** to the number in its answer,
such as `data.price`, and a **multiplier**. Shop asks every ten minutes. A
**manual rate** is used when the source has not answered within its age (60
minutes by default) or when you choose it.

A rate does two things:

- **A product priced only in another currency** is sold in the shop's
  currency at the day's rate, rounded up to the step you set.
- **A gateway that takes only another currency** is offered for the shop's
  currency too. The checkout asks the converted amount and credits the
  wallet with the amount due, the rate locked when the payment opened. Such
  a payment is refunded by hand.
