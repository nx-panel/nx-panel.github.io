---
title: "Справочник API"
description: "Все маршруты REST API панели: что они принимают, что отвечают и кто может их вызывать."
order: 5
tags: [reference, api]
outline: [2, 2]
---

<script setup>
// Loaded on this page only: the reference is large.
import NxApi from '../../../.vitepress/theme/NxApi.vue'
</script>

# Справочник API

Всё, что делает веб-интерфейс панели, идёт через этот API, и так же могут
работать ваши собственные программы: биллинг, бот, скрипт мониторинга или
[[addons/index|дополнение]]. Эта страница перечисляет все маршруты; она
собрана из того же документа, который панель отдаёт по адресу
`/api/openapi.json`. Его также можно [скачать в YAML](/openapi.yaml) для
генераторов кода и API-клиентов.

## Перед вызовом {#before-you-call-it}

- **Базовый адрес.** Собственный адрес панели, с базовым путём, если он есть:
  `https://panel.example.com:28431/secret-path/api/v1/users`.
- **Используйте `/api/v1`.** Каждый маршрут доступен дважды: под `/api/…` и
  под `/api/v1/…`. Префикс `/api/v1` — стабильный контракт для интеграций;
  префикс без версии принадлежит собственному интерфейсу панели и может
  меняться.
- **Аутентификация токеном.** Создайте [[~api-token|API-токен]] на странице
  [[use/tokens|API-токенов]] и передавайте его как
  `Authorization: Bearer <token>`. Токен действует от имени администратора, которому принадлежит,
  никогда с большими правами, и только на маршрутах, разрешённых его
  областями.
- **Списки постраничные.** Под `/api/v1` список отвечает
  `{items, total, limit, offset}` и принимает `limit`, `offset`, `q` и
  `updated_since`.
- **Повторы безопасны.** Передайте заголовок `Idempotency-Key` при создании,
  и повтор после тайм-аута вернёт первый ответ, а не создаст запись дважды.
- **События вместо опроса.** Чтобы узнавать об изменениях, подпишитесь на
  [[reference/events|события]] через [[use/webhooks|вебхук]].

```bash
curl -s https://panel.example.com:28431/api/v1/users?limit=5 \
  -H "Authorization: Bearer $TOKEN"
```

## Конфигурация собственных протоколов NX {#own-protocols}

`config` инбаунда, аутбаунда или эндпоинта хранит параметры его `type` — тот
же JSON, что показывает вкладка JSON формы. Протоколы ниже — собственные
протоколы NX, и никакая другая документация не называет их ключи: здесь каждый
ключ указан вместе с полем, которое у него есть в форме панели. У
ключа с пометкой *только JSON* поля нет: задайте его на вкладке JSON формы или
через API. Что делает каждое поле, описано в [[protocols/more]].

- Инбаунд также принимает параметры прослушивания, общие для всех инбаундов
  (`listen`, `listen_port` и остальные), а аутбаунд — `server`, `server_port` и
  параметры подключения, общие для всех аутбаундов.
- В инбаунде с пользователями панель строит `users` из учётных записей, которые
  обслуживает инбаунд, когда отправляет его на узел; список `users` в `config`
  не используется.

### Инбаунд MTProxy (`mtproxy`) {#own-mtproxy}

| Ключ | В форме |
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
| `concurrency` | *только JSON* |
| `auto_update` | *только JSON* |
| `allow_fallback_on_unknown_dc` | *только JSON* |
| `tolerate_time_skewness` | *только JSON* |
| `handshake_timeout` | *только JSON* |
| `throttle_check_interval` | *только JSON* |

- `faketls_host` — собственный ключ панели: он входит в секрет каждого
  пользователя и никогда не отправляется на узел. Пустое или отсутствующее
  значение означает `www.cloudflare.com`.
- `domain_fronting_host`, `domain_fronting_port` и
  `domain_fronting_proxy_protocol` задают, куда пересылается соединение, которое
  не является Telegram, например сканер или браузер, чтобы порт отвечал как
  сайт FakeTLS. Это не [[use/fronting|доменный фронтинг]] панели. Пустой адрес — это
  сам сайт FakeTLS, пустой порт — 443.

### Инбаунд и аутбаунд Mieru (`mieru`) {#own-mieru}

| Ключ | Форма инбаунда | Форма аутбаунда |
|---|---|---|
| `listen_ports` | Listen port ranges | — |
| `server_ports` | — | Server port ranges |
| `transport` | Transport | Transport |
| `username` | — | Username |
| `password` | — | Password |
| `multiplexing` | — | Multiplexing |
| `traffic_pattern` | Traffic pattern | *только JSON* |
| `user_hint_is_mandatory` | User hint is mandatory | — |

### Инбаунд и аутбаунд Sudoku (`sudoku`) {#own-sudoku}

| Ключ | Форма инбаунда | Форма аутбаунда |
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
| `http_mask` | — | *только JSON* |
| `custom_table` | *только JSON* | *только JSON* |
| `custom_tables` | *только JSON* | *только JSON* |

- `http_mask` в аутбаунде — блок из `enabled`, `mode`, `host`, `path_root` и `multiplex`.

### Инбаунд и аутбаунд TrustTunnel (`trusttunnel`) {#own-trusttunnel}

| Ключ | Форма инбаунда | Форма аутбаунда |
|---|---|---|
| `username` | — | Username |
| `password` | — | Password |
| `network` | Network | *только JSON* |
| `quic` | — | QUIC |
| `congestion_controller` | Congestion controller | Congestion controller |
| `cwnd` | CWND | CWND |
| `health_check` | — | Health check |
| `multiplex` | — | *только JSON* |

- `multiplex` в аутбаунде — блок из `enabled`, `max_connections`, `min_streams` и `max_streams`.

### Инбаунд SSH (`ssh`) {#own-ssh}

| Ключ | В форме |
|---|---|
| `host_key` | Host key (list) |
| `host_key_path` | Host key path (list) |
| `max_auth_tries` | Max auth tries |
| `server_version` | Server version banner |
| `fallback` | *только JSON* |

- `fallback` — настоящий SSH-сервер, которому передаётся вход, не принадлежащий
  пользователю панели: его `server` и `server_port` (22, если пусто), параметры
  подключения, а также `ca`, `issue_ca`, `host_key`, `host_key_path`,
  `host_key_algorithms` и `client_version`.

### Эндпоинт сервера OpenConnect (`openconnect-server`) {#own-openconnect-server}

| Ключ | В форме |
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
| `system` | *только JSON* |
| `name` | *только JSON* |

- `tls` — тот же TLS-блок, что у любого инбаунда с TLS; форма предлагает ключи выше.

### Эндпоинт WARP (`masque-client`) {#own-warp}

`masque-client`, который не называет `server`, — это Cloudflare WARP с ключами
ниже. Если сервер назван, это клиент MASQUE ядра к этому серверу со своими
ключами: `server`, `server_port`, `username`, `password`, `tls`, `path`,
`version`, `headers`, `protocol`, `http2_connect_mode`,
`disable_capsule_context_id`, `address` и параметры подключения. Узел 0.4.0
знает параметр context ID под именем `capsule_include_context_id` с обратным
смыслом; панель принимает оба имени и отправляет каждому узлу то, которое он
читает.

| Ключ | В форме |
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
| `system` | *только JSON* |
| `udp_timeout` | *только JSON* |
| `udp_keepalive_period` | *только JSON* |
| `udp_initial_packet_size` | *только JSON* |
| `tls.cipher_suites` | *только JSON* |
| `tls.curve_preferences` | *только JSON* |
| `tls.fragment` | *только JSON* |
| `tls.fragment_fallback_delay` | *только JSON* |
| `tls.kernel_tx` | *только JSON* |
| `tls.kernel_rx` | *только JSON* |

- `tls.fragment` — один метод: `segment`, `disorder` или `record`. Старые
  `fragment: true` и `record_fragment: true` принимаются и сохраняются как
  этот метод.
- `allowed_ips`, `congestion_controller`, `cwnd` и `reconnect_delay`, которые
  принимал аутбаунд до v0.4.0, принимаются и ничего не делают.
- До v0.3 WARP был аутбаундом `masque` с теми же ключами. Теперь панель
  отклоняет тип `masque` на `/api/outbounds`, а сохранённые записи перенесла в
  `/api/endpoints` с типом `masque-client`.

### Ключи, которые NX добавляет к другим протоколам {#own-keys-on-other-protocols}

| Ключ | Тип | В форме |
|---|---|---|
| `listen_ports` | инбаунд `hysteria`, `hysteria2` | Port hopping ranges |
| `decryption` | инбаунд `vless` | VLESS Encryption → Server string ([[protocols/vless-encryption]]) |
| `encryption` | аутбаунд `vless` | VLESS Encryption |

## Маршруты {#routes}

<NxApi />
