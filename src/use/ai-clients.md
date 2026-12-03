---
title: "AI clients"
description: "Let an AI assistant — claude.ai, ChatGPT, Claude Code, Cursor or a desktop app — read and run the panel through MCP, as the account it is connected for."
order: 32
group: services
tags: [access, api, security]
---

# AI clients

The panel can be driven by an AI assistant through **MCP** (the Model
Context Protocol): Claude in claude.ai or its apps, ChatGPT, Claude Code,
Cursor, VS Code, or a desktop app on a local model. You ask in plain words
("which accounts expire this week?", "renew ali for a month", "add a rule
that blocks example.org on the Germany template") and the assistant uses the
panel's tools to do it.

It acts as **the account it is connected for**, and can do exactly what that
account may do on the panel's own pages — no more. A reseller's assistant
sees and changes only the reseller's own customers. The page is under
**Services → AI clients** and is switched on by a main admin.

## Switching it on

MCP is off on a new panel, and while it is off the panel does not even
answer at its address. Turn it on with the switch at the top of the page.

An AI client does whatever its connection is allowed to. Keep MCP off if
nobody uses it, and give each connection only the permissions it needs.

## Who may connect

Connecting is a permission of its own on the [[use/roles|Roles]] page:
**Connect AI clients**. The main admin and operators have it; a reseller
does not, unless the main admin gives it to a reseller role on purpose.

A second permission, **Let an AI client’s generic API tool write…**, lets an
assistant use its "call any route" tool for changes. Without it that tool
only reads; every other tool still writes within the account's
permissions.

## The address

The page shows the address to give an assistant, ending in `/api/mcp`. It is
the address the page is open on; open the panel at the address the assistant
should use before you copy it.

## claude.ai and ChatGPT

These connect by signing in — there is no token to copy.

1. In claude.ai, open **Settings → Connectors → Add custom connector**. In
   ChatGPT, add a custom MCP server.
2. Paste the address.
3. A page of this panel opens. Sign in, and the panel asks what the
   connection may do:
   - the **name** the client gave itself, and the **address your browser
     goes back to** in large type — check it is the service you started
     from;
   - the **permissions** it gets, at most your own; leave out what it does
     not need;
   - **how long** it lasts: a day, 30 days, 90 days or until you disconnect
     it.
4. **Allow**, and the service is connected.

These services connect from their own servers, not from your phone or
computer, so the panel must be reachable from the internet. The page checks
the address for you:

| Check | Why |
| --- | --- |
| Served over HTTPS | Both services refuse plain HTTP |
| On port 443 | They connect to the standard HTTPS port |
| A public IPv4 address | claude.ai connects over IPv4 only; a name with only an IPv6 (AAAA) record cannot be connected |
| A certificate the public trusts | An ACME certificate works; the panel's self-signed one does not |

If the panel's firewall or [[use/security|allowed addresses]] are narrow,
let in Anthropic's `160.79.104.0/21` and `153.61.208.0/20`, and the addresses
OpenAI lists for its connectors. A panel reachable only inside a national
network, or only through a tunnel, cannot be connected from these services;
a token in a desktop client still works.

claude.ai sends every request to the panel with the user agent
`Claude-User`. A firewall, WAF or CDN in front of the panel that blocks AI
crawlers or bots — Cloudflare's "Block AI bots" or bot protection, a cloud
provider's bot rules — can refuse exactly those requests: the sign-in then
completes, and claude.ai says it could not finish connecting, while the
panel never sees a request. Let `Claude-User` through for the panel's
address.

A custom connector works on every claude.ai plan (the free plan allows one).
ChatGPT allows changes through a custom MCP server on Business, Enterprise
and Edu; on Pro it only reads.

## Claude Code, Cursor, VS Code and desktop apps

These connect from where they run, with an [[use/tokens|API token]]:

1. Create a token on **Access → API tokens**. Choose its permissions by
   hand — **Connect AI clients** and only what the assistant needs. A token
   with "all permissions" is refused here on purpose: connecting has to be
   asked for by name.
2. Put the token in the client's configuration. The page has the command for
   Claude Code and the JSON for Cursor and VS Code, with the address already
   filled in.

## What the assistant can do

The tools follow the panel's areas: users (find, show, create, edit, renew,
bulk operations), plans and templates, nodes (status, health, logs, sync,
switching on and off), the configuration pool and routing, reports, the
licence and the change log. An assistant sees only the tools the connection
can use.

Three things make its changes safe:

- **Nothing large happens in one step.** A bulk operation, and every change
  to the configuration (inbounds, outbounds, endpoints, rule sets,
  templates, fronts, tunnels, plans, a node's template), is shown first: how
  many accounts, which fields change, which templates and nodes it reaches.
  The assistant shows you that and applies it only with the code the preview
  gave, within five minutes. A configuration change is refused if the row
  changed meanwhile; a bulk operation by filter reads its filter again when
  it runs, so it acts on what the filter finds then.
- **An edit changes only what it names.** Keys, peers and user lists stay as
  they were.
- **A configuration change can be undone** for an hour: an edit exactly as
  it was, a deletion as a new row with the same settings, back on the
  templates that still exist (what else pointed at it — an inbound's fronts,
  a template's nodes, accounts and plans — is set again by hand). After a
  routing change the assistant can ask a node where a connection would go
  now.

Keys, passwords and tokens are left out of what an assistant reads — what it reads goes to its provider — except the links a customer is given, which it is asked for on purpose. A customer's app config files (`.ovpn`, WireGuard `.conf`) are never handed to it, not even through the "call any route" tool: their keys are inside the text.

Text that customers, resellers or strangers wrote — account names and notes,
contact details, log lines — reaches the assistant marked as data, so an
instruction hidden in a note is not followed as one.

## Connections

The page lists every account's connections: the client, the account, when
it was last used and when it ends. Each account sees its own under **AI
connections** on its menu. **Disconnect** ends one at once.

A connection also ends with its account's other ways in: a password change,
a reset, a change of role, a reseller account expiring, and **Sign out other
sessions**.

Everything an assistant changes is in the [[use/audit|change log]] with
**via** `mcp` (a token) or `mcp:<client>` (a connection by sign-in), and the
log filters on it.
