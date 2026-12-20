---
title: "MikroTik routers"
description: "Connect a MikroTik router (RouterOS 7) to a node over WireGuard, OpenVPN, SSTP or IKEv2, with the values from the files the panel gives each user."
order: 12.7
tags: [protocols, certificates]
---

# MikroTik routers

A MikroTik router can connect to a [[~node]] as one of its users, and send
the traffic of an office or a home through it. RouterOS 7 has a client for
four of the node's server endpoints. Each takes its values from the files the
panel already gives the user: on the [[~subscription-page|subscription page]],
or from the user's row (**QR / Links → Client apps**, see
[[use/endpoints#app-config-files]]). OpenConnect and MASQUE have no RouterOS
client.

| Endpoint | Values from | What it needs |
| --- | --- | --- |
| WireGuard | the `.conf` | RouterOS 7 |
| OpenVPN | the `.ovpn`, imported | RouterOS 7 |
| SSTP | the Windows `.ps1` | an RSA certificate on the node ([SSTP](#sstp)) |
| IKEv2 | the `.sswan` or the Windows `.ps1` | RouterOS 7 |

These steps were checked on RouterOS 7.25.3. Type the commands in the
router's terminal (Winbox or WebFig → **New Terminal**, or SSH) and replace
each `<…>` with the value from the file. Each user is one account: a router
uses the account's address limit and traffic like any other device.

## The server's certificate {#certificate}

OpenVPN, SSTP and IKEv2 check the node's certificate, and the router has to
trust whoever issued it. RouterOS does not use its built-in roots for its VPN
clients, so the issuer is imported once, whether the certificate is the
panel's self-signed one (the default) or one from a public CA.

The Windows `.ps1` files carry the panel's self-signed certificate in base64:
copy the text between `FromBase64String('` and `')`. The `.sswan` has the same
text as its `cert`. Then:

```
/file add name=nx-ca.crt contents=[:convert from=base64 "<base64 text>"]
/certificate import file-name=nx-ca.crt name=nx-ca passphrase=""
```

`/file add` needs RouterOS 7.9 or later. The import removes the file. For
OpenVPN this step is not needed: importing the `.ovpn` brings its certificate
in.

## WireGuard {#wireguard}

From the `.conf`:

```
/interface wireguard add name=nx-wg private-key="<PrivateKey>"
/interface wireguard peers add interface=nx-wg public-key="<PublicKey>" endpoint-address=<Endpoint host> endpoint-port=<Endpoint port> allowed-address=0.0.0.0/0,::/0 persistent-keepalive=25s
/ip address add address=<Address> interface=nx-wg
```

`allowed-address` adds no route on RouterOS, unlike `wg-quick`: nothing goes
through the tunnel until it is routed there
([Sending traffic through](#routing)). The file's `DNS` line is not used.

## OpenVPN {#openvpn}

1. In the `.ovpn`, replace the block from `<auth-user-pass>` to
   `</auth-user-pass>` with the single line `auth-user-pass`. RouterOS refuses
   the block. Keep the username and password that were in it.
2. Upload the file to the router (Winbox or WebFig → **Files**).
3. Import it with the login, then find the client it made:

   ```
   /interface ovpn-client import-ovpn-configuration file-name=<file>.ovpn ovpn-user=<username> ovpn-password=<password>
   /interface ovpn-client print
   ```

4. The import leaves the client switched off and not checking the server's
   certificate. Turn both on, using the name `print` showed:

   ```
   /interface ovpn-client set <name> name=nx-ovpn verify-server-certificate=yes disabled=no
   ```

The import warns about `remote-cert-eku` and `setenv`, which it does not
know; the client connects without them. Control channel protection
(`tls-auth`, `tls-crypt`) also reaches RouterOS only through this import, and
`tls-crypt` needs RouterOS 7.17 or later.

## SSTP {#sstp}

RouterOS's SSTP client speaks TLS only with an RSA certificate. The
certificates the panel makes, self-signed or from Let's Encrypt, have ECDSA
keys, and with one the client stops at the TLS handshake (`ssl: fatal alert
handshake` in the router's log). For a MikroTik over SSTP, give the node or
the endpoint an RSA certificate of your own (**Custom (paste PEM)** in
[[use/certificates]]) and import its issuer as in
[The server's certificate](#certificate).

The server and the login are in the `.ps1`: the server is `$Server` (with
`:port` when it is not 443), the username and password are the two values on
the `rasdial` line.

```
/interface sstp-client add name=nx-sstp connect-to=<server> port=<port> user=<username> password=<password> verify-server-certificate=yes pfs=yes add-default-route=no disabled=no
```

`pfs=yes` is needed: without it the client offers only a key exchange the
node does not accept.

## IKEv2 {#ikev2}

The server is the `.sswan`'s `addr` (or `$Server` in the `.ps1`), the
username its `eap_id` and the password its `shared_secret` (or the two values
on the `.ps1`'s `rasdial` line). Import the certificate first
([The server's certificate](#certificate)).

```
/ip ipsec profile add name=nx hash-algorithm=sha256 enc-algorithm=aes-256 dh-group=ecp256,modp2048
/ip ipsec proposal add name=nx enc-algorithms=aes-256-gcm auth-algorithms="" pfs-group=none
/ip ipsec mode-config add name=nx responder=no connection-mark=nx-ike
/ip ipsec policy group add name=nx
/ip ipsec policy add group=nx template=yes src-address=0.0.0.0/0 dst-address=0.0.0.0/0 proposal=nx
/ip ipsec peer add name=nx address=<server>/32 exchange-mode=ike2 profile=nx
/ip ipsec identity add peer=nx auth-method=eap eap-methods=eap-mschapv2 username=<username> password=<password> generate-policy=port-strict mode-config=nx policy-template-group=nx
```

`/ip ipsec active-peers print` shows the node as `established`. IKEv2 on
RouterOS makes no interface: traffic goes through it when its connection is
marked `nx-ike`, and the router then puts the address the node gave it on that
traffic by itself. Mark what should go out this way, for example a local
network, leaving out traffic to the router's own networks:

```
/ip firewall mangle add chain=prerouting src-address=<local network> dst-address=!<local network> action=mark-connection new-connection-mark=nx-ike
```

The router's own traffic is marked in `chain=output` instead. The policy
template must stay `0.0.0.0/0`: the node offers the whole address space, and
RouterOS refuses a template narrower than that (`TS_UNACCEPTABLE` in its log).

## Sending traffic through {#routing}

WireGuard, OpenVPN and SSTP make an interface (`nx-wg`, `nx-ovpn`,
`nx-sstp`), and traffic goes through it once a route points there. One
destination:

```
/ip route add dst-address=<address>/32 gateway=nx-wg
```

A whole local network, through a routing table of its own:

```
/routing table add name=via-nx fib
/ip route add dst-address=0.0.0.0/0 gateway=nx-wg routing-table=via-nx
/routing rule add src-address=<local network> action=lookup-only-in-table table=via-nx
/ip firewall nat add chain=srcnat out-interface=nx-wg action=masquerade
```

The masquerade is needed: the node knows the account by its one tunnel
address, and a WireGuard node drops anything sent from another. Keep the
router's own default route as it is, so it still reaches the node.

## Related {#related}

- [[use/endpoints]]: the server endpoints and the files each user gets.
- [[protocols/wireguard]], [[protocols/openvpn]], [[protocols/ikev2-sstp]]: the protocols on the node.
- [[use/certificates]]: the node's certificates, and a custom one.
