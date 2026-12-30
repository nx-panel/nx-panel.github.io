<script setup lang="ts">
// Animated split upload scenes: the upload through a relay and the download
// straight from the exit node (path), and replacing either server without an
// outage (change). Like the tunnel scenes, each is a short loop of steps drawn
// from one clock, with their player and styles; the words are in
// splitScenes.ts. A reader who asked for less motion gets the same steps as
// still pictures. The loop runs only while the figure is on screen.
//
// Every scene has a wide layout (820 units, left to right) and, below 600 px,
// a tall one (400 units, top to bottom), so the labels stay readable on a phone.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import type { Words } from '../diagrams'
import { UI } from '../tunnelScenes'
import { SPLIT_SCENES, SPLIT_UI as S } from '../splitScenes'
import T from './NxSvgText.vue'

const props = defineProps<{ scene: 'path' | 'change' }>()
const { lang } = useData()
const key = computed(() => (lang.value.slice(0, 2) as keyof Words) || 'en')
const t = (x?: Words) => (x ? x[key.value] ?? x.en : '')
const sc = computed(() => SPLIT_SCENES[props.scene])
const steps = computed(() => sc.value.steps)
const mode = ref(sc.value.modes?.[0] ?? '')
const variant = (x: Words | Record<string, Words>) => ('en' in x ? (x as Words) : (x as Record<string, Words>)[mode.value])
const modeLabel = (m: string) => t((S as Record<string, Words>)[m])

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
// Where a repeating packet is, as a fraction of its path. A still picture
// spreads the packets along the path instead.
function cyc(period: number, offset = 0) {
  if (!motion.value) return (0.25 + offset / period) % 1
  return ((((lt.value + offset) % period) + period) % period) / period
}
// n packets on one path, evenly spaced in time.
function stream(pts: Pt[], n: number, period: number, shift = 0): Pt[] {
  return Array.from({ length: n }, (_, i) => along(pts, cyc(period, shift + (i * period) / n)))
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
interface Flow {
  pts: Pt[]
  kind: 'traffic' | 'control' // upload, download
  on: boolean // packets move along it
  cut?: boolean
}

const RELAY = '198.51.100.10'
const EXIT = '203.0.113.20'

// ---- scene: path ----
const PATH_WIDE = {
  W: 820,
  H: 352,
  app: { x: 4, y: 190, w: 128, h: 72 },
  relay: { x: 290, y: 8, w: 220, h: 140 },
  relayChip: { x: 302, y: 66, w: 196, h: 70 },
  exit: { x: 550, y: 164, w: 180, h: 146 },
  exitChip: { x: 562, y: 224, w: 156, h: 74 },
  net: { x: 746, y: 196, w: 72, h: 78 },
  up1: [[68, 190], [68, 100], [290, 100]] as Pt[],
  up2: [[510, 100], [640, 100], [640, 164]] as Pt[],
  down: [[550, 240], [132, 240]] as Pt[],
  out: [[730, 235], [746, 235]] as Pt[],
  upCap: { x: 80, y: 72, w: 200, h: 26 },
  downCap: { x: 180, y: 246, w: 320, h: 26 },
  state: { x: 550, y: 318, w: 180, h: 30 },
}
const PATH_TALL: typeof PATH_WIDE = {
  W: 400,
  H: 620,
  app: { x: 110, y: 4, w: 180, h: 54 },
  relay: { x: 4, y: 130, w: 250, h: 140 },
  relayChip: { x: 16, y: 188, w: 226, h: 70 },
  exit: { x: 50, y: 350, w: 330, h: 140 },
  exitChip: { x: 70, y: 408, w: 290, h: 70 },
  net: { x: 130, y: 556, w: 140, h: 54 },
  up1: [[140, 58], [140, 130]],
  up2: [[140, 270], [140, 350]],
  down: [[272, 350], [272, 58]],
  out: [[100, 490], [100, 583], [130, 583]],
  upCap: { x: 20, y: 80, w: 112, h: 26 },
  downCap: { x: 280, y: 180, w: 118, h: 26 },
  state: { x: 150, y: 502, w: 230, h: 32 },
}
const P = computed(() => (tall.value ? PATH_TALL : PATH_WIDE))
const wrong = computed(() => mode.value === 'wrong')

// ---- scene: change ----
// Slot a is the old server and b the new one; which column they stand in is
// the scene's switch.
const CHANGE = {
  wide: {
    W: 820,
    H: 276,
    app: { x: 4, y: 100, w: 128, h: 76 },
    exit: {
      fixed: { x: 260, y: 8, w: 190, h: 76 },
      a: { x: 590, y: 8, w: 226, h: 76 },
      b: { x: 590, y: 190, w: 226, h: 76 },
      upA: [[68, 100], [68, 40], [260, 40], [450, 40], [590, 40]] as Pt[],
      upB: [[68, 100], [68, 40], [260, 40], [450, 62], [520, 62], [520, 214], [590, 214]] as Pt[],
      downA: [[680, 84], [680, 126], [132, 126]] as Pt[],
      downB: [[590, 240], [180, 240], [180, 156], [132, 156]] as Pt[],
    },
    relay: {
      fixed: { x: 600, y: 98, w: 216, h: 80 },
      a: { x: 260, y: 8, w: 220, h: 76 },
      b: { x: 260, y: 190, w: 220, h: 76 },
      upA: [[68, 100], [68, 46], [260, 46], [480, 46], [708, 46], [708, 98]] as Pt[],
      upB: [[68, 176], [68, 228], [260, 228], [480, 228], [708, 228], [708, 178]] as Pt[],
      downA: [[600, 138], [132, 138]] as Pt[],
      downB: [[600, 138], [132, 138]] as Pt[],
    },
  },
  tall: {
    W: 400,
    H: 410,
    app: { x: 110, y: 4, w: 180, h: 54 },
    exit: {
      fixed: { x: 4, y: 126, w: 160, h: 84 },
      a: { x: 4, y: 316, w: 192, h: 86 },
      b: { x: 204, y: 316, w: 192, h: 86 },
      upA: [[130, 58], [130, 126], [60, 210], [60, 316]] as Pt[],
      upB: [[130, 58], [130, 126], [130, 210], [130, 256], [250, 256], [250, 316]] as Pt[],
      downA: [[176, 316], [176, 286], [200, 286], [200, 58]] as Pt[],
      downB: [[340, 316], [340, 94], [260, 94], [260, 58]] as Pt[],
    },
    relay: {
      fixed: { x: 60, y: 316, w: 280, h: 86 },
      a: { x: 4, y: 126, w: 180, h: 86 },
      b: { x: 216, y: 126, w: 180, h: 86 },
      upA: [[140, 58], [140, 126], [100, 212], [100, 316]] as Pt[],
      upB: [[260, 58], [260, 126], [300, 212], [300, 316]] as Pt[],
      downA: [[200, 316], [200, 58]] as Pt[],
      downB: [[200, 316], [200, 58]] as Pt[],
    },
  },
}
const C = computed(() => CHANGE[tall.value ? 'tall' : 'wide'])
const G = computed(() => C.value[mode.value === 'relay' ? 'relay' : 'exit'])

const boxes = computed<Box[]>(() => {
  const app = { id: 'app', kind: 'client', icon: 'mobile', label: t(S.app), cls: 'compact' }
  if (props.scene === 'path') {
    return [
      { ...app, ...P.value.app },
      { id: 'relay', ...P.value.relay, kind: 'node', icon: 'server', label: t(S.relayBox), sub: RELAY, tall: true },
      { id: 'exit', ...P.value.exit, kind: 'node', icon: 'server', label: t(S.exitBox), sub: EXIT, tall: true },
      { id: 'net', ...P.value.net, kind: 'internet', icon: 'globe', label: t(S.net), cls: tall.value ? 'compact' : 'narrow' },
    ]
  }
  const swapsRelay = mode.value === 'relay'
  const moving = t(swapsRelay ? S.relayBox : S.exitBox)
  const [oldIP, newIP] = swapsRelay ? [RELAY, '198.51.100.30'] : [EXIT, '203.0.113.40']
  const gone = step.value === 3
  const out: Box[] = [
    { ...app, ...C.value.app },
    { id: 'fixed', ...G.value.fixed, kind: 'node', icon: 'server', label: t(swapsRelay ? S.exitBox : S.relayBox), sub: swapsRelay ? EXIT : RELAY, cls: 'compact' },
    {
      id: 'a',
      ...G.value.a,
      kind: 'node',
      icon: 'server',
      label: step.value ? `${moving} · ${t(S.old)}` : moving,
      sub: gone ? t(S.removed) : oldIP,
      cls: gone ? 'compact lost' : 'compact',
    },
  ]
  if (step.value > 0) {
    out.push({ id: 'b', ...G.value.b, kind: 'node', icon: 'server', label: `${moving} · ${t(S.fresh)}`, sub: newIP, cls: 'compact' })
  }
  return out
})

const flows = computed<Flow[]>(() => {
  if (props.scene === 'path') {
    const l = P.value
    return [
      { pts: l.up1, kind: 'traffic', on: step.value !== 1 },
      // In the wrong arrangement the session ends on the relay.
      ...(wrong.value ? [] : [{ pts: l.up2, kind: 'traffic' as const, on: step.value !== 1 }]),
      { pts: l.down, kind: 'control', on: step.value > 0 && !wrong.value, cut: wrong.value && step.value === 2 },
      { pts: l.out, kind: 'traffic', on: step.value === 2 && !wrong.value },
    ]
  }
  const g = G.value
  const a = step.value < 3
  const b = step.value > 1
  return [
    // The way to a relay that stays is still in use: only the last leg is cut.
    { pts: a || mode.value === 'relay' ? g.upA : g.upA.slice(-2), kind: 'traffic', on: a, cut: !a },
    // Two relays share one download line: only one flow draws it.
    { pts: g.downA, kind: 'control', on: a || mode.value === 'relay', cut: !a && mode.value !== 'relay' },
    ...(step.value > 0 ? [{ pts: g.upB, kind: 'traffic' as const, on: b }] : []),
    ...(step.value > 0 && mode.value !== 'relay' ? [{ pts: g.downB, kind: 'control' as const, on: b }] : []),
  ]
})
const length = (pts: Pt[]) => pts.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0)
// Packets go at one speed whatever the line; the download has more of them.
const packets = computed(() =>
  flows.value.flatMap((f, i) => {
    if (!f.on) return []
    const len = length(f.pts)
    const gap = f.kind === 'control' ? 62 : 120
    const n = Math.max(1, Math.round(len / gap))
    return stream(f.pts, n, len / 150).map(([x, y], j) => ({ id: `${i}-${j}`, x, y, kind: f.kind }))
  }),
)
// The refused download request, while the reader watches the wrong way.
const ask = computed<Pt | null>(() =>
  props.scene === 'path' && wrong.value && step.value === 1 ? along([...P.value.down].reverse(), cyc(2.2)) : null,
)
const relayChip = computed(() =>
  mode.value === 'forward'
    ? { text: t(S.portForward), port: ':8443 → :443' }
    : mode.value === 'tunnel'
      ? { text: t(S.directInbound), port: ':8443' }
      : { text: t(S.vlessInbound), port: ':443' },
)
const view = computed(() => {
  const l = props.scene === 'path' ? P.value : C.value
  return `0 0 ${l.W} ${l.H}`
})
</script>

<template>
  <figure ref="figure" class="nx-diagram nx-tunnel" :class="{ still: !motion, tall }">
    <div class="bar">
      <div v-if="sc.modes" class="modes" role="group" :aria-label="t(UI.view)">
        <button
          v-for="m in sc.modes"
          :key="m"
          type="button"
          :class="{ on: mode === m }"
          :aria-pressed="mode === m"
          @click="mode = m"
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

        <path v-if="scene === 'path' && mode === 'tunnel'" :d="path(P.up2)" class="tube" />
        <g v-for="(f, i) in flows" :key="'f' + i" :class="f.kind">
          <path :d="path(f.pts)" class="line" :class="{ faint: !f.on && !f.cut, cut: f.cut }" />
        </g>
        <!-- under the boxes, so a line that passes a server goes through it -->
        <g v-for="q in packets" :key="q.id" :class="q.kind">
          <circle r="5.5" class="packet" :cx="q.x" :cy="q.y" />
        </g>

        <g v-for="b in boxes" :key="b.id" :class="['box', b.kind, b.cls, { tall: b.tall }]">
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

        <g v-if="scene === 'path'">
          <g class="chip" :class="{ hot: step === 0, tunnel: mode === 'tunnel', cut: wrong && step === 2 }">
            <rect :x="P.relayChip.x" :y="P.relayChip.y" :width="P.relayChip.w" :height="P.relayChip.h" rx="8" />
            <T v-bind="P.relayChip">{{ relayChip.text }}<b class="mono">{{ relayChip.port }}</b></T>
          </g>
          <g class="chip" :class="{ hot: step > 0 && !wrong, cut: wrong && step === 2 }">
            <rect :x="P.exitChip.x" :y="P.exitChip.y" :width="P.exitChip.w" :height="P.exitChip.h" rx="8" />
            <T v-bind="P.exitChip">{{ t(S.xhttpInbound) }}<b class="mono">:443</b></T>
          </g>
          <T v-bind="P.upCap"><span class="cap">{{ t(S.upload) }}</span></T>
          <T v-if="step > 0" v-bind="P.downCap"><span class="cap">{{ t(S.download) }}</span></T>
          <g v-if="ask" class="control"><circle r="5.5" class="packet" :cx="ask[0]" :cy="ask[1]" /></g>
          <T v-if="step === 2 && wrong" v-bind="P.state"><span class="cap bad">✕ {{ t(S.unknown) }}</span></T>
          <g v-else-if="step === 2" class="exit">
            <rect :x="P.state.x" :y="P.state.y" :width="P.state.w" :height="P.state.h" rx="10" />
            <T v-bind="P.state">{{ t(S.joined) }} ✓</T>
          </g>
        </g>
      </svg>
    </div>

    <div class="note" aria-live="polite">
      <strong>{{ step + 1 }} · {{ t(variant(steps[step].title)) }}</strong>
      <p>{{ t(variant(steps[step].text)) }}</p>
    </div>
  </figure>
</template>
