import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sampleMeadow } from '@/scene/outdoors/meadowField'
import { DRAW_ORDER } from '@/scene/outdoors/outdoorConfig'
import { riverLeftBank } from '@/scene/outdoors/river'
import {
  atlasCell,
  createAnimalAtlas,
  DEER_STRIDE,
  DOE,
  GAIT_FRAMES,
  HEAD_FRAMES,
  RABBIT,
  STAG,
} from '@/shaders/animalArt'
import { createSpriteMaterial } from '@/shaders/treeCardShader'

/** Animals enter and leave beyond the left edge of the front window */
const EXIT_BEARING = THREE.MathUtils.degToRad(-46)
const PATH_POINTS = 48
const TURN_SECONDS = 1.1

/** Sprite cell size in meters, enlarged to match the vista's forced perspective */
const DEER_SIZE = 2.5
const RABBIT_SIZE = 1.6
const HOP_LENGTH = 0.9
const HOP_HEIGHT = 0.36

const between = (min: number, max: number) => min + Math.random() * (max - min)

/** What an animal does at a stop: hold its head at `head` (0 up, 1 down) for `seconds`. */
interface Pose {
  head: number
  seconds: number
}

interface Stop {
  /** Whole strides (or hops) before the water */
  strides: number
  poses: Pose[]
}

interface Animal {
  kind: 'deer' | 'rabbit'
  /** Where along the river it drinks (slope up the valley) */
  spot: number
  /** Seconds between visits */
  away: [number, number]
  waiting: number
  species: number
  size: number
  /** Ground covered per walk cycle or hop, meters */
  stride: number
  path: THREE.Vector3[]
  /** Cumulative distance at each path point */
  reach: number[]
  stops: Stop[]
  poses: Pose[]
  /** 1 toward the water, -1 back to the woods */
  direction: 1 | -1
  /** Strides left to the water; 0 = at the bank */
  strides: number
  speed: number
  cruise: number
  head: number
  /** 0 = facing the water, 1 = facing away */
  turn: number
  /** Seconds left before the next hop */
  rest: number
}

function layPath(animal: Animal) {
  const { spot } = animal
  const start = THREE.MathUtils.clamp(spot + between(-0.06, 0.24), 0.42, 0.9)
  const wander = between(0.02, 0.06) * (Math.random() < 0.5 ? -1 : 1)
  animal.path = Array.from({ length: PATH_POINTS }, (_, i) => {
    const t = i / (PATH_POINTS - 1)
    // Meanders like an animal picking its way, not along a ruler
    const slope = THREE.MathUtils.lerp(start, spot, t) + (Math.sin(t * Math.PI) + Math.sin(t * Math.PI * 3) * 0.35) * wander
    const bearing = THREE.MathUtils.lerp(EXIT_BEARING, riverLeftBank(spot) - 0.012, t)
    return sampleMeadow(bearing, slope, new THREE.Vector3())
  })
  animal.reach = [0]
  for (let i = 1; i < PATH_POINTS; i++) {
    animal.reach.push(animal.reach[i - 1] + animal.path[i].distanceTo(animal.path[i - 1]))
  }
}

const pathStrides = (animal: Animal) => Math.floor(animal.reach[PATH_POINTS - 1] / animal.stride)

const LOOK = (): Pose => ({ head: 0, seconds: between(1.2, 3.5) })
const GRAZE = (): Pose => ({ head: 1, seconds: between(3, 7) })

/** A few unplanned halts on the way, to listen or crop some grass. */
function planStops(animal: Animal, total: number): Stop[] {
  const count = Math.floor(between(1, 3.99))
  return Array.from({ length: count }, () => ({
    strides: Math.round(total * between(0.1, 0.85)),
    poses: Math.random() < 0.6 ? [LOOK(), GRAZE(), LOOK()] : [LOOK()],
  })).sort((a, b) => (b.strides - a.strides) * animal.direction)
}

function drinkingPoses(): Pose[] {
  const poses: Pose[] = [LOOK()]
  for (let i = Math.floor(between(2, 4.99)); i > 0; i--) {
    poses.push({ head: 1, seconds: between(4, 9) }, { head: Math.random() < 0.5 ? 0 : 0.35, seconds: between(1, 3) })
  }
  poses.push(LOOK())
  return poses
}

function beginVisit(animal: Animal) {
  animal.species = animal.kind === 'rabbit' ? RABBIT : Math.random() < 0.4 ? STAG : DOE
  animal.size = animal.kind === 'rabbit' ? RABBIT_SIZE * between(0.9, 1.05) : DEER_SIZE * (animal.species === STAG ? 1.04 : 0.95)
  animal.stride = animal.kind === 'rabbit' ? HOP_LENGTH : DEER_STRIDE * animal.size
  animal.cruise = animal.kind === 'rabbit' ? between(1.9, 2.3) : between(0.72, 0.88)
  layPath(animal)
  animal.direction = 1
  animal.strides = pathStrides(animal)
  animal.stops = planStops(animal, animal.strides)
  animal.poses = []
  animal.speed = 0
  animal.head = 0
  animal.turn = 0
  animal.rest = 0
}

function createAnimal(kind: Animal['kind'], spot: number, away: [number, number], waiting: number): Animal {
  const animal: Animal = {
    kind, spot, away, waiting,
    species: DOE, size: 1, stride: 1, path: [], reach: [], stops: [], poses: [],
    direction: 1, strides: 0, speed: 0, cruise: 1, head: 0, turn: 0, rest: 0,
  }
  beginVisit(animal)
  return animal
}

const ANIMAL_COUNT = 4

/** Kept sparse on purpose: usually one deer in sight, sometimes a rabbit or two. */
function createAnimals(): Animal[] {
  const first = createAnimal('deer', 0.55, [25, 60], 0)
  // Already at the water when the visitor looks out for the first time
  first.species = STAG
  first.strides = 0
  first.stops = []
  first.poses = drinkingPoses()
  first.head = 1
  return [
    first,
    createAnimal('deer', 0.64, [50, 110], between(28, 50)),
    createAnimal('rabbit', 0.49, [20, 50], 3),
    createAnimal('rabbit', 0.4, [35, 80], between(12, 24)),
  ]
}

/** Strides left before the animal wants to stand still again. */
function stridesToHalt(animal: Animal): number {
  const next = animal.stops[0]
  if (next) return Math.abs(animal.strides - next.strides)
  return animal.direction === 1 ? animal.strides : pathStrides(animal) - animal.strides
}

/** Reached a halt: start its poses, or finish the visit once out of sight. */
function arrive(animal: Animal) {
  const stop = animal.stops.shift()
  animal.speed = 0
  if (stop) {
    animal.strides = stop.strides
    animal.poses = stop.poses
  } else if (animal.direction === 1) {
    animal.strides = 0
    animal.poses = drinkingPoses()
  } else {
    animal.waiting = between(...animal.away)
    beginVisit(animal)
  }
}

function hold(animal: Animal, delta: number) {
  const pose = animal.poses[0]
  const pace = animal.kind === 'rabbit' ? 5 : 2.6
  animal.head += (pose.head - animal.head) * (1 - Math.exp(-delta * pace))
  pose.seconds -= delta
  if (pose.seconds > 0) return
  animal.poses.shift()
  if (animal.poses.length === 0 && animal.strides === 0 && animal.direction === 1) {
    animal.direction = -1
    animal.stops = planStops(animal, pathStrides(animal))
  }
}

function advance(animal: Animal, delta: number) {
  if (animal.waiting > 0) {
    animal.waiting -= delta
    return
  }
  if (animal.poses.length > 0) {
    hold(animal, delta)
    return
  }
  // Head up and body turned before the first step
  animal.head = Math.max(animal.head - delta * 1.8, 0)
  const facing = animal.direction === 1 ? 0 : 1
  animal.turn = THREE.MathUtils.clamp(animal.turn + Math.sign(facing - animal.turn) * (delta / TURN_SECONDS), 0, 1)
  if (animal.head > 0.05 || animal.turn !== facing) return

  const left = stridesToHalt(animal)
  if (left < 0.004) {
    arrive(animal)
    return
  }
  if (animal.kind === 'rabbit') {
    if (animal.rest > 0) {
      animal.rest -= delta
      return
    }
    // One bound at a time, with a beat between bounds and longer hesitations now and then
    const before = animal.strides
    const toLanding = animal.direction === 1 ? before - Math.ceil(before - 1) : Math.floor(before + 1) - before
    const step = Math.min(delta * animal.cruise, toLanding)
    animal.strides -= step * animal.direction
    if (toLanding - step < 1e-6) {
      animal.strides = Math.round(animal.strides)
      animal.rest = Math.random() < 0.22 ? between(0.6, 1.8) : between(0.04, 0.16)
    }
    return
  }
  // Deer ease into and out of a walk instead of switching it on
  const target = Math.min(animal.cruise, Math.sqrt(2 * 0.5 * left) + 0.03)
  animal.speed += THREE.MathUtils.clamp(target - animal.speed, -delta * 1.5, delta * 0.7)
  animal.strides -= Math.min(animal.speed * delta, left) * animal.direction
}

function positionOnPath(animal: Animal, out: THREE.Vector3) {
  const distance = Math.max(animal.reach[PATH_POINTS - 1] - animal.strides * animal.stride, 0)
  let k = 0
  while (k < PATH_POINTS - 2 && animal.reach[k + 1] < distance) k++
  const span = animal.reach[k + 1] - animal.reach[k]
  out.lerpVectors(animal.path[k], animal.path[k + 1], THREE.MathUtils.clamp((distance - animal.reach[k]) / span, 0, 1))
}

const DUMMY = new THREE.Object3D()

/** Deer and rabbits that wander across the meadow, drink from the river and leave again. */
export function Riverbank() {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const animalsRef = useRef<Animal[] | null>(null)
  const atlas = useMemo(() => createAnimalAtlas(), [])
  const material = useMemo(() => createSpriteMaterial(atlas), [atlas])
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1).translate(0, 0.45, 0)
    geo.setAttribute('aSprite', new THREE.InstancedBufferAttribute(new Float32Array(ANIMAL_COUNT * 2), 2))
    return geo
  }, [])

  useEffect(
    () => () => {
      atlas.dispose()
      material.dispose()
      geometry.dispose()
    },
    [atlas, material, geometry],
  )

  useFrame((_, delta) => {
    const mesh = meshRef.current
    if (!mesh) return
    const animals = (animalsRef.current ??= createAnimals())
    const sprites = mesh.geometry.getAttribute('aSprite')

    animals.forEach((animal, i) => {
      advance(animal, Math.min(delta, 0.1))
      const { strides, direction } = animal
      // Progress through the current stride or hop, 0 whenever the animal stands
      const progress = direction === 1 ? Math.ceil(strides) - strides : strides - Math.floor(strides)
      const moving = progress > 1e-4 && animal.poses.length === 0

      positionOnPath(animal, DUMMY.position)
      // Step in front of the grass it is standing in, so only its feet are lost in it
      DUMMY.position.multiplyScalar(0.988)
      const facing = Math.atan2(-DUMMY.position.x, -DUMMY.position.z)
      if (animal.kind === 'rabbit' && moving) DUMMY.position.y += 4 * progress * (1 - progress) * HOP_HEIGHT
      // Swings around on the spot like a real turn; the sheet only has a right-facing side
      DUMMY.rotation.set(0, facing + THREE.MathUtils.smoothstep(animal.turn, 0, 1) * Math.PI, 0)
      DUMMY.scale.setScalar(animal.waiting > 0 ? 0 : animal.size)
      DUMMY.updateMatrix()
      mesh.setMatrixAt(i, DUMMY.matrix)

      const frame = moving
        ? Math.floor(progress * GAIT_FRAMES) % GAIT_FRAMES
        : GAIT_FRAMES + Math.round(animal.head * (HEAD_FRAMES - 1))
      sprites.setXY(i, ...atlasCell(animal.species, frame))
    })
    mesh.instanceMatrix.needsUpdate = true
    sprites.needsUpdate = true
  })

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, ANIMAL_COUNT]}
      frustumCulled={false}
      renderOrder={DRAW_ORDER.ridges}
      raycast={() => undefined}
    />
  )
}
