---
title: "API reference"
description: "Every route of the panel's REST API: what it takes, what it answers, and who may call it."
order: 5
tags: [reference, api]
outline: [2, 2]
---

<script setup>
// Loaded on this page only: the reference is large.
import NxApi from '../../.vitepress/theme/NxApi.vue'
</script>

# API reference

Everything the panel's web interface does goes through this API, and so can
your own programs: a billing system, a bot, a monitoring script or an
[[addons/index|addon]]. This page lists every route, built from the same
document the panel serves at `/api/openapi.json`. You can also
[download it as YAML](/openapi.yaml) for code generators and API clients.

## Before you call it

- **Base address.** The panel's own address, with its base path if it has one:
  `https://panel.example.com:28431/secret-path/api/v1/users`.
- **Use `/api/v1`.** Every route is served twice, under `/api/…` and
  `/api/v1/…`. The `/api/v1` prefix is the stable contract for integrations;
  the unversioned one belongs to the panel's own interface and may change.
- **Authenticate with a token.** Create an [[~api-token]] on the
  [[use/tokens|API tokens]] page and send it as `Authorization: Bearer <token>`.
  A token acts as the admin it belongs to, never with more rights, and only
  on the routes its scopes allow.
- **Lists are paged.** Under `/api/v1` a list answers
  `{items, total, limit, offset}` and takes `limit`, `offset`, `q` and
  `updated_since`.
- **Retries are safe.** Send an `Idempotency-Key` header with a create, and a
  retry after a timeout returns the first answer instead of creating twice.
- **Events instead of polling.** To learn when something changes, subscribe to
  [[reference/events|events]] with a [[use/webhooks|webhook]].

```bash
curl -s https://panel.example.com:28431/api/v1/users?limit=5 \
  -H "Authorization: Bearer $TOKEN"
```

## Config of NX's own protocols {#own-protocols}

An inbound's, outbound's or endpoint's `config` holds the options of its
`type`, the same JSON the form's JSON tab shows. The protocols below are NX's
own, so no other documentation names their keys: here is each key with the
field it is on the panel's form. A key marked
*JSON only* has no field: write it on the form's JSON tab or through the API.
What each field does is on [[protocols/more]].

- An inbound also takes the listen options every inbound has (`listen`,
  `listen_port` and the rest), and an outbound `server`, `server_port` and the
  dial options every outbound has.
- On an inbound that carries users, the panel builds `users` from the accounts
  the inbound serves when it sends the inbound to a node; a `users` list in
  `config` is not used.

### MTProxy inbound (`mtproxy`) {#own-mtproxy}

| Key | On the form |
|---|---|
| `faketls_host` | FakeTLS site |
| `domain_fronting_host` | Probe fallback address |
| `domain_fronting_port` | Probe fallback port |
| `domain_fronting_proxy_protocol` | Probe fallback PROXY protocol |
| `prefer_ip` | Prefer IP |
| `idle_timeout` | Idle timeout |
| `throttle_max_connections` | Max connections (throttle) |
| `doppelganger_urls` | Doppelganger URLs |
| `doppelganger_each` | Doppelganger interval |
| `doppelganger_per_raid` | Doppelganger per raid |
| `doppelganger_drs` | Doppelganger DRS |
| `concurrency` | *JSON only* |
| `auto_update` | *JSON only* |
| `allow_fallback_on_unknown_dc` | *JSON only* |
| `tolerate_time_skewness` | *JSON only* |
| `handshake_timeout` | *JSON only* |
| `throttle_check_interval` | *JSON only* |

- `faketls_host` is the panel's own key: it is baked into every user's
  secret and never sent to the node. Empty or absent is `www.cloudflare.com`.
- `domain_fronting_host`, `domain_fronting_port` and
  `domain_fronting_proxy_protocol` say where a connection that is not
  Telegram, such as a prober or a browser, is forwarded, so the port answers
  like the FakeTLS site. This is not the panel's
  [[use/fronting|domain fronting]]. An empty host is the FakeTLS site, an empty
  port 443.

### Mieru inbound and outbound (`mieru`) {#own-mieru}

| Key | Inbound form | Outbound form |
|---|---|---|
| `listen_ports` | Listen port ranges | — |
| `server_ports` | — | Server port ranges |
| `transport` | Transport | Transport |
| `username` | — | Username |
| `password` | — | Password |
| `multiplexing` | — | Multiplexing |
| `traffic_pattern` | Traffic pattern | *JSON only* |
| `user_hint_is_mandatory` | User hint is mandatory | — |

### Sudoku inbound and outbound (`sudoku`) {#own-sudoku}

| Key | Inbound form | Outbound form |
|---|---|---|
| `key` | Key | Key |
| `aead_method` | AEAD method | AEAD method |
| `table_type` | Table type | Table type |
| `padding_min` | Padding min | Padding min |
| `padding_max` | Padding max | Padding max |
| `enable_pure_downlink` | Pure downlink | Pure downlink |
| `handshake_timeout` | Handshake timeout (s) | — |
| `http_mask_mode` | HTTP mask mode | — |
| `path_root` | HTTP mask path root | — |
| `disable_http_mask` | Disable HTTP mask | — |
| `fallback` | Fallback (host:port) | — |
| `http_mask` | — | *JSON only* |
| `custom_table` | *JSON only* | *JSON only* |
| `custom_tables` | *JSON only* | *JSON only* |

- `http_mask` on an outbound is a block of `enabled`, `mode`, `host`, `path_root` and `multiplex`.

### TrustTunnel inbound and outbound (`trusttunnel`) {#own-trusttunnel}

| Key | Inbound form | Outbound form |
|---|---|---|
| `username` | — | Username |
| `password` | — | Password |
| `network` | Network | *JSON only* |
| `quic` | — | QUIC |
| `congestion_controller` | Congestion controller | Congestion controller |
| `cwnd` | CWND | CWND |
| `health_check` | — | Health check |
| `multiplex` | — | *JSON only* |

- `multiplex` on an outbound is a block of `enabled`, `max_connections`, `min_streams` and `max_streams`.

### SSH inbound (`ssh`) {#own-ssh}

| Key | On the form |
|---|---|
| `host_key` | Host key (list) |
| `host_key_path` | Host key path (list) |
| `max_auth_tries` | Max auth tries |
| `server_version` | Server version banner |
| `fallback` | *JSON only* |

- `fallback` is a real SSH server that a login which is no panel user is
  passed on to: its `server` and `server_port` (22 when empty), the dial
  options, and `ca`, `issue_ca`, `host_key`, `host_key_path`,
  `host_key_algorithms` and `client_version`.

### OpenConnect server endpoint (`openconnect-server`) {#own-openconnect-server}

| Key | On the form |
|---|---|
| `listen` | Listen address |
| `listen_port` | Listen port |
| `address` | Client IP pool (CIDR) |
| `tls.certificate` | TLS certificate (PEM text) |
| `tls.key` | TLS private key (PEM text) |
| `tls.alpn` | ALPN |
| `tls.min_version` | Min TLS version |
| `tls.max_version` | Max TLS version |
| `tls.cipher_suites` | TLS 1.2 cipher suites |
| `dns` | Pushed DNS servers |
| `default_domain` | Search domain |
| `routes` | Split-include routes |
| `mtu` | MTU |
| `dpd_interval` | DPD/keepalive (seconds) |
| `system` | *JSON only* |
| `name` | *JSON only* |

- `tls` is the TLS block every TLS inbound has; the form offers the keys above.

### WARP endpoint (`masque-client`) {#own-warp}

A `masque-client` that names no `server` is Cloudflare WARP and takes the keys
below. One that names a server is the core's MASQUE client to that server and
takes its keys instead: `server`, `server_port`, `username`, `password`,
`tls`, `path`, `version`, `headers`, `protocol`, `http2_connect_mode`,
`disable_capsule_context_id`, `address` and the dial options. Node 0.4.0 knows
the context ID option as its opposite, `capsule_include_context_id`; the panel
accepts either name and sends each node the one it reads.

| Key | On the form |
|---|---|
| `profile.id` | Profile ID |
| `profile.auth_token` | Auth token |
| `profile.license` | WARP+ licence key |
| `profile.recreate` | Recreate profile |
| `profile.detour` | Profile detour (outbound) |
| `name` | Interface name |
| `use_http2` | HTTP/2 mode |
| `use_ipv6` | Use IPv6 |
| `tls.insecure` | Allow insecure TLS |
| `system` | *JSON only* |
| `udp_timeout` | *JSON only* |
| `udp_keepalive_period` | *JSON only* |
| `udp_initial_packet_size` | *JSON only* |
| `tls.cipher_suites` | *JSON only* |
| `tls.curve_preferences` | *JSON only* |
| `tls.fragment` | *JSON only* |
| `tls.fragment_fallback_delay` | *JSON only* |
| `tls.kernel_tx` | *JSON only* |
| `tls.kernel_rx` | *JSON only* |

- `tls.fragment` is one method, `segment`, `disorder` or `record`; the older
  `fragment: true` and `record_fragment: true` are accepted and stored as
  the method.
- `allowed_ips`, `congestion_controller`, `cwnd` and `reconnect_delay`, which
  the outbound took before v0.4.0, are accepted and do nothing.
- Up to v0.3, WARP was the `masque` outbound with the same keys. The panel
  refuses type `masque` on `/api/outbounds` now and moved the stored ones to
  `/api/endpoints` as type `masque-client`.

### Keys NX adds to other protocols {#own-keys-on-other-protocols}

| Key | Type | On the form |
|---|---|---|
| `listen_ports` | `hysteria`, `hysteria2` inbound | Port hopping ranges |
| `decryption` | `vless` inbound | VLESS Encryption → Server string ([[protocols/vless-encryption]]) |
| `encryption` | `vless` outbound | VLESS Encryption |

## Routes

<NxApi />
