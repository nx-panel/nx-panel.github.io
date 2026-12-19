---
title: "روترهای MikroTik"
description: "یک روتر MikroTik (‏RouterOS 7) را با WireGuard، OpenVPN، SSTP یا IKEv2 به یک نود وصل کنید، با مقدارهایی از فایل‌هایی که پنل به هر کاربر می‌دهد."
order: 12.7
tags: [protocols, certificates]
---

# روترهای MikroTik

یک روتر MikroTik می‌تواند مثل یکی از کاربرها به یک [[~node|نود]] وصل شود و
ترافیک یک دفتر یا یک خانه را از آن بفرستد. RouterOS 7 برای چهار تا از
اندپوینت‌های سرور نود کلاینت دارد. هر کدام مقدارهایش را از فایل‌هایی می‌گیرد که
پنل از قبل به کاربر می‌دهد: در [[~subscription-page|صفحه‌ی اشتراک]]، یا از ردیف
کاربر (**QR / لینک‌ها ← اپ‌های کلاینت**؛ [[use/endpoints#app-config-files]] را
ببینید). OpenConnect و MASQUE کلاینت RouterOS ندارند.

| اندپوینت | مقدارها از | چه لازم دارد |
| --- | --- | --- |
| WireGuard | فایل `.conf` | RouterOS 7 |
| OpenVPN | فایل `.ovpn`، با import | RouterOS 7 |
| SSTP | فایل `.ps1` ویندوز | گواهی RSA روی نود ([SSTP](#sstp)) |
| IKEv2 | فایل `.sswan` یا `.ps1` ویندوز | RouterOS 7 |

این قدم‌ها روی RouterOS 7.25.3 بررسی شده‌اند. دستورها را در ترمینال روتر بزنید
(Winbox یا WebFig ← **New Terminal**، یا SSH) و هر `<…>` را با مقدار داخل فایل
عوض کنید. هر کاربر یک حساب است: روتر مثل هر دستگاه دیگری از محدودیت آدرس و
ترافیک همان حساب استفاده می‌کند.

## گواهی سرور {#certificate}

OpenVPN، SSTP و IKEv2 گواهی نود را بررسی می‌کنند و روتر باید به صادرکننده‌ی آن
اعتماد کند. RouterOS ریشه‌های داخلی‌اش را برای کلاینت‌های VPN به کار نمی‌برد،
پس صادرکننده یک بار وارد می‌شود؛ چه گواهی، گواهی خودامضای پنل باشد (پیش‌فرض)
و چه از یک مرجع عمومی.

فایل‌های `.ps1` ویندوز گواهی خودامضای پنل را به‌صورت base64 دارند: متن بین
`FromBase64String('` و `')` را کپی کنید. همین متن در `.sswan` مقدار `cert` است.
بعد:

```
/file add name=nx-ca.crt contents=[:convert from=base64 "<base64 text>"]
/certificate import file-name=nx-ca.crt name=nx-ca passphrase=""
```

`/file add` به RouterOS 7.9 یا بالاتر نیاز دارد. import فایل را پاک می‌کند. برای
OpenVPN این قدم لازم نیست: import فایل `.ovpn` گواهی‌اش را خودش وارد می‌کند.

## WireGuard {#wireguard}

از فایل `.conf`:

```
/interface wireguard add name=nx-wg private-key="<PrivateKey>"
/interface wireguard peers add interface=nx-wg public-key="<PublicKey>" endpoint-address=<Endpoint host> endpoint-port=<Endpoint port> allowed-address=0.0.0.0/0,::/0 persistent-keepalive=25s
/ip address add address=<Address> interface=nx-wg
```

`allowed-address` برخلاف `wg-quick` در RouterOS هیچ route‌ای اضافه نمی‌کند: تا
وقتی ترافیکی به تونل route نشود، چیزی از آن نمی‌رود
([فرستادن ترافیک از تونل](#routing)). خط `DNS` فایل استفاده نمی‌شود.

## OpenVPN {#openvpn}

1. در فایل `.ovpn`، بلوک از `<auth-user-pass>` تا `</auth-user-pass>` را با یک
   خط تنها `auth-user-pass` عوض کنید. RouterOS این بلوک را نمی‌پذیرد. نام کاربری
   و رمزی را که در آن بود نگه دارید.
2. فایل را روی روتر بارگذاری کنید (Winbox یا WebFig ← **Files**).
3. آن را با نام کاربری و رمز import کنید، بعد کلاینتی را که ساخت پیدا کنید:

   ```
   /interface ovpn-client import-ovpn-configuration file-name=<file>.ovpn ovpn-user=<username> ovpn-password=<password>
   /interface ovpn-client print
   ```

4. import کلاینت را خاموش و بدون بررسی گواهی سرور می‌گذارد. هر دو را روشن کنید،
   با نامی که `print` نشان داد:

   ```
   /interface ovpn-client set <name> name=nx-ovpn verify-server-certificate=yes disabled=no
   ```

import درباره‌ی `remote-cert-eku` و `setenv` که نمی‌شناسد هشدار می‌دهد؛ کلاینت
بدون آن‌ها وصل می‌شود. محافظت از کانال کنترل (`tls-auth`، `tls-crypt`) هم فقط از
راه همین import به RouterOS می‌رسد و `tls-crypt` به RouterOS 7.17 یا بالاتر نیاز
دارد.

## SSTP {#sstp}

کلاینت SSTP در RouterOS فقط با گواهی RSA ارتباط TLS برقرار می‌کند. گواهی‌هایی که
پنل می‌سازد، خودامضا یا از Let's Encrypt، کلید ECDSA دارند و با آن‌ها کلاینت در
handshake ‏TLS می‌ماند (`ssl: fatal alert handshake` در لاگ روتر). برای MikroTik
روی SSTP به نود یا اندپوینت یک گواهی RSA از خودتان بدهید (**دلخواه (متن PEM)**
در [[use/certificates]]) و صادرکننده‌اش را مثل [گواهی سرور](#certificate) وارد
کنید.

سرور و نام کاربری و رمز در فایل `.ps1` هستند: سرور `$Server` است (با `:port`
وقتی پورت 443 نیست)، و نام کاربری و رمز دو مقدار خط `rasdial` هستند.

```
/interface sstp-client add name=nx-sstp connect-to=<server> port=<port> user=<username> password=<password> verify-server-certificate=yes pfs=yes add-default-route=no disabled=no
```

`pfs=yes` لازم است: بدون آن کلاینت فقط روشی برای تبادل کلید پیشنهاد می‌کند که
نود نمی‌پذیرد.

## IKEv2 {#ikev2}

سرور مقدار `addr` در `.sswan` است (یا `$Server` در `.ps1`)، نام کاربری `eap_id`
و رمز `shared_secret` آن (یا دو مقدار خط `rasdial` در `.ps1`). اول گواهی را وارد
کنید ([گواهی سرور](#certificate)).

```
/ip ipsec profile add name=nx hash-algorithm=sha256 enc-algorithm=aes-256 dh-group=ecp256,modp2048
/ip ipsec proposal add name=nx enc-algorithms=aes-256-gcm auth-algorithms="" pfs-group=none
/ip ipsec mode-config add name=nx responder=no connection-mark=nx-ike
/ip ipsec policy group add name=nx
/ip ipsec policy add group=nx template=yes src-address=0.0.0.0/0 dst-address=0.0.0.0/0 proposal=nx
/ip ipsec peer add name=nx address=<server>/32 exchange-mode=ike2 profile=nx
/ip ipsec identity add peer=nx auth-method=eap eap-methods=eap-mschapv2 username=<username> password=<password> generate-policy=port-strict mode-config=nx policy-template-group=nx
```

`/ip ipsec active-peers print` نود را `established` نشان می‌دهد. IKEv2 در RouterOS
اینترفیسی نمی‌سازد: ترافیکی از آن می‌رود که اتصالش با `nx-ike` علامت خورده باشد،
و روتر آدرسی را که نود به آن داده خودش روی آن ترافیک می‌گذارد. آنچه باید از این
راه برود را علامت بزنید، مثلاً یک شبکه‌ی محلی، و ترافیک به شبکه‌های خود روتر را
کنار بگذارید:

```
/ip firewall mangle add chain=prerouting src-address=<local network> dst-address=!<local network> action=mark-connection new-connection-mark=nx-ike
```

ترافیک خود روتر به‌جای آن در `chain=output` علامت می‌خورد. قالب policy باید
`0.0.0.0/0` بماند: نود کل فضای آدرس را پیشنهاد می‌کند و RouterOS قالبی تنگ‌تر از
آن را رد می‌کند (`TS_UNACCEPTABLE` در لاگش).

## فرستادن ترافیک از تونل {#routing}

WireGuard، OpenVPN و SSTP یک اینترفیس می‌سازند (`nx-wg`، `nx-ovpn`، `nx-sstp`)
و ترافیک وقتی از آن می‌رود که یک route به آن اشاره کند. یک مقصد:

```
/ip route add dst-address=<address>/32 gateway=nx-wg
```

یک شبکه‌ی محلی کامل، با یک جدول route جداگانه:

```
/routing table add name=via-nx fib
/ip route add dst-address=0.0.0.0/0 gateway=nx-wg routing-table=via-nx
/routing rule add src-address=<local network> action=lookup-only-in-table table=via-nx
/ip firewall nat add chain=srcnat out-interface=nx-wg action=masquerade
```

masquerade لازم است: نود حساب را با همان یک آدرس تونلش می‌شناسد و نود WireGuard
هر چیزی را که از آدرس دیگری فرستاده شود دور می‌ریزد. route پیش‌فرض خود روتر را
دست نزنید تا همچنان به نود برسد.

## مرتبط {#related}

- [[use/endpoints]]: اندپوینت‌های سرور و فایل‌هایی که هر کاربر می‌گیرد.
- [[protocols/wireguard]]، [[protocols/openvpn]]، [[protocols/ikev2-sstp]]: این پروتکل‌ها روی نود.
- [[use/certificates]]: گواهی‌های نود، و گواهی دلخواه.
