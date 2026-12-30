---
title: "Shop：备份"
description: "备份 Shop 自己的数据库，妥善保管密钥，把 Shop 迁移到新服务器，以及在面板还原后核对账户。"
order: 8
group: shop
tags: [addons, backup]
---

# Shop：备份

钱在 [[shop|Shop]] 的数据库中，账户在面板的数据库中，所以需要保管两个数据库。面板备份它自己的数据库（[[use/backup]]）；Shop 在其管理后台的 **备份** 下备份它自己的数据库。本页介绍这两方面：Shop 的归档，以及面板被还原后该做什么。

## 备份是什么 {#what-a-backup-is}

Shop 数据库的归档（在 Shop 运行期间获取的一致副本）加上卡对卡转账凭证，用只有你持有的密钥加密。

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| 每隔几小时备份一次 | `24` | `0` 关闭计划。 |
| 保留归档数 | `7` | 保存在本服务器上；更早的归档会被删除。 |
| 向服务器外发送一份副本 | 开启 | 发送到面板的备份聊天，或通过 Shop 的机器人发送。 |

归档以 `shop-<date>-<time>.nxsb` 的名称写入 `data/backups/`，每个都可以在同一页面上下载。**立即备份** 会马上生成一个。

**服务器外的副本** 会通过面板自己的机器人，发送到你在面板上为备份选择的 Telegram 聊天（[[backup-destinations]]）；Shop 从不会看到该聊天。如果面板上关闭了这一项，副本会通过 Shop 的机器人发给每位已绑定 Telegram 的经理（[[shop-staff#staff-in-telegram]]），以及在 Shop 中没有账户的 Telegram 账户（[[shop-staff#receipts-only]]）。Telegram 接受最大 50 MB 的文件：更大的归档会留在服务器上，页面会说明这一点。面板和 Telegram 都无法读取归档。

使用 **PostgreSQL** 时，数据库由你负责，其备份也由你负责：像该服务器上的其他数据库一样使用 `pg_dump`。这时 Shop 的归档只包含凭证，并会注明这一点。

## 密钥 {#the-key}

**显示密钥** 会显示能打开所有归档的密钥（`nxsb-…`）。归档只能用它打开。密钥不会改变，所以用它生成的归档永远可以用它打开。

::: danger 把密钥保存在这台服务器之外
把密钥复制到安全的地方，远离 Shop 的服务器。服务器丢失时，它上面的密钥副本也会一起丢失，而没有密钥就无法还原任何归档。
:::

## 迁移到新服务器 {#moving-to-a-new-server}

1. 照常在新服务器上安装 Shop（[[shop#install]]），然后停止它：`systemctl stop nx-addon-shop` 或 `docker compose stop shop`。
2. 把一个归档复制到 `/opt/nx-addons/shop/data/backups/` 中，并以 root 身份用密钥还原：

   ```bash
   systemd-run --quiet --pipe --collect --description=nx-shop \
     --property=EnvironmentFile=/opt/nx-addons/shop/.env \
     /opt/nx-addons/shop/bin/nx-shop restore \
     -i /opt/nx-addons/shop/data/backups/shop-20261004-120000.nxsb -key nxsb-…
   ```

   `systemd-run` 会把 `.env` 中的安装选项交给该命令，与服务得到它们的方式相同；直接在 shell 中启动的 `bin/nx-shop` 不会读取它们，也就找不到您的数据库。

   使用 Docker 时，在 `/opt/nx-addons/shop` 中：

   ```bash
   docker compose run --rm shop restore -i /data/backups/shop-….nxsb -key nxsb-…
   ```

3. 重新启动 Shop。

还原在改动任何东西之前，会先检查密钥，并确认其中的数据库属于 Shop。被替换的内容会保留为 `shop.db.before-restore` 和 `receipts.before-restore`。密钥错误或归档损坏时，不会改变任何东西。

面板的注册信息不在归档中。如果新服务器沿用旧地址，请一并复制 `data/nx-credentials.json`。否则，请在面板的 **扩展** 页面上移除 Shop，然后重新注册（[[directory]]）。

把同一条命令中的 `restore` 及其后面的部分换成 `backup`，即可用同一把密钥手动生成归档。使用 Docker 时：`docker compose run --rm shop backup`。

## 在 SQLite 与 PostgreSQL 之间迁移 {#change-database}

对大多数商店来说，SQLite 已经足够：不需要单独的服务器，Shop 的归档也包含整个数据库。如果您已经在运行并备份 PostgreSQL 服务器，或希望数据库放在另一台主机上，才值得使用 PostgreSQL。

`nx-shop move` 会迁移全部内容：客户、钱包、订单、设置和文案。凭证文件留在原处。迁移到 PostgreSQL：

1. 先做一次备份，并为 Shop 创建一个空的 PostgreSQL 数据库。
2. 停止 Shop：

   ```bash
   systemctl stop nx-addon-shop
   ```

   使用 Docker 时，在 `/opt/nx-addons/shop` 中：`docker compose stop shop`。

3. 以 root 身份迁移：

   ```bash
   systemd-run --quiet --pipe --collect --description=nx-shop \
     --property=EnvironmentFile=/opt/nx-addons/shop/.env \
     /opt/nx-addons/shop/bin/nx-shop move -to postgres \
     -dsn 'host=127.0.0.1 port=5432 user=shop password=… dbname=shop sslmode=disable'
   ```

   使用 Docker 时，host 是从容器中看到的服务器地址：

   ```bash
   docker compose run --rm shop move -to postgres -dsn 'host=… user=shop password=… dbname=shop'
   ```

4. 在 `/opt/nx-addons/shop/.env` 中写入新数据库：

   ```ini
   NX_OPT_DATABASE='postgres'
   NX_OPT_DATABASE_DSN='host=127.0.0.1 port=5432 user=shop password=… dbname=shop sslmode=disable'
   ```

5. 重新启动 Shop：

   ```bash
   systemctl start nx-addon-shop
   ```

   使用 Docker 时：`docker compose up -d`。

新数据库在生效前会重新读取一遍。如果各表的行或钱包中的金额与原来不同，则不会迁移任何内容。

要迁回 SQLite，按同样的步骤使用 `-to sqlite`，不带 `-dsn`，并在 `.env` 中写入 `NX_OPT_DATABASE='sqlite'`。原位置若有旧的 `shop.db`，会保留为 `shop.db.before-move`。

::: warning 只有一套账
Shop 不会在已迁出的数据库上启动，以免误从两个数据库销售。如果您放弃迁移，请先停止 Shop，把 `.env` 中的 `NX_OPT_DATABASE` 和 `NX_OPT_DATABASE_DSN` 改回原来的值，再用同样的方式运行 `nx-shop move -cancel`：该命令作用于 `.env` 指定的数据库。在新数据库上售出的内容不在其中。
:::

**中途中断的迁移**（例如断电）绝不会留下两个都能启动 Shop 的数据库。保持 `.env` 不变，启动 Shop：

- 能启动：迁移没有完成，继续使用旧数据库。要重试，请提供一个新的空数据库；如果是迁移到 SQLite，请先把未完成的 `shop.db` 移到别处。
- 提示 Shop 已从此数据库迁出：全部内容都在新数据库中。在 `.env` 中写入新数据库，运行一次 `nx-shop move -cancel`，再启动 Shop。

## 面板还原之后 {#after-a-panel-restore}

面板从备份还原后，它的账户回到备份时的状态，Shop 在此之后售出的内容可能已从面板上消失。面板会通知 Shop，Shop 会把自己售出的每个账户与面板逐一核对。

面板上已不存在的账户，或者日期、流量落后于 Shop 最后一笔订单所设状态的账户，会连同为其付款的订单列在 **备份 → 面板恢复之后** 下。概览页会显示有多少条未处理。

1. 打开每一条。
2. 手动处理：在面板上为账户续费，或为订单退款。
3. 标记为 **已处理**。

**立即检查** 可以随时执行同样的检查。同一列表还会显示网关在拒绝后又完成的退款，供你处理（[[shop-payments#refund]]）。
