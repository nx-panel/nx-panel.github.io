---
title: "Groups and bulk operations"
description: "Label accounts with groups, change many accounts at once, create a batch from a name pattern, and export lists and configs."
order: 6
group: customers
tags: [users]
---

# Groups and bulk operations

The users page can act on many accounts at once: the rows you tick, or every
account the page is filtered to. This page covers groups, the two menus that
start bulk work, what each operation does, and what the panel refuses to
change and why.

<NxShot page="users" alt="The users page with several rows ticked and the bulk-actions menu open beside the Add button" />

## Groups

A group is a free text label on an account, typed in the **Group** field of
the user form. It has no settings and no page of its own. It exists so you can
find a set of accounts and act on them together.

- Pick one or more groups under **Filters → Group** to show the accounts in any
  of them, or click a group's tag in the list to show only its accounts.
- A [[~plan]] writes its group onto every account it creates. Since a plan
  leaves no other trace on an account, the group is how you find "everyone
  sold the 30-day plan" later.
- Batch creation can give every new account the same group (below).

## The two menus

**With rows ticked**, a bulk-actions button appears beside **Add**. Its
operations act on exactly the ticked accounts.

**The ⋯ button (Operations)** beside **Add** acts on the whole list as it is
filtered now, across every page of results, or on every account when no
filter is set. Each entry says "the current filter", and the dialogs it opens
say how many accounts they will reach before you confirm.

| Operation | Ticked rows | Operations menu |
| --- | --- | --- |
| Enable, Disable | **Enable**, **Disable** | |
| Reset used traffic | **Reset traffic** | **Reset traffic of the current filter…** |
| Forget registered devices | **Reset devices** | |
| Add time or traffic | **Extend and gift** | **Extend and gift the current filter…** |
| Set limits | **Set limits** | |
| Limit which configs accounts get | **Allowed configs** | |
| Hand to another owner | **Change owner** | |
| Put on or take off a template | **Add or remove a template** | **Add or remove a template on the current filter…** |
| Export a CSV list | **Download CSV** | **Download CSV of the current filter** |
| Export configs | **Download config pack** | |
| Delete | **Delete** | **Delete expired users…** |
| Delete long-expired accounts every day | | **Automatic delete…** |
| Create many accounts | | **Create users in bulk…** |

## What each operation does

### Enable and disable

**Disable** switches the accounts off, and they stay off until a person
switches them on: the panel does not bring them back by itself when they are
within their limits. **Enable** switches them on again, except accounts past
their expiry or over their volume, which the panel would switch straight back
off. Those are reported as left off. See [[use/users#disabling-and-enabling]].

### Reset traffic and reset devices

**Reset traffic** sets the used traffic of the accounts back to zero. Their
lifetime totals are kept.

**Reset devices** forgets every device the accounts have registered under
their device limit. The places free up. Devices that already hold the
configuration keep working.

### Extend and gift

Adds time to the expiry and traffic to the volume:

- **Add time**: in **Days** (up to ten years) or **Months** (up to 120),
  either way. A negative number takes time back. A month lands on the same
  day of the month, or on the last day of a shorter one (31 January plus one
  month is 28 February), counted in the **Calendar** you pick: Gregorian or
  Persian. A plan that has not started yet takes days only; months skip it
  and report it.
- **Add traffic**: in GB. A negative number takes traffic back.
- **Count expired accounts from today**: with this ticked, an account that
  ran out ten days ago and is given 30 days gets 30 days from today, not 20. The same goes for months.
  Accounts that have not expired still add to their own date.
- **Zero the usage as well**: also sets the accounts' used traffic back to
  zero, as **Reset traffic** does, so renewing a period is one step. The
  accounts are picked once, before anything changes: one that leaves the
  filter because of the time just added is still reset.

Time needs an expiry to move and traffic needs a volume to raise. An account
that never expires, or has unlimited traffic, is skipped for that part and
reported.

### Set limits

Sets **Volume**, **Expiry**, **Speed limit**, **Address limit**,
**Device limit** and **Periodic reset** on every selected account. Tick only
the fields you want to change; the rest are left exactly as they are.

- Setting an **Expiry** makes the accounts fixed-date: a length counted from
  the first connection is replaced by the date.
- Turning the periodic reset off also clears its cycle and its next date.

### Allowed configs

Sets the same config limit on every ticked account, replacing its own, or
removes the limit from all of them (**Remove the limit**). The rules are the
ones the user form has (see [[use/users#limiting-configs]]). **Set this
limit** needs at least one rule: removing the limit is its own choice. Only
accounts whose limit changed are counted. A reseller that sells plans only
cannot run it.

### Add or remove a template

Puts the accounts on one template, or takes them off it, and leaves every
other template they are on as it is. The template decides which nodes serve
an account (see [[use/users#templates]]), so this is how a group of users is moved onto
a new server or off an old one.

- **Add**: accounts on **All templates** are on it already and are not
  changed.
- **Remove**: an account on **All templates** stays on every other template,
  now listed one by one. It no longer joins a template created later.
- Removing an account's only template leaves it on no template: it is served
  by no node until you add one again.

A reseller's accounts are never put on a template the reseller may not use;
they are left out and reported. A reseller sees only its own templates here,
and one that sells plans only cannot run it.

### Change owner

Hands the ticked accounts to an admin, a reseller, or the panel. Only the owner
changes: the accounts keep their limits, links and nodes. Only main admins can
do it.

Handed to a reseller, the accounts count against its allowance, and the whole
selection is refused — nothing moves — when the reseller has expired or its
user limit has no room for all of them.

Accounts made before the panel recorded who created them belong to the
panel. This is how a main admin gives them to the admin who looks after them.

### Exports

**Download CSV** is a sheet with one row per account and its subscription
link: the list to hand over to someone. **Download config pack** is a zip of
every account's client configurations.

::: warning
An export carries every account's subscription link, which is as good as the
account itself. The panel records each export in the [[use/audit|audit log]]
even when change logging is off.
:::

### Delete and delete expired users

**Delete** removes the ticked accounts for good.

**Delete expired users…** removes every account whose expiry passed more than
the number of days you give (30 by default), including accounts the panel has
already switched off. It ignores the page's filters. Accounts counted from the
first connection that never started are left alone. The dialog shows how many
accounts it will delete before you confirm.

Pick groups under **Only in these groups** to delete from those groups alone.
With none picked, every group is covered, and so are accounts in no group.

### Automatic delete

**Automatic delete…** is a rule that deletes long-expired accounts once a day.
Only main admins can open it, and it is off until you switch it on. Saving it
always needs both the `users:write` and the `settings:write` permission, so an
API token without one of them is refused.

| Field | Default | |
| --- | --- | --- |
| **Delete automatically** | off | the switch |
| **In these groups** | none | the groups the rule covers, at least one. A group is matched exactly as it is written, spaces included. An account in no group is never deleted by it |
| **Expired for more than** | 90 days | how long after its expiry an account is deleted |
| **Tell the customer before** | 3 days | how long before the deletion the customer is told |
| **Include the users of resellers** | off | off, the accounts of resellers are left out, whatever their group |

With the switch on, the form shows how many accounts are past the rule right
now, before you save. Afterwards it shows what the last run did: how many
accounts it told and how many it deleted. A run that is still under way, or was
cut short, is marked as such, and its number of accounts told may be too low.

- **No account is deleted without a notice first.** The panel raises
  `user.deleting_soon` with the date ([[reference/events]]), and
  [[addons/shop|Shop]] and [[addons/notifier|the notifier]] tell the customer.
  The account is deleted only once the whole notice period has passed since its
  own notice; the daily run may come up to ten minutes early. The accounts that
  are already past the rule when you switch it on are therefore told first and
  deleted some days later.
- **A renewal calls the deletion off.** The customer keeps the same account and
  the same subscription link.
- **Switching the rule off takes the notices back**, and so does moving an
  account to a group the rule does not cover. If the rule covers the account
  again later, it is told again, with the full notice period.
- **A restored backup takes every notice back**, so customers are told again
  before anything is deleted: an account renewed after the backup was taken is
  not deleted on an old notice. The same happens when about two days or more
  pass between two daily runs, because the panel was off or its clock was wrong.
  In all these cases the event is raised again with a new date.
- Accounts that never expire are left alone, and so are accounts counted from
  the first connection that never started.
- One run tells at most 5,000 accounts and deletes at most 5,000. The rest wait
  for the next day.
- Every run is recorded in the [[use/audit|audit log]], even when change logging
  is off.
- To webhooks and addons the deletion is the event `user.bulk` with the
  operation `delete`, not one event per account: for every 500 accounts, one
  for each reseller whose accounts were deleted and one for all the others
  ([[reference/events]]).

::: warning
The panel only raises the event. If neither Shop nor the notifier passes it on,
customers hear nothing, and their accounts are deleted all the same. Deleted
accounts are gone for good. When no addon and no webhook would receive the
event now, the form shows a warning under **Tell the customer before** while
the rule's switch is on. An
addon that is suspended, or whose update still waits for approval, does not
count, and neither do the panel's own Telegram chats and email addresses.

Before you switch the rule on, update Shop or the notifier, whichever tells your
customers, and approve its update on the **Addons** page
([[use/addons#updates-and-approval]]). The panel raises the event once while a
notice stands, and an addon that does not receive it yet does not get it later.
:::

## Creating many users from a name pattern

**Create users in bulk…** creates a batch of accounts in one go, up to 500 at
a time, each with its own credentials.

1. Set **How many**, and a **Name pattern** with a counter or random part:

   | In the pattern | Becomes |
   | --- | --- |
   | `{n}` | the counter: 1, 2, 3… |
   | `{nnn}` | the counter padded to three digits: 001, 002… |
   | `{r}` | six random characters |
   | `{r3}` | three random characters |

   `shop-{nnn}` makes `shop-001`, `shop-002` and so on. A random part gives
   names a neighbour cannot guess. A pattern may have one counter at most, and
   as many random parts as you like. **Start at** sets the counter's first
   value.
2. Give the batch a **Group**, so you can find it again.
3. Pick a plan or set the limits, and the templates, as for a single user.
   **Limit configs** gives every account of the batch the same config limit.
4. Press **Create**.

A name already taken is skipped, so running the same batch twice fills the
gaps. When the batch is done, download the list (**Download the list**) or a
config pack to hand over. If a licence or a reseller's user limit stops the
batch partway, the dialog says how many were created and how much room is
left.

## What is refused, and why

Some accounts cannot be changed by some operations. The panel applies the
operation to the rest and reports the others, rather than failing the whole
selection.

| Refused | Why |
| --- | --- |
| Enabling an account past its expiry or over its volume | it would be switched off again within a minute. Renew it first. |
| Adding days to an account that never expires | there is no date to move |
| Adding traffic to an account with unlimited traffic | there is no cap to raise |
| Any change to an account outside the licence | it is view-only until you are back under the cap. It can still be deleted. See [[use/licence]]. |
| **Extend and gift** and **Set limits** for a reseller that sells from plans only | its accounts' limits are the plan's, and only you can change them |
| **Change owner** to a reseller without room for the whole selection | its user limit is checked once, for all the accounts together |
| **Add or remove a template** adding a reseller’s account to a template the reseller may not use | the reseller is limited to its own templates |
| Every change for a reseller whose **May edit and delete users** is off | it may create accounts and export them, but not change or remove them |

If a long operation is interrupted, the report says which accounts were
already processed. Running it again finishes the job.

## Related pages

- [[use/users]]: one account at a time.
- [[use/plans]]: the presets a batch can be created from.
- [[use/resellers]]: what a reseller may and may not do to its accounts.
