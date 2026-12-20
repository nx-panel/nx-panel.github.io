---
title: "Маршрутизаторы MikroTik"
description: "Подключите маршрутизатор MikroTik (RouterOS 7) к узлу через WireGuard, OpenVPN, SSTP или IKEv2, со значениями из файлов, которые панель выдаёт каждому пользователю."
order: 12.7
tags: [protocols, certificates]
---

# Маршрутизаторы MikroTik

Маршрутизатор MikroTik может подключиться к [[~node|узлу]] как один из его
пользователей и пропускать через него трафик офиса или дома. В RouterOS 7 есть
клиент для четырёх серверных эндпоинтов узла. Каждый берёт значения из файлов,
которые панель уже выдаёт пользователю: на
[[~subscription-page|странице подписки]] или из строки пользователя
(**QR / ссылки → Клиентские приложения**, см.
[[use/endpoints#app-config-files]]). У OpenConnect и MASQUE клиента в RouterOS
нет.

| Эндпоинт | Значения из | Что нужно |
| --- | --- | --- |
| WireGuard | файла `.conf` | RouterOS 7 |
| OpenVPN | файла `.ovpn`, импортом | RouterOS 7 |
| SSTP | сценария Windows `.ps1` | сертификат RSA на узле ([SSTP](#sstp)) |
| IKEv2 | файла `.sswan` или сценария Windows `.ps1` | RouterOS 7 |

Эти шаги проверены на RouterOS 7.25.3. Вводите команды в терминале
маршрутизатора (Winbox или WebFig → **New Terminal**, или SSH) и заменяйте
каждое `<…>` значением из файла. Каждый пользователь — одна учётная запись:
маршрутизатор расходует её лимит адресов и трафик, как любое другое
устройство.

## Сертификат сервера {#certificate}

OpenVPN, SSTP и IKEv2 проверяют сертификат узла, и маршрутизатор должен
доверять тому, кто его выдал. RouterOS не использует встроенные корневые
сертификаты для своих VPN-клиентов, поэтому издателя импортируют один раз —
будь то самоподписанный сертификат панели (по умолчанию) или сертификат
публичного центра.

Сценарии Windows `.ps1` содержат самоподписанный сертификат панели в base64:
скопируйте текст между `FromBase64String('` и `')`. В `.sswan` тот же текст —
значение `cert`. Затем:

```
/file add name=nx-ca.crt contents=[:convert from=base64 "<base64 text>"]
/certificate import file-name=nx-ca.crt name=nx-ca passphrase=""
```

`/file add` требует RouterOS 7.9 или новее. Импорт удаляет файл. Для OpenVPN
этот шаг не нужен: импорт `.ovpn` сам переносит его сертификат.

## WireGuard {#wireguard}

Из файла `.conf`:

```
/interface wireguard add name=nx-wg private-key="<PrivateKey>"
/interface wireguard peers add interface=nx-wg public-key="<PublicKey>" endpoint-address=<Endpoint host> endpoint-port=<Endpoint port> allowed-address=0.0.0.0/0,::/0 persistent-keepalive=25s
/ip address add address=<Address> interface=nx-wg
```

В отличие от `wg-quick`, `allowed-address` в RouterOS не добавляет маршрутов:
через туннель ничего не идёт, пока туда не направлен маршрут
([Пропуск трафика через туннель](#routing)). Строка `DNS` из файла не
используется.

## OpenVPN {#openvpn}

1. В `.ovpn` замените блок от `<auth-user-pass>` до `</auth-user-pass>` одной
   строкой `auth-user-pass`. RouterOS этот блок не принимает. Сохраните имя
   пользователя и пароль, которые в нём были.
2. Загрузите файл на маршрутизатор (Winbox или WebFig → **Files**).
3. Импортируйте его с логином и найдите созданный клиент:

   ```
   /interface ovpn-client import-ovpn-configuration file-name=<file>.ovpn ovpn-user=<username> ovpn-password=<password>
   /interface ovpn-client print
   ```

4. Импорт оставляет клиент выключенным и без проверки сертификата сервера.
   Включите и то и другое, по имени, которое показал `print`:

   ```
   /interface ovpn-client set <name> name=nx-ovpn verify-server-certificate=yes disabled=no
   ```

Импорт предупреждает о незнакомых ему `remote-cert-eku` и `setenv`; клиент
подключается и без них. Защита канала управления (`tls-auth`, `tls-crypt`)
тоже попадает в RouterOS только через этот импорт, а `tls-crypt` требует
RouterOS 7.17 или новее.

## SSTP {#sstp}

Клиент SSTP в RouterOS устанавливает TLS только с сертификатом RSA.
Сертификаты, которые делает панель, самоподписанные или от Let's Encrypt,
имеют ключи ECDSA, и с ними клиент останавливается на TLS-рукопожатии
(`ssl: fatal alert handshake` в журнале маршрутизатора). Для MikroTik по SSTP
дайте узлу или эндпоинту собственный сертификат RSA (**Свой (вставить PEM)** в
[[use/certificates]]) и импортируйте его издателя, как в разделе
[Сертификат сервера](#certificate).

Сервер и логин есть в `.ps1`: сервер — это `$Server` (с `:port`, если порт не
443), имя пользователя и пароль — два значения в строке `rasdial`.

```
/interface sstp-client add name=nx-sstp connect-to=<server> port=<port> user=<username> password=<password> verify-server-certificate=yes pfs=yes add-default-route=no disabled=no
```

`pfs=yes` обязателен: без него клиент предлагает только обмен ключами,
который узел не принимает.

## IKEv2 {#ikev2}

Сервер — это `addr` из `.sswan` (или `$Server` в `.ps1`), имя пользователя —
его `eap_id`, пароль — его `shared_secret` (или два значения в строке
`rasdial` в `.ps1`). Сначала импортируйте сертификат
([Сертификат сервера](#certificate)).

```
/ip ipsec profile add name=nx hash-algorithm=sha256 enc-algorithm=aes-256 dh-group=ecp256,modp2048
/ip ipsec proposal add name=nx enc-algorithms=aes-256-gcm auth-algorithms="" pfs-group=none
/ip ipsec mode-config add name=nx responder=no connection-mark=nx-ike
/ip ipsec policy group add name=nx
/ip ipsec policy add group=nx template=yes src-address=0.0.0.0/0 dst-address=0.0.0.0/0 proposal=nx
/ip ipsec peer add name=nx address=<server>/32 exchange-mode=ike2 profile=nx
/ip ipsec identity add peer=nx auth-method=eap eap-methods=eap-mschapv2 username=<username> password=<password> generate-policy=port-strict mode-config=nx policy-template-group=nx
```

`/ip ipsec active-peers print` показывает узел в состоянии `established`.
IKEv2 в RouterOS не создаёт интерфейса: через него идёт трафик, соединение
которого помечено `nx-ike`, и маршрутизатор сам ставит на этот трафик адрес,
выданный узлом. Пометьте то, что должно идти этим путём, например локальную
сеть, исключив трафик к собственным сетям маршрутизатора:

```
/ip firewall mangle add chain=prerouting src-address=<local network> dst-address=!<local network> action=mark-connection new-connection-mark=nx-ike
```

Собственный трафик маршрутизатора помечается вместо этого в `chain=output`.
Шаблон политики должен оставаться `0.0.0.0/0`: узел предлагает всё адресное
пространство, а RouterOS отклоняет более узкий шаблон (`TS_UNACCEPTABLE` в
журнале).

## Пропуск трафика через туннель {#routing}

WireGuard, OpenVPN и SSTP создают интерфейс (`nx-wg`, `nx-ovpn`, `nx-sstp`),
и трафик идёт через него, когда туда указывает маршрут. Один адресат:

```
/ip route add dst-address=<address>/32 gateway=nx-wg
```

Вся локальная сеть, через отдельную таблицу маршрутизации:

```
/routing table add name=via-nx fib
/ip route add dst-address=0.0.0.0/0 gateway=nx-wg routing-table=via-nx
/routing rule add src-address=<local network> action=lookup-only-in-table table=via-nx
/ip firewall nat add chain=srcnat out-interface=nx-wg action=masquerade
```

Маскарадинг обязателен: узел знает учётную запись по её единственному адресу
в туннеле, а узел WireGuard отбрасывает всё, что отправлено с другого. Не
трогайте собственный маршрут по умолчанию маршрутизатора, чтобы он
по-прежнему доходил до узла.

## Связанные страницы {#related}

- [[use/endpoints]]: серверные эндпоинты и файлы, которые получает каждый пользователь.
- [[protocols/wireguard]], [[protocols/openvpn]], [[protocols/ikev2-sstp]]: эти протоколы на узле.
- [[use/certificates]]: сертификаты узла и свой сертификат.
