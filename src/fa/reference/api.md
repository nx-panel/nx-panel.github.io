---
title: "مرجع API"
description: "همهٔ مسیرهای REST API پنل: چه می‌گیرند، چه جواب می‌دهند، و چه کسی اجازهٔ فراخوانی‌شان را دارد."
order: 5
tags: [reference, api]
outline: [2, 2]
---

<script setup>
// Loaded on this page only: the reference is large.
import NxApi from '../../../.vitepress/theme/NxApi.vue'
</script>

# مرجع API

هر کاری که رابط وب پنل انجام می‌دهد از این API می‌گذرد، و برنامه‌های خودتان هم
می‌توانند همین کار را بکنند: یک سیستم صورت‌حساب، یک بات، یک اسکریپت پایش یا یک
[[addons/index|افزونه]]. این صفحه همهٔ مسیرها را فهرست می‌کند، ساخته‌شده از همان
سندی که پنل در `/api/openapi.json` سرو می‌کند. همچنین می‌توانید
[آن را به صورت YAML دانلود کنید](/openapi.yaml) تا در تولیدکننده‌های کد و
کلاینت‌های API استفاده شود.

## پیش از فراخوانی {#before-you-call-it}

- **آدرس پایه.** آدرس خود پنل، با مسیر پایه‌اش اگر دارد:
  `https://panel.example.com:28431/secret-path/api/v1/users`.
- **از `/api/v1` استفاده کنید.** هر مسیر دو بار سرو می‌شود، زیر `/api/…` و
  `/api/v1/…`. پیشوند `/api/v1` قرارداد پایدار برای یکپارچه‌سازی است؛ نسخهٔ
  بدون شماره مال رابط خود پنل است و ممکن است تغییر کند.
- **با توکن احراز هویت کنید.** یک [[~api-token|توکن API]] در صفحهٔ
  [[use/tokens|توکن‌های API]] بسازید و آن را به صورت
  `Authorization: Bearer <token>` بفرستید. توکن به جای مدیری که صاحبش است عمل
  می‌کند، هرگز با دسترسی بیشتر، و فقط روی مسیرهایی که دامنهٔ دسترسی‌اش اجازه
  می‌دهد.
- **فهرست‌ها صفحه‌بندی می‌شوند.** زیر `/api/v1` هر فهرست
  `{items, total, limit, offset}` جواب می‌دهد و `limit`، `offset`، `q` و
  `updated_since` را می‌پذیرد.
- **تکرار درخواست بی‌خطر است.** همراه درخواست ساختن یک هدر `Idempotency-Key`
  بفرستید، تا تکرار بعد از timeout همان جواب اول را برگرداند و چیزی دو بار ساخته
  نشود.
- **رویداد به جای پرس‌وجوی پیاپی.** برای اینکه بفهمید کی چیزی تغییر می‌کند، با یک
  [[use/webhooks|وبهوک]] در [[reference/events|رویدادها]] مشترک شوید.

```bash
curl -s https://panel.example.com:28431/api/v1/users?limit=5 \
  -H "Authorization: Bearer $TOKEN"
```

## پیکربندی پروتکل‌های خود NX {#own-protocols}

`config` هر اینباند، اوتباند یا اندپوینت گزینه‌های `type` آن را نگه می‌دارد،
همان JSON که زبانه‌ی JSON فرم نشان می‌دهد. پروتکل‌های زیر مال خود NX هستند، پس هیچ
مستند دیگری کلیدهایشان را نام نمی‌برد: این‌جا هر کلید با فیلدی که در فرم پنل دارد
آمده است. کلیدی که *فقط JSON* خورده
فیلدی ندارد: آن را در زبانه‌ی JSON فرم یا از طریق API بنویسید. کار هر فیلد در
[[protocols/more]] آمده است.

- اینباند گزینه‌های listen که هر اینباندی دارد (`listen`، `listen_port` و بقیه)
  را هم می‌گیرد، و اوتباند `server`، `server_port` و گزینه‌های dial که هر
  اوتباندی دارد.
- در اینباندی که کاربر دارد، پنل وقتی اینباند را به نود می‌فرستد `users` را از
  حساب‌هایی که اینباند به آن‌ها سرویس می‌دهد می‌سازد؛ فهرست `users` در `config`
  به کار نمی‌رود.

### اینباند MTProxy (`mtproxy`) {#own-mtproxy}

| کلید | در فرم |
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
| `concurrency` | *فقط JSON* |
| `auto_update` | *فقط JSON* |
| `allow_fallback_on_unknown_dc` | *فقط JSON* |
| `tolerate_time_skewness` | *فقط JSON* |
| `handshake_timeout` | *فقط JSON* |
| `throttle_check_interval` | *فقط JSON* |

- `faketls_host` کلید خود پنل است: در secret هر کاربر قرار می‌گیرد و هرگز
  به نود فرستاده نمی‌شود. خالی یا نبودنش یعنی `www.cloudflare.com`.
- `domain_fronting_host`، `domain_fronting_port` و
  `domain_fronting_proxy_protocol` می‌گویند اتصالی که تلگرام نیست، مثل یک
  پویشگر یا مرورگر، به کجا فرستاده شود تا پورت مثل سایت FakeTLS جواب بدهد. این
  [[use/fronting|دامین فرانتینگ]] پنل نیست. میزبان خالی یعنی سایت FakeTLS و پورت
  خالی یعنی 443.

### اینباند و اوتباند Mieru (`mieru`) {#own-mieru}

| کلید | فرم اینباند | فرم اوتباند |
|---|---|---|
| `listen_ports` | Listen port ranges | — |
| `server_ports` | — | Server port ranges |
| `transport` | Transport | Transport |
| `username` | — | Username |
| `password` | — | Password |
| `multiplexing` | — | Multiplexing |
| `traffic_pattern` | Traffic pattern | *فقط JSON* |
| `user_hint_is_mandatory` | User hint is mandatory | — |

### اینباند و اوتباند Sudoku (`sudoku`) {#own-sudoku}

| کلید | فرم اینباند | فرم اوتباند |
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
| `http_mask` | — | *فقط JSON* |
| `custom_table` | *فقط JSON* | *فقط JSON* |
| `custom_tables` | *فقط JSON* | *فقط JSON* |

- `http_mask` در اوتباند بلوکی است از `enabled`، `mode`، `host`، `path_root` و `multiplex`.

### اینباند و اوتباند TrustTunnel (`trusttunnel`) {#own-trusttunnel}

| کلید | فرم اینباند | فرم اوتباند |
|---|---|---|
| `username` | — | Username |
| `password` | — | Password |
| `network` | Network | *فقط JSON* |
| `quic` | — | QUIC |
| `congestion_controller` | Congestion controller | Congestion controller |
| `cwnd` | CWND | CWND |
| `health_check` | — | Health check |
| `multiplex` | — | *فقط JSON* |

- `multiplex` در اوتباند بلوکی است از `enabled`، `max_connections`، `min_streams` و `max_streams`.

### اینباند SSH (`ssh`) {#own-ssh}

| کلید | در فرم |
|---|---|
| `host_key` | Host key (list) |
| `host_key_path` | Host key path (list) |
| `max_auth_tries` | Max auth tries |
| `server_version` | Server version banner |
| `fallback` | *فقط JSON* |

- `fallback` یک سرور SSH واقعی است که ورودی‌ای که کاربر پنل نیست به آن سپرده
  می‌شود: `server` و `server_port` آن (خالی یعنی 22)، گزینه‌های dial، و `ca`،
  `issue_ca`، `host_key`، `host_key_path`، `host_key_algorithms` و
  `client_version`.

### اندپوینت سرور OpenConnect (`openconnect-server`) {#own-openconnect-server}

| کلید | در فرم |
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
| `system` | *فقط JSON* |
| `name` | *فقط JSON* |

- `tls` همان بلوک TLS است که هر اینباند TLS دارد؛ فرم کلیدهای بالا را ارائه می‌دهد.

### اندپوینت WARP (`masque-client`) {#own-warp}

یک `masque-client` که `server` را نام نمی‌برد Cloudflare WARP است و کلیدهای زیر
را می‌گیرد. اگر سروری نام ببرد، کلاینت MASQUE هسته به آن سرور است و به‌جای آن
کلیدهای خودش را می‌گیرد: `server`، `server_port`، `username`، `password`،
`tls`، `path`، `version`، `headers`، `protocol`، `http2_connect_mode`،
`disable_capsule_context_id`، `address` و گزینه‌های dial. نود 0.4.0 گزینه‌ی
context ID را با نام `capsule_include_context_id` و معنای برعکس می‌شناسد؛ پنل هر
دو نام را می‌پذیرد و برای هر نود نامی را می‌فرستد که همان نود می‌خواند.

| کلید | در فرم |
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
| `system` | *فقط JSON* |
| `udp_timeout` | *فقط JSON* |
| `udp_keepalive_period` | *فقط JSON* |
| `udp_initial_packet_size` | *فقط JSON* |
| `tls.cipher_suites` | *فقط JSON* |
| `tls.curve_preferences` | *فقط JSON* |
| `tls.fragment` | *فقط JSON* |
| `tls.fragment_fallback_delay` | *فقط JSON* |
| `tls.kernel_tx` | *فقط JSON* |
| `tls.kernel_rx` | *فقط JSON* |

- `tls.fragment` یک روش است: `segment`، `disorder` یا `record`. شکل قدیمی
  `fragment: true` و `record_fragment: true` پذیرفته و به‌صورت همان روش ذخیره
  می‌شود.
- `allowed_ips`، `congestion_controller`، `cwnd` و `reconnect_delay` که اوتباند
  پیش از v0.4.0 می‌گرفت، پذیرفته می‌شوند و کاری نمی‌کنند.
- تا v0.3، WARP اوتباند `masque` با همین کلیدها بود. پنل حالا نوع `masque` را
  روی `/api/outbounds` رد می‌کند و ردیف‌های ذخیره‌شده را با نوع `masque-client` به
  `/api/endpoints` برده است.

### کلیدهایی که NX به پروتکل‌های دیگر اضافه می‌کند {#own-keys-on-other-protocols}

| کلید | نوع | در فرم |
|---|---|---|
| `listen_ports` | اینباند `hysteria`، `hysteria2` | Port hopping ranges |
| `decryption` | اینباند `vless` | VLESS Encryption ← Server string ([[protocols/vless-encryption]]) |
| `encryption` | اوتباند `vless` | VLESS Encryption |

## مسیرها {#routes}

<NxApi />
