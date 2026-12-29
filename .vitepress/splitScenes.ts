// The words of the split upload scenes (<NxSplit scene="…" />), in every
// language: how the two halves travel (path), and how an address is replaced
// without cutting users off (change). NxSplit.vue draws the pictures. A text
// that differs by the scene's switch is keyed by the switch's value.

import type { Words } from './diagrams'
import type { Scene } from './tunnelScenes'

const w = (en: string, fa: string, ru: string, zh: string): Words => ({ en, fa, ru, zh })

export const SPLIT_UI = {
  forward: w('Port forward', 'فوروارد پورت', 'Проброс', '端口转发'),
  tunnel: w('Node with a tunnel', 'نود با تونل', 'Туннель', '带隧道的节点'),
  wrong: w('What does not work', 'آنچه کار نمی‌کند', 'Ошибка', '行不通的做法'),
  exit: w('The exit changes', 'نود خروجی عوض می‌شود', 'Выходной узел', '更换出口'),
  relay: w('The relay changes', 'رله عوض می‌شود', 'Ретранслятор', '更换中继'),
  app: w('User’s app', 'اپ کاربر', 'Приложение', '用户的应用'),
  relayBox: w('Relay', 'رله', 'Ретранслятор', '中继'),
  exitBox: w('Exit node', 'نود خروجی', 'Выходной узел', '出口节点'),
  net: w('Internet', 'اینترنت', 'Интернет', '互联网'),
  upload: w('upload', 'آپلود', 'отдача', '上传'),
  download: w('download', 'دانلود', 'загрузка', '下载'),
  portForward: w('port forward', 'فوروارد پورت', 'проброс порта', '端口转发'),
  directInbound: w('direct inbound', 'اینباند direct', 'инбаунд direct', 'direct 入站'),
  vlessInbound: w('its own VLESS inbound', 'اینباند VLESS خودش', 'свой инбаунд VLESS', '自己的 VLESS 入站'),
  xhttpInbound: w('XHTTP inbound', 'اینباند XHTTP', 'инбаунд XHTTP', 'XHTTP 入站'),
  joined: w('one session', 'یک نشست', 'одна сессия', '同一会话'),
  unknown: w('unknown session', 'نشست ناشناخته', 'неизвестная сессия', '未知会话'),
  old: w('old', 'قدیمی', 'старый', '旧'),
  fresh: w('new', 'تازه', 'новый', '新'),
  removed: w('removed', 'حذف شد', 'удалён', '已移除'),
}

export const SPLIT_SCENES: Record<string, Scene> = {
  path: {
    title: w('Upload through a relay, download straight', 'آپلود از رله، دانلود مستقیم', 'Отдача через ретранслятор, загрузка напрямую', '上传经中继,下载直连'),
    modes: ['forward', 'tunnel', 'wrong'],
    steps: [
      {
        dur: 4.5,
        title: w('The upload goes to the relay', 'آپلود به رله می‌رود', 'Отдача идёт на ретранслятор', '上传发往中继'),
        text: {
          forward: w(
            'The app sends its upload to the relay’s address. The relay passes the packets on to the exit node without opening them.',
            'اپ آپلودش را به آدرس رله می‌فرستد. رله بسته‌ها را باز نمی‌کند و همان‌طور به نود خروجی می‌رساند.',
            'Приложение отправляет данные на адрес ретранслятора. Он передаёт пакеты выходному узлу, не вскрывая их.',
            '应用把上传发到中继的地址。中继不拆开数据包,原样转给出口节点。',
          ),
          tunnel: w(
            'The app sends its upload to the relay’s direct inbound. The relay carries the bytes through the tunnel, still sealed, and the exit node delivers them to its own XHTTP inbound.',
            'اپ آپلودش را به اینباند direct رله می‌فرستد. رله بایت‌ها را همان‌طور بسته از تونل رد می‌کند و نود خروجی آن‌ها را به اینباند XHTTP خودش می‌رساند.',
            'Приложение отправляет данные на инбаунд direct ретранслятора. Байты идут через туннель нераспечатанными, и выходной узел передаёт их своему инбаунду XHTTP.',
            '应用把上传发到中继的 direct 入站。中继让仍然加密的字节穿过隧道,出口节点再交给自己的 XHTTP 入站。',
          ),
          wrong: w(
            'Here the app connects to a VLESS inbound on the relay itself. The connection is opened there, so the session exists only on the relay.',
            'اینجا اپ به یک اینباند VLESS روی خود رله وصل می‌شود. اتصال همان‌جا باز می‌شود، پس نشست فقط روی رله وجود دارد.',
            'Здесь приложение подключается к инбаунду VLESS на самом ретрансляторе. Соединение вскрывается там, и сессия существует только на нём.',
            '这里应用连接的是中继自己的 VLESS 入站。连接在那里被解开,所以会话只存在于中继上。',
          ),
        },
      },
      {
        dur: 4.5,
        title: w('The download is asked for directly', 'دانلود مستقیم خواسته می‌شود', 'Загрузка запрашивается напрямую', '下载直接请求'),
        text: {
          forward: w(
            'For the download the app connects to the exit node’s own address, with the same session id.',
            'اپ برای دانلود به آدرس خود نود خروجی وصل می‌شود، با همان شناسه‌ی نشست.',
            'Для загрузки приложение подключается к адресу самого выходного узла с тем же идентификатором сессии.',
            '下载时,应用用同一个会话 ID 连接出口节点自己的地址。',
          ),
          tunnel: w(
            'For the download the app connects to the exit node’s own address, with the same session id. The tunnel is not involved.',
            'اپ برای دانلود به آدرس خود نود خروجی وصل می‌شود، با همان شناسه‌ی نشست. تونل در آن نقشی ندارد.',
            'Для загрузки приложение подключается к адресу самого выходного узла с тем же идентификатором сессии. Туннель не участвует.',
            '下载时,应用用同一个会话 ID 连接出口节点自己的地址,不经过隧道。',
          ),
          wrong: w(
            'The download request reaches the exit node with a session id it has no upload for.',
            'درخواست دانلود با شناسه‌ی نشستی به نود خروجی می‌رسد که آپلودی برایش ندارد.',
            'Запрос загрузки приходит на выходной узел с идентификатором сессии, для которой у него нет отдачи.',
            '下载请求到达出口节点,但它没有这个会话 ID 对应的上传。',
          ),
        },
      },
      {
        dur: 6,
        title: {
          forward: w('The exit node joins the halves', 'نود خروجی دو نیمه را به هم وصل می‌کند', 'Выходной узел соединяет половины', '出口节点合并两半'),
          tunnel: w('The exit node joins the halves', 'نود خروجی دو نیمه را به هم وصل می‌کند', 'Выходной узел соединяет половины', '出口节点合并两半'),
          wrong: w('The halves never meet', 'دو نیمه هرگز به هم نمی‌رسند', 'Половины не встречаются', '两半永远不会相遇'),
        },
        text: {
          forward: w(
            'Both halves are on one inbound, so they make one connection. The relay carries only the upload, and the user’s traffic is counted once, on the exit node.',
            'هر دو نیمه روی یک اینباند هستند، پس یک اتصال می‌سازند. رله فقط آپلود را حمل می‌کند و ترافیک کاربر یک بار، روی نود خروجی، شمرده می‌شود.',
            'Обе половины на одном инбаунде и образуют одно соединение. Ретранслятор несёт только отдачу, а трафик пользователя считается один раз — на выходном узле.',
            '两半都在同一个入站上,组成一个连接。中继只承载上传,用户流量只在出口节点计一次。',
          ),
          tunnel: w(
            'Both halves are on one inbound, so they make one connection. The tunnel carries only the upload, and the user’s traffic is counted once, on the exit node.',
            'هر دو نیمه روی یک اینباند هستند، پس یک اتصال می‌سازند. تونل فقط آپلود را حمل می‌کند و ترافیک کاربر یک بار، روی نود خروجی، شمرده می‌شود.',
            'Обе половины на одном инбаунде и образуют одно соединение. Туннель несёт только отдачу, а трафик пользователя считается один раз — на выходном узле.',
            '两半都在同一个入站上,组成一个连接。隧道只承载上传,用户流量只在出口节点计一次。',
          ),
          wrong: w(
            'The upload waits on the relay and the download waits on the exit node until the app gives up. Use a port forward or a direct inbound instead.',
            'آپلود روی رله و دانلود روی نود خروجی منتظر می‌ماند تا اپ منصرف شود. به‌جایش از فوروارد پورت یا اینباند direct استفاده کنید.',
            'Отдача ждёт на ретрансляторе, загрузка — на выходном узле, пока приложение не сдастся. Используйте проброс порта или инбаунд direct.',
            '上传在中继上等,下载在出口节点上等,直到应用放弃。请改用端口转发或 direct 入站。',
          ),
        },
      },
    ],
  },
  change: {
    title: w('Replacing a server without an outage', 'تعویض سرور بدون قطعی', 'Замена сервера без простоя', '不中断地更换服务器'),
    modes: ['exit', 'relay'],
    steps: [
      {
        dur: 3.5,
        title: w('Every link names two addresses', 'هر لینک دو آدرس دارد', 'В каждой ссылке два адреса', '每个链接含两个地址'),
        text: w(
          'The user’s link holds the relay’s address for the upload and the exit node’s for the download. If either stops answering, the connection stops.',
          'لینک کاربر آدرس رله را برای آپلود و آدرس نود خروجی را برای دانلود دارد. اگر هر کدام جواب ندهد، اتصال قطع می‌شود.',
          'В ссылке пользователя адрес ретранслятора для отдачи и адрес выходного узла для загрузки. Если один перестаёт отвечать, соединение прерывается.',
          '用户的链接里,上传用中继地址,下载用出口节点地址。任何一个不再响应,连接就会中断。',
        ),
      },
      {
        dur: 4,
        title: w('Bring the new server up beside the old', 'سرور تازه را کنار قبلی بالا بیاورید', 'Поднимите новый сервер рядом со старым', '在旧服务器旁启动新服务器'),
        text: {
          exit: w(
            'Add the new exit node on the same template, and give the relay a second port that leads to it. Old links keep working.',
            'نود خروجی تازه را روی همان قالب اضافه کنید و روی رله پورت دومی بگذارید که به آن برسد. لینک‌های قبلی همچنان کار می‌کنند.',
            'Добавьте новый выходной узел в тот же шаблон и откройте на ретрансляторе второй порт, ведущий к нему. Старые ссылки работают.',
            '用同一个模板添加新的出口节点,并在中继上另开一个通向它的端口。旧链接继续可用。',
          ),
          relay: w(
            'Set the new relay up with a forward to the same exit node. Old links keep working.',
            'رله‌ی تازه را با فوروارد به همان نود خروجی راه بیندازید. لینک‌های قبلی همچنان کار می‌کنند.',
            'Настройте новый ретранслятор с пробросом на тот же выходной узел. Старые ссылки работают.',
            '在新中继上设置到同一出口节点的转发。旧链接继续可用。',
          ),
        },
      },
      {
        dur: 5,
        title: w('Give users the new link', 'لینک تازه را به کاربران بدهید', 'Раздайте новую ссылку', '向用户发放新链接'),
        text: w(
          'Users move over one by one. Both servers carry traffic until the last one has changed.',
          'کاربران یکی‌یکی منتقل می‌شوند. تا وقتی آخرین نفر عوض کند، هر دو سرور ترافیک را حمل می‌کنند.',
          'Пользователи переходят по одному. Оба сервера несут трафик, пока не перейдёт последний.',
          '用户逐个切换。在最后一个用户切换之前,两台服务器都承载流量。',
        ),
      },
      {
        dur: 4,
        title: w('Remove the old server', 'سرور قدیمی را حذف کنید', 'Уберите старый сервер', '移除旧服务器'),
        text: w(
          'When the old server carries no more traffic, take it down. Nobody was cut off.',
          'وقتی سرور قدیمی دیگر ترافیکی نداشت، آن را بردارید. هیچ‌کس قطع نشده است.',
          'Когда на старом сервере не осталось трафика, отключите его. Никто не потерял связь.',
          '旧服务器不再有流量后,将其下线。没有人断线。',
        ),
      },
    ],
  },
}
