// The words of the animated NX Mesh scenes (<NxMesh scene="…" />), in every
// language. The pictures are drawn by NxMesh.vue; this file says what each
// step of each scene means. A step's text can differ by the scene's switch
// (STUN on/off), keyed by the switch's value. The player's own words (play,
// pause, step…) are the tunnel scenes'.

import type { Words } from './diagrams'
import type { Scene } from './tunnelScenes'

const w = (en: string, fa: string, ru: string, zh: string): Words => ({ en, fa, ru, zh })

export const MESH_UI = {
  on: w('STUN on', 'STUN روشن', 'STUN включён', 'STUN 开启'),
  off: w('STUN off', 'STUN خاموش', 'STUN выключен', 'STUN 关闭'),
  // Labels inside the pictures.
  control: w('control server', 'سرور کنترل', 'сервер управления', '控制服务器'),
  noTraffic: w('no traffic passes here', 'ترافیکی از اینجا نمی‌گذرد', 'трафик здесь не идёт', '流量不经过这里'),
  pool: w('pool: nx-mesh', 'مخزن: nx-mesh', 'пул: nx-mesh', '池:nx-mesh'),
  endpoint: w('endpoint nx-mesh', 'اندپوینت nx-mesh', 'эндпоинт nx-mesh', '端点 nx-mesh'),
  urlKey: w('control URL + fleet key', 'control URL + کلید ناوگان', 'control URL + ключ флота', 'control URL + 节点群密钥'),
  fleetKey: w('fleet key', 'کلید ناوگان', 'ключ флота', '节点群密钥'),
  map: w('where the others are', 'بقیه کجا هستند', 'где остальные', '其他节点在哪里'),
  direct: w('WireGuard over UDP, direct', 'WireGuard روی UDP، مستقیم', 'WireGuard по UDP, напрямую', 'UDP 上的 WireGuard,直连'),
  stunPort: w('STUN · UDP 3478', 'STUN · UDP 3478', 'STUN · UDP 3478', 'STUN · UDP 3478'),
  stunOff: w('STUN off', 'STUN خاموش', 'STUN выключен', 'STUN 关闭'),
  sendsTo: w('sends to', 'می‌فرستد به', 'шлёт на', '发往'),
  linked: w('linked directly', 'پیوند مستقیم', 'связь напрямую', '已直连'),
  noWayIn: w('no way in', 'راهی به داخل نیست', 'внутрь не попасть', '无法进入'),
  internet: w('the internet', 'اینترنت', 'интернет', '互联网'),
  inbound: w('inbound', 'اینباند', 'inbound', 'inbound'),
  outbound: w('outbound to', 'outbound به', 'outbound на', 'outbound 指向'),
  detour: w('Detour: nx-mesh', 'Detour: nx-mesh', 'Detour: nx-mesh', 'Detour:nx-mesh'),
  tailnet: w('tailnet', 'tailnet', 'tailnet', 'tailnet'),
  sees: w('sites see node-b', 'سایت‌ها node-b را می‌بینند', 'сайты видят node-b', '网站看到的是 node-b'),
}

export const MESH_SCENES: Record<string, Scene> = {
  // From registration to a direct link (addons/mesh, "What it does in the panel").
  join: {
    title: w('How the nodes join one tailnet', 'نودها چطور به یک tailnet می‌پیوندند', 'Как узлы входят в одну tailnet', '节点如何加入同一个 tailnet'),
    steps: [
      {
        dur: 3.5,
        title: w('NX Mesh joins the panel', 'NX Mesh به پنل وصل می‌شود', 'NX Mesh подключается к панели', 'NX Mesh 接入面板'),
        text: w(
          'Once registered, NX Mesh makes one tailscale endpoint in the panel’s pool, nx-mesh, with its control URL and the fleet key.',
          'پس از ثبت، NX Mesh یک اندپوینت تیل‌اسکیل به نام nx-mesh، با control URL و کلید ناوگان، در مخزن پنل می‌سازد.',
          'После регистрации NX Mesh создаёт в пуле панели один эндпоинт tailscale, nx-mesh, со своим control URL и ключом флота.',
          '注册后,NX Mesh 在面板的池中创建一个 tailscale 端点 nx-mesh,带有它的 control URL 和节点群密钥。',
        ),
      },
      {
        dur: 3.5,
        title: w('The panel sends the endpoint', 'پنل اندپوینت را می‌فرستد', 'Панель отправляет эндпоинт', '面板下发端点'),
        text: w(
          'You add the endpoint to a template, and the panel sends it to every node on that template, as it sends any endpoint.',
          'شما اندپوینت را به یک template اضافه می‌کنید و پنل آن را، مثل هر اندپوینت دیگری، به همهٔ نودهای آن template می‌فرستد.',
          'Вы добавляете эндпоинт в шаблон, и панель отправляет его каждому узлу этого шаблона, как любой другой эндпоинт.',
          '您把端点加入模板,面板会像下发任何端点一样,把它发给该模板的每个节点。',
        ),
      },
      {
        dur: 4,
        title: w('Each node logs in', 'هر نود وارد می‌شود', 'Каждый узел входит', '每个节点登录'),
        text: w(
          'Each node logs in to NX Mesh with the fleet key, under its own name, and gets a tailnet address of its own: 100.64.0.1, 100.64.0.2 and so on.',
          'هر نود با کلید ناوگان و با نام خودش به NX Mesh وارد می‌شود و یک آدرس tailnet از آنِ خودش می‌گیرد: 100.64.0.1، 100.64.0.2 و همین‌طور الی آخر.',
          'Каждый узел входит в NX Mesh с ключом флота под своим именем и получает собственный адрес tailnet: 100.64.0.1, 100.64.0.2 и так далее.',
          '每个节点用节点群密钥、以自己的名称登录 NX Mesh,并获得属于自己的 tailnet 地址:100.64.0.1、100.64.0.2,依此类推。',
        ),
      },
      {
        dur: 3.5,
        title: w('NX Mesh says where the others are', 'NX Mesh می‌گوید بقیه کجا هستند', 'NX Mesh сообщает, где остальные', 'NX Mesh 告诉节点其他节点在哪里'),
        text: w(
          'NX Mesh sends every node the others’ keys and the addresses they reported. That is all it does: it is a control server, and no traffic passes through it.',
          'NX Mesh کلید و آدرس‌های گزارش‌شدهٔ بقیهٔ نودها را برای هر نود می‌فرستد. کارش همین است: سرور کنترل است و هیچ ترافیکی از آن نمی‌گذرد.',
          'NX Mesh отправляет каждому узлу ключи остальных и адреса, которые они сообщили. Больше он ничего не делает: это сервер управления, трафик через него не идёт.',
          'NX Mesh 把其他节点的密钥和它们报告的地址发给每个节点。它只做这些:它是控制服务器,没有任何流量经过它。',
        ),
      },
      {
        dur: 5,
        title: w('The nodes link directly', 'نودها مستقیم به هم وصل می‌شوند', 'Узлы связываются напрямую', '节点直接相连'),
        text: w(
          'The nodes link to each other with WireGuard over UDP, directly. There is no relay: if UDP does not get through between two nodes, they do not link.',
          'نودها با WireGuard روی UDP مستقیم به هم وصل می‌شوند. relay ای در کار نیست: اگر UDP میان دو نود رد نشود، به هم وصل نمی‌شوند.',
          'Узлы связываются друг с другом напрямую, по WireGuard через UDP. Ретранслятора нет: если UDP между двумя узлами не проходит, связи не будет.',
          '节点之间通过 UDP 上的 WireGuard 直接相连。没有中继:如果两个节点之间 UDP 不通,它们就连不上。',
        ),
      },
    ],
  },

  // Why STUN matters behind 1:1 NAT (addons/mesh, "No relay, and STUN").
  stun: {
    title: w('STUN, for nodes behind 1:1 NAT', 'STUN، برای نودهای پشت NAT یک‌به‌یک', 'STUN для узлов за NAT 1:1', 'STUN:用于 1:1 NAT 之后的节点'),
    modes: ['on', 'off'],
    steps: [
      {
        dur: 4,
        title: w('Behind 1:1 NAT', 'پشت NAT یک‌به‌یک', 'За NAT 1:1', '位于 1:1 NAT 之后'),
        text: w(
          'Many cloud servers (AWS, Google Cloud, Azure, Oracle Cloud) have only a private address on their network interface; the public one is on the provider’s NAT. On its own, node-a knows only 10.0.0.5.',
          'بسیاری از سرورهای ابری (AWS، Google Cloud، Azure، Oracle Cloud) روی کارت شبکه‌شان فقط یک آدرس خصوصی دارند و آدرس عمومی روی NAT ِ ارائه‌دهنده است. node-a به‌تنهایی فقط 10.0.0.5 را می‌شناسد.',
          'У многих облачных серверов (AWS, Google Cloud, Azure, Oracle Cloud) на сетевом интерфейсе только частный адрес, а публичный — на NAT провайдера. Сам по себе node-a знает только 10.0.0.5.',
          '许多云服务器(AWS、Google Cloud、Azure、Oracle Cloud)的网卡上只有私有地址,公网地址在服务商的 NAT 上。node-a 自己只知道 10.0.0.5。',
        ),
      },
      {
        dur: 4,
        title: { on: w('Asking STUN', 'پرسیدن از STUN', 'Вопрос к STUN', '询问 STUN'), off: w('No STUN', 'بدون STUN', 'Без STUN', '没有 STUN') },
        text: {
          on: w(
            'Each node asks NX Mesh’s STUN, on UDP 3478, and hears back the address its packet came from: node-a learns 203.0.113.10. STUN only answers; it carries no traffic.',
            'هر نود از STUN ِ NX Mesh روی UDP 3478 می‌پرسد و آدرسی را که بسته‌اش از آن رسیده پس می‌گیرد: node-a یاد می‌گیرد 203.0.113.10. STUN فقط جواب می‌دهد و ترافیکی نمی‌برد.',
            'Каждый узел спрашивает STUN NX Mesh по UDP 3478 и получает в ответ адрес, с которого пришёл его пакет: node-a узнаёт 203.0.113.10. STUN только отвечает и не несёт трафика.',
            '每个节点通过 UDP 3478 询问 NX Mesh 的 STUN,得到它的数据包来自的地址:node-a 得知 203.0.113.10。STUN 只作答,不转发流量。',
          ),
          off: w(
            'With STUN off, nobody tells a node its public address. node-a still knows only 10.0.0.5.',
            'با STUN خاموش، کسی آدرس عمومی نود را به آن نمی‌گوید. node-a هنوز فقط 10.0.0.5 را می‌شناسد.',
            'Когда STUN выключен, никто не сообщает узлу его публичный адрес. node-a по-прежнему знает только 10.0.0.5.',
            'STUN 关闭时,没有人告诉节点它的公网地址。node-a 仍然只知道 10.0.0.5。',
          ),
        },
      },
      {
        dur: 4,
        title: w('Reporting to NX Mesh', 'گزارش به NX Mesh', 'Отчёт для NX Mesh', '向 NX Mesh 报告'),
        text: {
          on: w(
            'Each node reports the addresses it knows, the public one included, and NX Mesh passes them to the other: node-a will send to 198.51.100.20.',
            'هر نود آدرس‌هایی را که می‌شناسد، از جمله آدرس عمومی، گزارش می‌دهد و NX Mesh آن‌ها را به نود دیگر می‌رساند: node-a به 198.51.100.20 خواهد فرستاد.',
            'Каждый узел сообщает известные ему адреса, включая публичный, и NX Mesh передаёт их другому: node-a будет слать на 198.51.100.20.',
            '每个节点报告它知道的地址(包括公网地址),NX Mesh 把它们转给另一个节点:node-a 将发往 198.51.100.20。',
          ),
          off: w(
            'Each node reports only its private address, and NX Mesh passes that on: node-a will send to 10.0.1.7, an address that is not on the internet.',
            'هر نود فقط آدرس خصوصی‌اش را گزارش می‌دهد و NX Mesh همان را می‌رساند: node-a به 10.0.1.7 خواهد فرستاد، آدرسی که روی اینترنت نیست.',
            'Каждый узел сообщает только свой частный адрес, и NX Mesh передаёт его: node-a будет слать на 10.0.1.7, адрес, которого нет в интернете.',
            '每个节点只报告私有地址,NX Mesh 照样转发:node-a 将发往 10.0.1.7,一个不在互联网上的地址。',
          ),
        },
      },
      {
        dur: 5,
        title: { on: w('A direct link', 'یک پیوند مستقیم', 'Прямая связь', '直连'), off: w('No link', 'بدون پیوند', 'Связи нет', '无法连接') },
        text: {
          on: w(
            'Each node sends to the other’s public address, both NATs pass the packets on, and the two link directly.',
            'هر نود به آدرس عمومی دیگری می‌فرستد، هر دو NAT بسته‌ها را رد می‌کنند و دو نود مستقیم به هم وصل می‌شوند.',
            'Каждый узел шлёт на публичный адрес другого, оба NAT пропускают пакеты, и узлы связываются напрямую.',
            '每个节点发往对方的公网地址,两个 NAT 都放行数据包,两者直接相连。',
          ),
          off: w(
            'Packets to 10.0.1.7 never reach node-b, so two nodes both behind 1:1 NAT never find each other. A node whose interface holds its public address still links with STUN off.',
            'بسته‌هایی که به 10.0.1.7 فرستاده می‌شوند هرگز به node-b نمی‌رسند، پس دو نودی که هر دو پشت NAT یک‌به‌یک‌اند هرگز همدیگر را پیدا نمی‌کنند. نودی که آدرس عمومی روی کارت شبکه‌اش دارد با STUN خاموش هم وصل می‌شود.',
            'Пакеты на 10.0.1.7 никогда не доходят до node-b, поэтому два узла, оба за NAT 1:1, никогда не найдут друг друга. Узел с публичным адресом на интерфейсе связывается и при выключенном STUN.',
            '发往 10.0.1.7 的数据包永远到不了 node-b,所以两个都在 1:1 NAT 之后的节点永远找不到彼此。网卡上有公网地址的节点在 STUN 关闭时仍能连接。',
          ),
        },
      },
    ],
  },

  // An outbound on one node to an inbound on another (addons/mesh, "One node through another").
  through: {
    title: w('One node through another', 'یک نود از راه نود دیگر', 'Один узел через другой', '经另一个节点出去'),
    steps: [
      {
        dur: 3,
        title: w('A user connects to node-a', 'کاربر به node-a وصل می‌شود', 'Пользователь подключается к node-a', '用户连接 node-a'),
        text: w(
          'The user’s app connects to an ordinary inbound on node-a, with its usual link.',
          'اپ کاربر با همان لینک همیشگی به یک اینباند معمولی روی node-a وصل می‌شود.',
          'Приложение пользователя подключается к обычному inbound на node-a по своей обычной ссылке.',
          '用户的应用用平常的链接连接 node-a 上的普通 inbound。',
        ),
      },
      {
        dur: 3.5,
        title: w('An outbound to node-b', 'یک outbound به node-b', 'Outbound на node-b', '指向 node-b 的 outbound'),
        text: w(
          'node-a’s routing sends the connection to an outbound written for node-b’s tailnet address, 100.64.0.2, and node-b’s inbound. Its Detour is the endpoint’s tag, nx-mesh.',
          'مسیریابی node-a اتصال را به outbound ای می‌دهد که برای آدرس tailnet ِ node-b، یعنی 100.64.0.2، و اینباند node-b نوشته شده است. Detour ِ آن تگ اندپوینت، nx-mesh، است.',
          'Маршрутизация node-a отправляет соединение в outbound, написанный для адреса tailnet node-b, 100.64.0.2, и его inbound. Его Detour — тег эндпоинта, nx-mesh.',
          'node-a 的路由把连接交给一个指向 node-b 的 tailnet 地址 100.64.0.2 及其 inbound 的 outbound。它的 Detour 是端点标签 nx-mesh。',
        ),
      },
      {
        dur: 3.5,
        title: w('Across the tailnet', 'از راه tailnet', 'Через tailnet', '经过 tailnet'),
        text: w(
          'Through the nx-mesh endpoint, the connection crosses the direct WireGuard link between the two nodes.',
          'اتصال از راه اندپوینت nx-mesh، از پیوند مستقیم WireGuard میان دو نود می‌گذرد.',
          'Через эндпоинт nx-mesh соединение идёт по прямой связи WireGuard между двумя узлами.',
          '连接经由 nx-mesh 端点,走两个节点之间的 WireGuard 直连链路。',
        ),
      },
      {
        dur: 3,
        title: w('node-b’s inbound takes it', 'اینباند node-b آن را می‌گیرد', 'Его принимает inbound node-b', 'node-b 的 inbound 接收它'),
        text: w(
          'node-b’s inbound takes the connection as it would any client’s, on its tailnet address.',
          'اینباند node-b اتصال را روی آدرس tailnet اش می‌گیرد، همان‌طور که اتصال هر کلاینتی را می‌گیرد.',
          'Inbound node-b принимает соединение на своём адресе tailnet, как соединение любого клиента.',
          'node-b 的 inbound 在它的 tailnet 地址上接收连接,就像接收任何客户端的连接一样。',
        ),
      },
      {
        dur: 4,
        title: w('It leaves from node-b', 'از node-b بیرون می‌رود', 'Выход — через node-b', '从 node-b 出去'),
        text: w(
          'The connection goes out to the internet from node-b, so sites see node-b’s address, not node-a’s.',
          'اتصال از node-b به اینترنت می‌رود، پس سایت‌ها آدرس node-b را می‌بینند، نه node-a را.',
          'Соединение выходит в интернет с node-b, поэтому сайты видят адрес node-b, а не node-a.',
          '连接从 node-b 进入互联网,所以网站看到的是 node-b 的地址,而不是 node-a 的。',
        ),
      },
    ],
  },
}
