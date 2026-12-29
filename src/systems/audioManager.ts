/**
 * All sound is synthesized here, so there is nothing to download or license. Builders take a
 * BaseAudioContext so they can also be rendered offline.
 */
export type SoundEffect = 'lamp' | 'page' | 'fold' | 'stamp' | 'move'

const AMBIENCE_LEVEL = 0.5
const EFFECTS_LEVEL = 0.5
const FADE_SECONDS = 0.8

const smoothstep = (x: number, a: number, b: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1)
  return t * t * (3 - 2 * t)
}

/** Noise that loops without a click: its tail is blended into its head. */
function noiseBuffer(ctx: BaseAudioContext, seconds: number, brown: boolean): AudioBuffer {
  const length = Math.floor(seconds * ctx.sampleRate)
  const blend = Math.floor(0.5 * ctx.sampleRate)
  const raw = new Float32Array(length + blend)
  let last = 0
  for (let i = 0; i < raw.length; i++) {
    const white = Math.random() * 2 - 1
    last = brown ? (last + 0.02 * white) / 1.02 : white
    raw[i] = brown ? last * 3.5 : white * 0.5
  }
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const out = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) {
    const mix = Math.min(i / blend, 1)
    out[i] = i < blend ? raw[i] * Math.sqrt(mix) + raw[length + i] * Math.sqrt(1 - mix) : raw[i]
  }
  return buffer
}

/** One cricket: three quick pulses, a rest, over and over. */
function cricketBuffer(ctx: BaseAudioContext, pitch: number, period: number): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.floor(period * ctx.sampleRate), ctx.sampleRate)
  const out = buffer.getChannelData(0)
  for (let i = 0; i < out.length; i++) {
    const t = i / ctx.sampleRate
    const pulse = Math.floor(t / 0.045)
    const within = (t % 0.045) / 0.03
    if (pulse < 3 && within < 1) out[i] = Math.sin(2 * Math.PI * pitch * t) * Math.sin(Math.PI * within) ** 2
  }
  return buffer
}

function loop(ctx: BaseAudioContext, buffer: AudioBuffer, ...chain: AudioNode[]) {
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true
  chain.reduce((from: AudioNode, to) => from.connect(to), source)
  source.start()
}

function filter(ctx: BaseAudioContext, type: BiquadFilterType, frequency: number, q = 0.7) {
  const node = ctx.createBiquadFilter()
  node.type = type
  node.frequency.value = frequency
  node.Q.value = q
  return node
}

function gain(ctx: BaseAudioContext, value: number) {
  const node = ctx.createGain()
  node.gain.value = value
  return node
}

function pan(ctx: BaseAudioContext, value: number) {
  const node = ctx.createStereoPanner()
  node.pan.value = value
  return node
}

/** Wind and the river all day, crickets after dark. */
export function buildAmbience(ctx: BaseAudioContext, out: AudioNode) {
  const wind = gain(ctx, 0.5)
  loop(ctx, noiseBuffer(ctx, 9, true), filter(ctx, 'lowpass', 520), wind, out)
  // Two slow, unrelated swells, so gusts never settle into a beat
  for (const [rate, depth] of [[0.07, 0.2], [0.113, 0.13]]) {
    const swell = ctx.createOscillator()
    swell.frequency.value = rate
    swell.connect(gain(ctx, depth)).connect(wind.gain)
    swell.start()
  }
  loop(ctx, noiseBuffer(ctx, 7, false), filter(ctx, 'bandpass', 950, 0.6), pan(ctx, 0.45), gain(ctx, 0.02), out)

  const crickets = gain(ctx, 0)
  crickets.connect(out)
  for (const [pitch, period, side, level] of [[4150, 0.62, -0.6, 0.05], [4420, 0.83, 0.5, 0.035], [3980, 1.17, 0.1, 0.025]]) {
    loop(ctx, cricketBuffer(ctx, pitch, period), pan(ctx, side), gain(ctx, level), crickets)
  }

  return {
    setTime(t: number) {
      const night = smoothstep(t, 0.52, 0.64) * (1 - smoothstep(t, 0.9, 0.98))
      crickets.gain.setTargetAtTime(night, ctx.currentTime, 0.6)
    },
  }
}

/** How often birds sing: most at dawn, not at all at night. */
export function birdActivity(t: number): number {
  if (t > 0.94) return smoothstep(t, 0.94, 1)
  return (1 - smoothstep(t, 0.46, 0.56)) * (1 - 0.5 * smoothstep(t, 0.12, 0.3))
}

/** A short phrase from one bird somewhere outside. */
export function chirp(ctx: BaseAudioContext, out: AudioNode, at: number) {
  const base = 2300 + Math.random() * 1500
  const notes = 2 + Math.floor(Math.random() * 4)
  const spacing = 0.11 + Math.random() * 0.1
  const slide = Math.random() < 0.5 ? 1.28 : 0.78
  const side = pan(ctx, Math.random() * 1.6 - 0.8)
  side.connect(gain(ctx, 0.02 + Math.random() * 0.035)).connect(out)
  for (let i = 0; i < notes; i++) {
    const start = at + i * spacing
    const pitch = base * (1 + (Math.random() - 0.5) * 0.12)
    const voice = ctx.createOscillator()
    const envelope = gain(ctx, 0)
    voice.frequency.setValueAtTime(pitch, start)
    voice.frequency.exponentialRampToValueAtTime(pitch * slide, start + 0.08)
    envelope.gain.setValueAtTime(0, start)
    envelope.gain.linearRampToValueAtTime(1, start + 0.015)
    envelope.gain.exponentialRampToValueAtTime(0.001, start + 0.1)
    voice.connect(envelope).connect(side)
    voice.start(start)
    voice.stop(start + 0.11)
  }
}

interface Rustle {
  at: number
  seconds: number
  from: number
  to: number
  level: number
}

/** A burst of filtered noise that sweeps between two pitches: paper, clicks and swishes. */
function rustle(ctx: BaseAudioContext, out: AudioNode, { at, seconds, from, to, level }: Rustle) {
  const source = ctx.createBufferSource()
  const buffer = ctx.createBuffer(1, Math.ceil(seconds * ctx.sampleRate), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  source.buffer = buffer
  const band = filter(ctx, 'bandpass', from, 0.9)
  band.frequency.setValueAtTime(from, at)
  band.frequency.exponentialRampToValueAtTime(to, at + seconds)
  const envelope = gain(ctx, 0)
  envelope.gain.setValueAtTime(0, at)
  envelope.gain.linearRampToValueAtTime(level, at + seconds * 0.25)
  envelope.gain.linearRampToValueAtTime(0, at + seconds)
  source.connect(band).connect(envelope).connect(out)
  source.start(at)
}

export function buildEffect(ctx: BaseAudioContext, out: AudioNode, effect: SoundEffect, at: number) {
  switch (effect) {
    case 'lamp':
      rustle(ctx, out, { at, seconds: 0.016, from: 2600, to: 1800, level: 0.9 })
      rustle(ctx, out, { at: at + 0.05, seconds: 0.012, from: 1700, to: 1200, level: 0.5 })
      break
    case 'page':
      rustle(ctx, out, { at, seconds: 0.34, from: 1500, to: 4200, level: 0.75 })
      rustle(ctx, out, { at: at + 0.28, seconds: 0.1, from: 900, to: 500, level: 0.8 })
      break
    case 'fold':
      for (const delay of [0, 0.32, 0.7]) {
        rustle(ctx, out, { at: at + delay, seconds: 0.2, from: 3200, to: 1900, level: 0.65 })
      }
      break
    case 'move':
      rustle(ctx, out, { at, seconds: 0.55, from: 380, to: 700, level: 0.5 })
      break
    case 'stamp': {
      const thump = ctx.createOscillator()
      const envelope = gain(ctx, 0)
      thump.frequency.setValueAtTime(130, at)
      thump.frequency.exponentialRampToValueAtTime(55, at + 0.12)
      envelope.gain.setValueAtTime(0, at)
      envelope.gain.linearRampToValueAtTime(0.9, at + 0.006)
      envelope.gain.exponentialRampToValueAtTime(0.001, at + 0.2)
      thump.connect(envelope).connect(out)
      thump.start(at)
      thump.stop(at + 0.21)
      rustle(ctx, out, { at, seconds: 0.03, from: 1400, to: 700, level: 0.5 })
    }
  }
}

interface Player {
  ctx: AudioContext
  master: GainNode
  outside: AudioNode
  effects: AudioNode
  ambience: ReturnType<typeof buildAmbience>
}

let player: Player | null = null
let audible = false
let nextChirp = 0

function createPlayer(): Player {
  const ctx = new AudioContext()
  const master = gain(ctx, 0)
  master.connect(ctx.destination)
  const outside = filter(ctx, 'lowpass', 5200)
  outside.connect(gain(ctx, AMBIENCE_LEVEL)).connect(master)
  const effects = gain(ctx, EFFECTS_LEVEL)
  effects.connect(master)
  return { ctx, master, outside, effects, ambience: buildAmbience(ctx, outside) }
}

/** Fades everything in or out. Browsers only allow the first start from a click or key press. */
export function setAudible(on: boolean) {
  audible = on
  if (!on && !player) return
  player ??= createPlayer()
  const { ctx, master } = player
  if (on) void ctx.resume()
  master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, FADE_SECONDS / 3)
  // Stop using the processor once it is silent
  if (!on) window.setTimeout(() => !audible && void ctx.suspend(), FADE_SECONDS * 2000)
}

/** Call a few times a second with the time of day. */
export function updateAmbience(t: number) {
  if (!audible || !player || player.ctx.state !== 'running') return
  const { ctx, outside, ambience } = player
  ambience.setTime(t)
  if (ctx.currentTime < nextChirp) return
  const activity = birdActivity(t)
  if (activity > 0.05 && nextChirp > 0) chirp(ctx, outside, ctx.currentTime + 0.05)
  nextChirp = ctx.currentTime + (1.5 + Math.random() * 5) / Math.max(activity, 0.2)
}

export function playEffect(effect: SoundEffect, delay = 0) {
  if (!audible || !player || player.ctx.state !== 'running') return
  buildEffect(player.ctx, player.effects, effect, player.ctx.currentTime + 0.01 + delay)
}
