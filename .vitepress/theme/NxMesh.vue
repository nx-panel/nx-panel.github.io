<script setup lang="ts">
// Animated NX Mesh scenes: how the nodes join one tailnet (join), what STUN
// does for a node behind 1:1 NAT (stun), and an outbound on one node to an
// inbound on another (through). Each scene is a short loop of steps drawn
// from one clock, like the tunnel scenes, and uses their player and styles;
// the words are in meshScenes.ts. A reader who asked for less motion gets
// the same steps as still pictures, moved by the step buttons. The loop runs
// only while the figure is on screen.
//
// Every scene has a wide layout (820 units, left to right) and, below
// 600 px, a tall one (400 units, top to bottom), so the labels stay readable
// on a phone. A scene is described as plain shapes (boxes, lines, chips,
// pills, packets) that one template draws.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import type { Words } from '../diagrams'
import { UI } from '../tunnelScenes'
import { MESH_SCENES, MESH_UI } from '../meshScenes'
import T from './NxSvgText.vue'

const props = defineProps<{ scene: 'join' | 'stun' | 'through' }>()
const { lang } = useData()
const key = computed(() => (lang.value.slice(0, 2) as keyof Words) || 'en')
const t = (x?: Words) => (x ? x[key.value] ?? x.en : '')
const sc = computed(() => MESH_SCENES[props.scene])
const steps = computed(() => sc.value.steps)
const mode = ref(sc.value.modes?.[0] ?? '')
const variant = (x: Words | Record<string, Words>) => ('en' in x ? (x as Words) : (x as Record<string, Words>)[mode.value])
const modeLabel = (m: string) => t((MESH_UI as Record<string, Words>)[m])

// ---- the clock ----
const time = ref(0)
const playing = ref(false)
const motion = ref(true)
const tall = ref(false) // the phone layout
const figure = ref<HTMLElement>()
let raf = 0
let last = 0
let onScreen = false
let observer: IntersectionObserver | undefined
let sizer: ResizeObserver | undefined

const total = computed(() => steps.value.reduce((n, s) => n + s.dur, 0))
const startOf = (i: number) => steps.value.slice(0, i).reduce((n, s) => n + s.dur, 0)
const step = computed(() => {
  let acc = 0
  for (let i = 0; i < steps.value.length; i++) {
    acc += steps.value[i].dur
    if (time.value < acc) return i
  }
  return steps.value.length - 1
})
const lt = computed(() => time.value - startOf(step.value)) // seconds into the step
const p = computed(() => clamp(lt.value / steps.value[step.value].dur))

function frame(ts: number) {
  const dt = last ? Math.min(0.1, (ts - last) / 1000) : 0
  last = ts
  time.value = (time.value + dt) % total.value
  raf = requestAnimationFrame(frame)
}
function run() {
  cancelAnimationFrame(raf)
  last = 0
  if (playing.value && onScreen && motion.value) raf = requestAnimationFrame(frame)
}
function toggle() {
  playing.value = !playing.value
  run()
}
function goto(i: number) {
  // A still picture shows a step as it ends; a playing one starts it.
  time.value = motion.value && playing.value ? startOf(i) : startOf(i) + steps.value[i].dur * 0.999
}
function restart() {
  time.value = 0
  playing.value = motion.value
  run()
}
function pick(m: string) {
  mode.value = m
  if (motion.value && playing.value) time.value = 0
}

onMounted(() => {
  if (figure.value) {
    sizer = new ResizeObserver(([e]) => (tall.value = e.contentRect.width < 600))
    sizer.observe(figure.value)
  }
  motion.value = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!motion.value) {
    goto(0)
    return
  }
  observer = new IntersectionObserver(
    ([e]) => {
      onScreen = e.isIntersecting
      if (onScreen && !playing.value && time.value === 0) playing.value = true
      run()
    },
    { threshold: 0.2 },
  )
  if (figure.value) observer.observe(figure.value)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  observer?.disconnect()
  sizer?.disconnect()
})

// ---- geometry ----
type Pt = [number, number]
interface R {
  x: number
  y: number
  w: number
  h: number
}
function clamp(x: number, a = 0, b = 1) {
  return Math.max(a, Math.min(b, x))
}
// Progress through a sub-span [a, b] of the step.
const seg = (a: number, b: number) => clamp((p.value - a) / (b - a))
const lerp = (a: number, b: number, f: number) => a + (b - a) * f
const mix = (a: Pt, b: Pt, f: number): Pt => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]
function along(pts: Pt[], f: number): Pt {
  const lens = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]))
  let d = clamp(f) * lens.reduce((a, b) => a + b, 0)
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) return mix(pts[i], pts[i + 1], lens[i] ? Math.min(1, d / lens[i]) : 0)
    d -= lens[i]
  }
  return pts[pts.length - 1]
}
const path = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ')
const rev = (pts: Pt[]) => [...pts].reverse()
// Where a repeating packet is, as a fraction of its path. A still picture
// spreads the packets along the path instead.
function cyc(period: number, offset = 0) {
  if (!motion.value) return (0.25 + offset / period) % 1
  return ((((lt.value + offset) % period) + period) % period) / period
}

interface Box extends R {
  id: string
  kind: string
  icon: string
  label: string
  sub?: string
  tall?: boolean
  cls?: string
}
interface Line {
  pts: Pt[]
  cls: string // traffic, control or fetch: the colour
  dashed?: boolean
  faint?: boolean
  wide?: boolean
  cut?: boolean
  over?: boolean // drawn over the boxes: a line that runs inside one
}
interface Dot {
  x: number
  y: number
  cls: string
  r?: number
  opacity?: number
}
interface Chip {
  r: R
  text: string
  mono?: string
  hot?: boolean
}
interface Pill {
  r: R
  text: string
  mono?: string
  cls?: string // good, bad
  bg?: boolean
  align?: 'start' | 'center' | 'end'
  ltr?: boolean // no words of any language, so the same order everywhere
}
interface Picture {
  W: number
  H: number
  boxes: Box[]
  lines: Line[]
  chips: Chip[]
  walls: R[]
  pills: Pill[]
  dots: Dot[]
  marks: Pt[]
  exit?: { r: R; text: string; mono: string }
}

// One packet that crosses a path over [a, b] of the step; a still picture
// shows it part way.
function fly(pts: Pt[], a: number, b: number, cls: string): Dot[] {
  const f = motion.value ? seg(a, b) : 0.6
  if (f <= 0 || f >= 1) return []
  const [x, y] = along(pts, f)
  return [{ x, y, cls }]
}
// n packets on one path, evenly spaced in time.
function stream(pts: Pt[], n: number, period: number, cls: string, shift = 0, r?: number): Dot[] {
  return Array.from({ length: n }, (_, i) => {
    const [x, y] = along(pts, cyc(period, shift + (i * period) / n))
    return { x, y, cls, r }
  })
}

// ---- scene: join ----
const JOIN_WIDE = {
  W: 820,
  H: 360,
  panel: { x: 310, y: 8, w: 200, h: 52 },
  a: { x: 16, y: 150, w: 230, h: 76 },
  b: { x: 574, y: 150, w: 230, h: 76 },
  mesh: { x: 300, y: 290, w: 220, h: 62 },
  meshPanel: [[410, 290], [410, 60]] as Pt[],
  panelA: [[310, 34], [131, 34], [131, 150]] as Pt[],
  panelB: [[510, 34], [689, 34], [689, 150]] as Pt[],
  meshA: [[300, 321], [131, 321], [131, 226]] as Pt[],
  meshB: [[520, 321], [689, 321], [689, 226]] as Pt[],
  link: [[246, 188], [574, 188]] as Pt[],
  urlKey: { x: 420, y: 96, w: 190, h: 28 },
  keyA: { x: 146, y: 290, w: 148, h: 26 },
  keyB: { x: 526, y: 290, w: 148, h: 26 },
  direct: { x: 300, y: 150, w: 220, h: 28 },
}
const JOIN_TALL: typeof JOIN_WIDE = {
  W: 400,
  H: 480,
  panel: { x: 100, y: 6, w: 200, h: 50 },
  a: { x: 60, y: 110, w: 280, h: 70 },
  b: { x: 60, y: 290, w: 280, h: 70 },
  mesh: { x: 100, y: 410, w: 200, h: 62 },
  meshPanel: [[300, 441], [392, 441], [392, 20], [300, 20]],
  panelA: [[200, 56], [200, 110]],
  panelB: [[300, 44], [370, 44], [370, 325], [340, 325]],
  meshA: [[100, 441], [30, 441], [30, 145], [60, 145]],
  meshB: [[200, 410], [200, 360]],
  link: [[200, 180], [200, 290]],
  urlKey: { x: 160, y: 196, w: 200, h: 28 },
  keyA: { x: 40, y: 196, w: 150, h: 26 },
  keyB: { x: 206, y: 374, w: 182, h: 26 },
  direct: { x: 210, y: 220, w: 150, h: 48 },
}
const join = computed<Picture>(() => {
  const L = tall.value ? JOIN_TALL : JOIN_WIDE
  const s = step.value
  const after = (i: number, at = 0.8) => s > i || (s === i && p.value >= at) || (s === i && !motion.value)
  const addr = (n: number) => (after(2, 0.75) ? `100.64.0.${n}` : after(1, 0.7) ? t(MESH_UI.endpoint) : '')
  const node = (id: string, r: R, n: number): Box => ({ id, ...r, kind: 'node', icon: 'server', label: id, sub: addr(n) })
  const pills: Pill[] = []
  const dots: Dot[] = []
  if (s === 0) {
    pills.push({ r: L.urlKey, text: t(MESH_UI.urlKey), bg: true, align: tall.value ? 'center' : 'start' })
    dots.push(...fly(L.meshPanel, 0.05, 0.75, 'control'))
  } else if (s === 1) {
    dots.push(...fly(L.panelA, 0.05, 0.7, 'control'), ...fly(L.panelB, 0.15, 0.8, 'control'))
  } else if (s === 2) {
    pills.push({ r: L.keyA, text: t(MESH_UI.fleetKey), bg: true }, { r: L.keyB, text: t(MESH_UI.fleetKey), bg: true })
    dots.push(...fly(rev(L.meshA), 0, 0.4, 'control'), ...fly(rev(L.meshB), 0.08, 0.45, 'control'))
    dots.push(...fly(L.meshA, 0.5, 0.75, 'control'), ...fly(L.meshB, 0.55, 0.8, 'control'))
  } else if (s === 3) {
    pills.push({ r: L.keyA, text: t(MESH_UI.map), bg: true }, { r: L.keyB, text: t(MESH_UI.map), bg: true })
    dots.push(...fly(L.meshA, 0.1, 0.75, 'control'), ...fly(L.meshB, 0.2, 0.85, 'control'))
  } else {
    pills.push({ r: L.direct, text: t(MESH_UI.direct), cls: 'good', bg: true })
    dots.push(...stream(L.link, 3, 2, 'traffic'), ...stream(rev(L.link), 2, 2, 'traffic back', 0.5, 4))
  }
  return {
    W: L.W,
    H: L.H,
    boxes: [
      { id: 'panel', ...L.panel, kind: 'panel', icon: 'th-large', label: t(UI.panel), sub: after(0, 0.75) ? t(MESH_UI.pool) : '' },
      node('node-a', L.a, 1),
      node('node-b', L.b, 2),
      { id: 'mesh', ...L.mesh, kind: 'mesh', icon: 'sitemap', label: 'NX Mesh', sub: s === 4 ? t(MESH_UI.noTraffic) : t(MESH_UI.control) },
    ],
    lines: [
      { pts: L.meshPanel, cls: 'control', dashed: true, faint: s !== 0 },
      { pts: L.panelA, cls: 'control', faint: s !== 1 },
      { pts: L.panelB, cls: 'control', faint: s !== 1 },
      { pts: L.meshA, cls: 'control', faint: s !== 2 && s !== 3 },
      { pts: L.meshB, cls: 'control', faint: s !== 2 && s !== 3 },
      ...(s === 4 ? [{ pts: L.link, cls: 'traffic', wide: true }] : []),
    ],
    chips: [],
    walls: [],
    pills,
    dots,
    marks: [],
  }
})

// ---- scene: stun ----
const STUN_WIDE = {
  W: 820,
  H: 300,
  mesh: { x: 310, y: 8, w: 200, h: 56 },
  a: { x: 12, y: 150, w: 190, h: 80 },
  b: { x: 618, y: 150, w: 190, h: 80 },
  walls: [
    { x: 230, y: 140, w: 12, h: 100 },
    { x: 578, y: 140, w: 12, h: 100 },
  ],
  nat: [
    { x: 140, y: 254, w: 192, h: 26 },
    { x: 488, y: 254, w: 192, h: 26 },
  ],
  stunA: [[202, 190], [260, 190], [340, 64]] as Pt[],
  stunB: [[618, 190], [560, 190], [480, 64]] as Pt[],
  link: [[202, 190], [618, 190]] as Pt[],
  dead: [[202, 190], [578, 190]] as Pt[],
  mark: [564, 180] as Pt,
  sendA: { x: 12, y: 112, w: 190, h: 28 },
  sendB: { x: 618, y: 112, w: 190, h: 28 },
  result: { x: 320, y: 198, w: 180, h: 28 },
  internet: { x: 330, y: 148, w: 160, h: 24 },
}
const STUN_TALL: typeof STUN_WIDE = {
  W: 400,
  H: 420,
  mesh: { x: 100, y: 6, w: 200, h: 56 },
  a: { x: 4, y: 300, w: 186, h: 80 },
  b: { x: 210, y: 300, w: 186, h: 80 },
  walls: [
    { x: 14, y: 272, w: 166, h: 10 },
    { x: 220, y: 272, w: 166, h: 10 },
  ],
  nat: [
    { x: 64, y: 242, w: 124, h: 26 },
    { x: 212, y: 242, w: 124, h: 26 },
  ],
  stunA: [[50, 300], [50, 170], [130, 62]],
  stunB: [[350, 300], [350, 170], [270, 62]],
  link: [[50, 300], [50, 200], [350, 200], [350, 300]],
  dead: [[50, 300], [50, 200], [350, 200], [350, 272]],
  mark: [372, 262],
  sendA: { x: 4, y: 386, w: 186, h: 28 },
  sendB: { x: 210, y: 386, w: 186, h: 28 },
  result: { x: 120, y: 166, w: 160, h: 28 },
  internet: { x: 120, y: 206, w: 160, h: 24 },
}
const stun = computed<Picture>(() => {
  const L = tall.value ? STUN_TALL : STUN_WIDE
  const s = step.value
  const on = mode.value === 'on'
  const after = (i: number, at: number) => s > i || (s === i && (p.value >= at || !motion.value))
  const learned = on && after(1, 0.9)
  const pills: Pill[] = [
    { r: L.nat[0], text: tall.value ? 'NAT ' : '1:1 NAT · ', mono: '203.0.113.10', bg: true, ltr: true },
    { r: L.nat[1], text: tall.value ? 'NAT ' : '1:1 NAT · ', mono: '198.51.100.20', bg: true, ltr: true },
    { r: L.internet, text: t(MESH_UI.internet), cls: 'muted' },
  ]
  if (after(2, 0.7)) {
    pills.push(
      { r: L.sendA, text: `${t(MESH_UI.sendsTo)} `, mono: on ? '198.51.100.20' : '10.0.1.7', bg: true },
      { r: L.sendB, text: `${t(MESH_UI.sendsTo)} `, mono: on ? '203.0.113.10' : '10.0.0.5', bg: true },
    )
  }
  const dots: Dot[] = []
  const marks: Pt[] = []
  if (s === 1 && on) {
    dots.push(...fly(L.stunA, 0, 0.42, 'fetch'), ...fly(rev(L.stunA), 0.48, 0.9, 'fetch'))
    dots.push(...fly(L.stunB, 0.06, 0.48, 'fetch'), ...fly(rev(L.stunB), 0.52, 0.94, 'fetch'))
  } else if (s === 2) {
    dots.push(...fly(L.stunA, 0, 0.4, 'control'), ...fly(L.stunB, 0.05, 0.45, 'control'))
    dots.push(...fly(rev(L.stunA), 0.5, 0.85, 'control'), ...fly(rev(L.stunB), 0.55, 0.9, 'control'))
  } else if (s === 3 && on) {
    pills.push({ r: L.result, text: `${t(MESH_UI.linked)} ✓`, cls: 'good', bg: true })
    dots.push(...stream(L.link, 3, 2.2, 'traffic'), ...stream(rev(L.link), 2, 2.2, 'traffic back', 0.6, 4))
  } else if (s === 3) {
    pills.push({ r: L.result, text: t(MESH_UI.noWayIn), cls: 'bad', bg: true })
    dots.push(
      ...[0, 1.1].flatMap((o) => {
        const f = motion.value ? (lt.value - o) / 1.4 : 0.7
        if (f < 0 || f > 1) return []
        const [x, y] = along(L.dead, f)
        return [{ x, y, cls: 'traffic', opacity: f > 0.85 ? (1 - f) / 0.15 : 1 }]
      }),
    )
    if (!motion.value || p.value > 0.2) marks.push(L.mark)
  }
  const stunLine = s === 1 && on ? 'fetch' : 'control'
  return {
    W: L.W,
    H: L.H,
    boxes: [
      { id: 'mesh', ...L.mesh, kind: 'mesh', icon: 'sitemap', label: 'NX Mesh', sub: on ? t(MESH_UI.stunPort) : t(MESH_UI.stunOff) },
      { id: 'a', ...L.a, kind: 'node', icon: 'server', label: 'node-a', sub: learned ? '10.0.0.5 · 203.0.113.10' : '10.0.0.5' },
      { id: 'b', ...L.b, kind: 'node', icon: 'server', label: 'node-b', sub: learned ? '10.0.1.7 · 198.51.100.20' : '10.0.1.7' },
    ],
    lines: [
      { pts: L.stunA, cls: stunLine, dashed: stunLine === 'fetch', faint: !((s === 1 && on) || s === 2) },
      { pts: L.stunB, cls: stunLine, dashed: stunLine === 'fetch', faint: !((s === 1 && on) || s === 2) },
      ...(s === 3 ? [on ? { pts: L.link, cls: 'traffic', wide: true } : { pts: L.dead, cls: 'traffic', cut: true }] : []),
    ],
    chips: [],
    walls: L.walls,
    pills,
    dots,
    marks,
  }
})

// ---- scene: through ----
const THROUGH_WIDE = {
  W: 820,
  H: 300,
  app: { x: 4, y: 118, w: 100, h: 64 },
  a: { x: 126, y: 60, w: 262, h: 190 },
  b: { x: 440, y: 60, w: 250, h: 190 },
  net: { x: 714, y: 118, w: 102, h: 64 },
  inA: { x: 140, y: 118, w: 104, h: 68 },
  outA: { x: 256, y: 118, w: 120, h: 68 },
  inB: { x: 456, y: 118, w: 150, h: 68 },
  detour: { x: 250, y: 192, w: 132, h: 26 },
  tailnet: { x: 386, y: 120, w: 56, h: 24 },
  // the connection's way: app → inbound → outbound → over the tailnet → node-b's inbound → out
  legs: [
    [[104, 150], [192, 152]],
    [[192, 152], [316, 152]],
    [[316, 152], [376, 152], [456, 152]],
    [[456, 152], [531, 152]],
    [[531, 152], [690, 152], [714, 150]],
  ] as Pt[][],
  tailLine: [[376, 152], [456, 152]] as Pt[],
  appLine: [[104, 150], [140, 152]] as Pt[],
  netLine: [[606, 152], [690, 152], [714, 150]] as Pt[],
  exit: { x: 700, y: 196, w: 116, h: 60 },
}
const THROUGH_TALL: typeof THROUGH_WIDE = {
  W: 400,
  H: 630,
  app: { x: 140, y: 4, w: 120, h: 46 },
  a: { x: 20, y: 80, w: 360, h: 190 },
  b: { x: 20, y: 320, w: 360, h: 170 },
  net: { x: 140, y: 560, w: 120, h: 50 },
  inA: { x: 40, y: 140, w: 150, h: 70 },
  outA: { x: 210, y: 140, w: 150, h: 70 },
  inB: { x: 110, y: 380, w: 180, h: 70 },
  detour: { x: 196, y: 220, w: 128, h: 26 },
  tailnet: { x: 244, y: 282, w: 80, h: 24 },
  legs: [
    [[200, 50], [200, 66], [170, 66], [170, 175]],
    [[170, 175], [285, 175]],
    [[285, 175], [330, 175], [330, 350], [200, 350], [200, 380]],
    [[200, 380], [200, 415]],
    [[200, 415], [200, 560]],
  ],
  tailLine: [[330, 210], [330, 350], [200, 350], [200, 380]],
  appLine: [[200, 50], [200, 66], [170, 66], [170, 140]],
  netLine: [[200, 450], [200, 560]],
  exit: { x: 270, y: 556, w: 126, h: 60 },
}
const through = computed<Picture>(() => {
  const L = tall.value ? THROUGH_TALL : THROUGH_WIDE
  const s = step.value
  const all = L.legs.reduce<Pt[]>((acc, l) => [...acc, ...(acc.length ? l.slice(1) : l)], [])
  const dots: Dot[] = []
  if (s === 0) dots.push(...stream(L.legs[0], 2, 1.5, 'traffic'))
  else if (s === 1) dots.push(...stream(L.legs[1], 2, 1.5, 'traffic'))
  else if (s === 2) dots.push(...stream(L.legs[2], 3, 1.8, 'traffic'))
  else if (s === 3) dots.push(...stream([...L.legs[2].slice(-2), ...L.legs[3].slice(1)], 2, 1.4, 'traffic'))
  else dots.push(...stream(all, 4, 3.2, 'traffic'), ...stream(rev(all), 2, 3.2, 'traffic back', 1.6, 4))
  return {
    W: L.W,
    H: L.H,
    boxes: [
      { id: 'app', ...L.app, kind: 'client', icon: 'mobile', label: t(UI.apps), cls: 'compact' },
      { id: 'a', ...L.a, kind: 'node', icon: 'server', label: 'node-a', sub: '203.0.113.10', tall: true },
      { id: 'b', ...L.b, kind: 'node', icon: 'server', label: 'node-b', sub: '198.51.100.20', tall: true },
      { id: 'net', ...L.net, kind: 'internet', icon: 'globe', label: t(UI.internet), cls: 'compact' },
    ],
    lines: [
      { pts: L.appLine, cls: 'traffic', faint: s !== 0 && s !== 4, over: true },
      { pts: L.tailLine, cls: 'traffic', wide: true, faint: s !== 2 && s !== 4, over: true },
      { pts: L.netLine, cls: 'traffic', faint: s !== 4, over: true },
    ],
    chips: [
      { r: L.inA, text: t(MESH_UI.inbound), mono: ':443', hot: s === 0 },
      { r: L.outA, text: t(MESH_UI.outbound), mono: '100.64.0.2', hot: s === 1 },
      { r: L.inB, text: t(MESH_UI.inbound), mono: '100.64.0.2:443', hot: s === 3 },
    ],
    walls: [],
    pills: [
      ...(s >= 1 ? [{ r: L.detour, text: t(MESH_UI.detour), ltr: true }] : []),
      { r: L.tailnet, text: t(MESH_UI.tailnet), bg: true },
    ],
    dots,
    marks: [],
    exit: s === 4 ? { r: L.exit, text: t(MESH_UI.sees), mono: '198.51.100.20' } : undefined,
  }
})

const pic = computed(() => (props.scene === 'join' ? join.value : props.scene === 'stun' ? stun.value : through.value))
const view = computed(() => `0 0 ${pic.value.W} ${pic.value.H}`)
</script>

<template>
  <figure ref="figure" class="nx-diagram nx-tunnel nx-mesh" :class="{ still: !motion, tall }">
    <div class="bar">
      <div v-if="sc.modes" class="modes" role="group" :aria-label="t(UI.view)">
        <button
          v-for="m in sc.modes"
          :key="m"
          type="button"
          :class="{ on: mode === m }"
          :aria-pressed="mode === m"
          @click="pick(m)"
        >
          {{ modeLabel(m) }}
        </button>
      </div>
      <div class="steps" role="group" :aria-label="t(UI.step)">
        <button
          v-for="(s, i) in steps"
          :key="i"
          type="button"
          :class="{ on: step === i }"
          :aria-current="step === i ? 'step' : undefined"
          :title="t(variant(s.title))"
          @click="goto(i)"
        >
          {{ i + 1 }}
        </button>
      </div>
      <div v-if="motion" class="play">
        <button type="button" :aria-label="playing ? t(UI.pause) : t(UI.play)" :title="playing ? t(UI.pause) : t(UI.play)" @click="toggle">
          <i :class="['pi', playing ? 'pi-pause' : 'pi-play']" aria-hidden="true"></i>
        </button>
        <button type="button" :aria-label="t(UI.restart)" :title="t(UI.restart)" @click="restart">
          <i class="pi pi-replay" aria-hidden="true"></i>
        </button>
      </div>
    </div>

    <div class="canvas" dir="ltr">
      <svg :viewBox="view" role="img" :aria-label="t(sc.title)" xmlns="http://www.w3.org/2000/svg">
        <title>{{ t(sc.title) }}</title>

        <g v-for="(l, i) in pic.lines.filter((l) => !l.over)" :key="'l' + i" :class="l.cls">
          <path :d="path(l.pts)" class="line" :class="{ dashed: l.dashed, faint: l.faint, wide: l.wide, cut: l.cut }" />
        </g>
        <rect v-for="(r, i) in pic.walls" :key="'w' + i" :x="r.x" :y="r.y" :width="r.w" :height="r.h" rx="3" class="natwall" />

        <g v-for="b in pic.boxes" :key="b.id" :class="['box', b.kind, b.cls, { tall: b.tall }]">
          <rect :x="b.x" :y="b.y" :width="b.w" :height="b.h" rx="12" />
          <foreignObject :x="b.x" :y="b.y" :width="b.w" :height="b.tall ? 56 : b.h">
            <div class="inner">
              <i :class="['pi', `pi-${b.icon}`]" aria-hidden="true"></i>
              <div>
                <div class="label">{{ b.label }}</div>
                <div v-if="b.sub" class="sub">{{ b.sub }}</div>
              </div>
            </div>
          </foreignObject>
        </g>

        <g v-for="(l, i) in pic.lines.filter((l) => l.over)" :key="'o' + i" :class="l.cls">
          <path :d="path(l.pts)" class="line" :class="{ dashed: l.dashed, faint: l.faint, wide: l.wide, cut: l.cut }" />
        </g>

        <g v-for="(c, i) in pic.chips" :key="'c' + i" class="chip tunnel" :class="{ hot: c.hot }">
          <rect :x="c.r.x" :y="c.r.y" :width="c.r.w" :height="c.r.h" rx="8" />
          <T v-bind="c.r">{{ c.text }}<b v-if="c.mono" class="mono">{{ c.mono }}</b></T>
        </g>

        <g v-for="(q, i) in pic.pills" :key="'p' + i" class="pill">
          <rect v-if="q.bg" :x="q.r.x" :y="q.r.y" :width="q.r.w" :height="q.r.h" rx="8" class="tag" />
          <T v-bind="q.r" :align="q.align">
            <span class="cap" :class="q.cls" :dir="q.ltr ? 'ltr' : undefined">{{ q.text }}<b v-if="q.mono" class="mono inline">{{ q.mono }}</b></span>
          </T>
        </g>

        <g v-if="pic.exit" class="exit">
          <rect :x="pic.exit.r.x" :y="pic.exit.r.y" :width="pic.exit.r.w" :height="pic.exit.r.h" rx="10" />
          <T v-bind="pic.exit.r">{{ pic.exit.text }}<b class="mono">{{ pic.exit.mono }}</b></T>
        </g>

        <g v-for="(d, i) in pic.dots" :key="'d' + i" :class="d.cls">
          <circle class="packet" :r="d.r ?? 5.5" :cx="d.x" :cy="d.y" :opacity="d.opacity ?? 1" />
        </g>
        <text v-for="(m, i) in pic.marks" :key="'m' + i" :x="m[0]" :y="m[1]" text-anchor="middle" class="x">✕</text>
      </svg>
    </div>

    <div class="note" aria-live="polite">
      <strong>{{ step + 1 }} · {{ t(variant(steps[step].title)) }}</strong>
      <p>{{ t(variant(steps[step].text)) }}</p>
    </div>
  </figure>
</template>
