'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import type { MotionValue } from 'framer-motion'
import * as THREE from 'three'

type ProgressRef = MutableRefObject<number>
type DragState = { target: number; current: number; dragging: boolean; lastX: number }
type Vec3 = [number, number, number]

/** Longest step one frame may advance, so a paused tab or a slow frame never makes the scene jump. */
const MAX_STEP = 0.05

const LEAF_COLORS = ['#B5652F', '#8E5A2E', '#C98A3A', '#7A4A26']
/** Brighter than the leaves on the ground, so they show against the dark green page. */
const FALLING_COLORS = ['#F0A63C', '#E07B2A', '#FFC72C', '#C9652A']
const PILE = { x: 2.75, z: 2.0 }
const TREE = { x: -2.8, z: 1.4 }
const WALK_FROM = { x: -0.1, z: 0.6 }
const WALK_TO = { x: 0.85, z: 1.5 }
const GROUND_LEAVES = 90
const FALLING_LEAVES = 36
const GRASS_TUFTS = 70
const FIT_FOV = 41

const COLORS = {
  trim: '#F1EDE4',
  stone: '#D6C9AE',
  concrete: '#C9C3B7',
  glass: '#2C424D',
  shutter: '#194C29',
  door: '#E8772E',
  garageDoor: '#ECE8DF',
  foliage: ['#3E5E2D', '#4B6B35', '#37562A', '#44652F'],
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const range = (p: number, start: number, end: number) => clamp01((p - start) / (end - start))
const ease = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function distanceToSegment(x: number, z: number, a: { x: number; z: number }, b: { x: number; z: number }) {
  const dx = b.x - a.x
  const dz = b.z - a.z
  const t = clamp01(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz))
  return Math.hypot(x - (a.x + dx * t), z - (a.z + dz * t))
}

function isBlocked(x: number, z: number) {
  const inHouse = x > -1.6 && x < 2.3 && z > -1.75 && z < 0.8
  const onDriveway = x > 0.75 && x < 2.2 && z > 0.5 && z < 3.9
  const onWalk = distanceToSegment(x, z, WALK_FROM, WALK_TO) < 0.3
  const atTree = Math.hypot(x - TREE.x, z - TREE.z) < 0.4
  const behindFence = z < -2.55
  const atMailbox = Math.hypot(x - 0.55, z - 3.6) < 0.3
  return inHouse || onDriveway || onWalk || atTree || behindFence || atMailbox
}

function scatter(count: number, seed: number, minR: number, maxR: number) {
  const rand = seeded(seed)
  const points: { x: number; z: number; r1: number; r2: number; r3: number }[] = []
  while (points.length < count) {
    const angle = rand() * Math.PI * 2
    const radius = minR + rand() * (maxR - minR)
    const x = Math.cos(angle) * radius
    const z = Math.sin(angle) * radius
    if (isBlocked(x, z)) continue
    points.push({ x, z, r1: rand(), r2: rand(), r3: rand() })
  }
  return points
}

function canvasTexture(width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function brickTexture() {
  return canvasTexture(256, 256, (g) => {
    const rand = seeded(5)
    const rows = 16
    const brickH = 256 / rows
    const brickW = 32
    g.fillStyle = '#CBBFAE'
    g.fillRect(0, 0, 256, 256)
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 ? brickW / 2 : 0
      for (let x = -brickW; x < 256 + brickW; x += brickW) {
        g.fillStyle = `hsl(${10 + rand() * 10} ${42 + rand() * 18}% ${30 + rand() * 13}%)`
        g.fillRect(x + offset + 1.5, r * brickH + 1.5, brickW - 3, brickH - 3)
      }
    }
  })
}

function shingleTexture() {
  return canvasTexture(256, 256, (g) => {
    const rand = seeded(9)
    const rows = 16
    const rowH = 256 / rows
    for (let r = 0; r < rows; r++) {
      let x = r % 2 ? -12 : 0
      while (x < 256) {
        const w = 14 + rand() * 18
        g.fillStyle = `hsl(32 ${5 + rand() * 6}% ${34 + rand() * 12}%)`
        g.fillRect(x, r * rowH, w, rowH)
        g.fillStyle = 'rgba(0,0,0,0.25)'
        g.fillRect(x, r * rowH, 1, rowH)
        x += w
      }
      g.fillStyle = 'rgba(0,0,0,0.35)'
      g.fillRect(0, r * rowH + rowH - 2, 256, 2)
    }
  })
}

function cedarTexture() {
  return canvasTexture(256, 64, (g) => {
    const rand = seeded(13)
    const boards = 16
    const w = 256 / boards
    for (let i = 0; i < boards; i++) {
      g.fillStyle = `hsl(${24 + rand() * 8} ${32 + rand() * 12}% ${36 + rand() * 12}%)`
      g.fillRect(i * w, 0, w, 64)
      g.fillStyle = 'rgba(40,20,10,0.35)'
      g.fillRect(i * w, 0, 1.5, 64)
    }
  })
}

/** Hip roof with its ridge along X. Width must be >= depth. */
function hipRoofGeometry(width: number, depth: number, height: number) {
  const hw = width / 2
  const hd = depth / 2
  const r = hw - hd
  const A: Vec3 = [-hw, 0, hd]
  const B: Vec3 = [hw, 0, hd]
  const C: Vec3 = [hw, 0, -hd]
  const D: Vec3 = [-hw, 0, -hd]
  const R1: Vec3 = [-r, height, 0]
  const R2: Vec3 = [r, height, 0]
  const faces: Vec3[] = [A, B, R2, A, R2, R1, C, D, R1, C, R1, R2, B, C, R2, D, A, R1]
  const positions = new Float32Array(faces.flat())
  const uvs = new Float32Array(faces.flatMap(([x, y, z]) => [(x + z) * 1.2, y * 2.6]))
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  geometry.computeVertexNormals()
  return geometry
}

function starGeometry(outer: number, inner: number) {
  const shape = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? inner : outer
    const angle = Math.PI / 2 + (i * Math.PI) / 5
    const point: [number, number] = [Math.cos(angle) * radius, Math.sin(angle) * radius]
    if (i === 0) shape.moveTo(...point)
    else shape.lineTo(...point)
  }
  shape.closePath()
  return new THREE.ExtrudeGeometry(shape, { depth: 0.015, bevelEnabled: false })
}

const dummy = new THREE.Object3D()
const tmpColor = new THREE.Color()

function ProgressDriver({ progress, smoothed }: { progress: MotionValue<number>; smoothed: ProgressRef }) {
  useFrame((_, delta) => {
    const target = progress.get()
    smoothed.current += (target - smoothed.current) * Math.min(1, delta * 5)
    if (Math.abs(target - smoothed.current) < 0.0005) smoothed.current = target
  })
  return null
}

function Lot({ progress }: { progress: ProgressRef }) {
  const grass = useRef<THREE.MeshStandardMaterial>(null)
  const dry = useMemo(() => new THREE.Color('#A39A5A'), [])
  const lush = useMemo(() => new THREE.Color('#5A9443'), [])
  const cedar = useMemo(() => {
    const t = cedarTexture()
    t.repeat.set(5, 1)
    return t
  }, [])

  useFrame(() => {
    grass.current?.color.lerpColors(dry, lush, ease(range(progress.current, 0.05, 0.95)))
  })

  const walkLength = Math.hypot(WALK_TO.x - WALK_FROM.x, WALK_TO.z - WALK_FROM.z)
  const walkAngle = Math.atan2(WALK_TO.x - WALK_FROM.x, WALK_TO.z - WALK_FROM.z)

  return (
    <group>
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <cylinderGeometry args={[4.3, 4.3, 0.3, 48]} />
        <meshStandardMaterial ref={grass} color="#A39A5A" roughness={1} />
      </mesh>
      <mesh position={[0, -0.75, 0]}>
        <cylinderGeometry args={[4.3, 3.6, 0.9, 24]} />
        <meshStandardMaterial color="#8C4A2B" flatShading roughness={1} />
      </mesh>
      <mesh position={[0, -1.55, 0]}>
        <cylinderGeometry args={[3.6, 2.0, 0.7, 14]} />
        <meshStandardMaterial color="#6B3A24" flatShading roughness={1} />
      </mesh>
      <mesh position={[0, -2.2, 0]}>
        <coneGeometry args={[2.0, 0.7, 9]} />
        <meshStandardMaterial color="#5A4636" flatShading roughness={1} />
      </mesh>

      <mesh position={[1.475, 0.015, 2.2]} receiveShadow>
        <boxGeometry args={[1.15, 0.03, 3.2]} />
        <meshStandardMaterial color={COLORS.concrete} roughness={0.95} />
      </mesh>
      {[1.4, 2.2, 3.0].map((z) => (
        <mesh key={z} position={[1.475, 0.032, z]}>
          <boxGeometry args={[1.15, 0.004, 0.015]} />
          <meshStandardMaterial color="#8F897E" />
        </mesh>
      ))}
      <mesh
        position={[(WALK_FROM.x + WALK_TO.x) / 2, 0.015, (WALK_FROM.z + WALK_TO.z) / 2]}
        rotation={[0, walkAngle, 0]}
        receiveShadow
      >
        <boxGeometry args={[0.32, 0.03, walkLength]} />
        <meshStandardMaterial color={COLORS.concrete} roughness={0.95} />
      </mesh>

      <mesh position={[0, 0.4, -2.75]}>
        <boxGeometry args={[6.5, 0.8, 0.05]} />
        <meshStandardMaterial map={cedar} roughness={0.9} />
      </mesh>
      {[-3, -1.5, 0, 1.5, 3].map((x) => (
        <mesh key={x} position={[x, 0.42, -2.71]}>
          <boxGeometry args={[0.07, 0.84, 0.05]} />
          <meshStandardMaterial color="#7A5A3C" roughness={0.9} />
        </mesh>
      ))}

      <BrickMailbox position={[0.55, 0, 3.6]} />
    </group>
  )
}

function BrickMailbox({ position }: { position: Vec3 }) {
  const brick = useMemo(() => {
    const t = brickTexture()
    t.repeat.set(0.4, 0.75)
    return t
  }, [])
  return (
    <group position={position}>
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[0.3, 0.84, 0.3]} />
        <meshStandardMaterial map={brick} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.865, 0]}>
        <boxGeometry args={[0.36, 0.05, 0.36]} />
        <meshStandardMaterial color={COLORS.stone} roughness={1} />
      </mesh>
      <mesh position={[0, 0.6, 0.152]}>
        <boxGeometry args={[0.16, 0.12, 0.01]} />
        <meshStandardMaterial color="#2A2A28" metalness={0.4} roughness={0.5} />
      </mesh>
    </group>
  )
}

function Window({ position, rotationY = 0, width = 0.42, height = 0.5, shutters = false }: {
  position: Vec3
  rotationY?: number
  width?: number
  height?: number
  shutters?: boolean
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh>
        <boxGeometry args={[width + 0.07, height + 0.07, 0.03]} />
        <meshStandardMaterial color={COLORS.trim} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.006]}>
        <boxGeometry args={[width, height, 0.03]} />
        <meshStandardMaterial color={COLORS.glass} metalness={0.4} roughness={0.15} />
      </mesh>
      <mesh position={[0, 0, 0.024]}>
        <boxGeometry args={[0.018, height, 0.01]} />
        <meshStandardMaterial color={COLORS.trim} />
      </mesh>
      <mesh position={[0, 0, 0.024]}>
        <boxGeometry args={[width, 0.018, 0.01]} />
        <meshStandardMaterial color={COLORS.trim} />
      </mesh>
      <mesh position={[0, -height / 2 - 0.05, 0.02]}>
        <boxGeometry args={[width + 0.12, 0.035, 0.07]} />
        <meshStandardMaterial color={COLORS.stone} roughness={1} />
      </mesh>
      {shutters
        ? [-1, 1].map((side) => (
            <mesh key={side} position={[side * (width / 2 + 0.11), 0, 0.005]}>
              <boxGeometry args={[0.12, height + 0.06, 0.025]} />
              <meshStandardMaterial color={COLORS.shutter} roughness={0.7} />
            </mesh>
          ))
        : null}
    </group>
  )
}

function Shrub({ position, radius = 0.17 }: { position: Vec3; radius?: number }) {
  return (
    <mesh position={position} scale={[1, 0.85, 1]}>
      <icosahedronGeometry args={[radius, 1]} />
      <meshStandardMaterial color="#2E5A2C" roughness={0.95} />
    </mesh>
  )
}

function House() {
  const { mainBrick, garageBrick, shingles, mainRoof, garageRoof, porchRoof, star } = useMemo(() => {
    const mainBrick = brickTexture()
    mainBrick.repeat.set(2.6, 2.3)
    const garageBrick = brickTexture()
    garageBrick.repeat.set(2.3, 2.3)
    return {
      mainBrick,
      garageBrick,
      shingles: shingleTexture(),
      mainRoof: hipRoofGeometry(2.5, 2.0, 0.75),
      garageRoof: hipRoofGeometry(2.45, 1.65, 0.6),
      porchRoof: hipRoofGeometry(1.05, 0.55, 0.26),
      star: starGeometry(0.1, 0.042),
    }
  }, [])

  return (
    <group position={[0.5, 0, -0.7]}>
      <mesh position={[-0.8, 0.03, 0]}>
        <boxGeometry args={[2.28, 0.06, 1.78]} />
        <meshStandardMaterial color="#B9B2A6" roughness={1} />
      </mesh>
      <mesh position={[0.975, 0.03, 0.225]}>
        <boxGeometry args={[1.43, 0.06, 2.23]} />
        <meshStandardMaterial color="#B9B2A6" roughness={1} />
      </mesh>

      <mesh position={[-0.8, 0.61, 0]}>
        <boxGeometry args={[2.2, 1.1, 1.7]} />
        <meshStandardMaterial map={mainBrick} roughness={0.95} />
      </mesh>
      <mesh position={[0.975, 0.61, 0.225]}>
        <boxGeometry args={[1.35, 1.1, 2.15]} />
        <meshStandardMaterial map={garageBrick} roughness={0.95} />
      </mesh>

      <mesh position={[-0.8, 1.16, 0]}>
        <boxGeometry args={[2.5, 0.07, 2.0]} />
        <meshStandardMaterial color={COLORS.trim} roughness={0.7} />
      </mesh>
      <mesh position={[0.975, 1.16, 0.225]}>
        <boxGeometry args={[1.65, 0.07, 2.45]} />
        <meshStandardMaterial color={COLORS.trim} roughness={0.7} />
      </mesh>
      <mesh geometry={mainRoof} position={[-0.8, 1.195, 0]}>
        <meshStandardMaterial map={shingles} roughness={0.95} />
      </mesh>
      <mesh geometry={garageRoof} position={[0.975, 1.195, 0.225]} rotation={[0, Math.PI / 2, 0]}>
        <meshStandardMaterial map={shingles} roughness={0.95} />
      </mesh>

      <mesh position={[-1.45, 1.55, -0.4]}>
        <boxGeometry args={[0.32, 0.95, 0.32]} />
        <meshStandardMaterial map={mainBrick} roughness={0.95} />
      </mesh>
      <mesh position={[-1.45, 2.05, -0.4]}>
        <boxGeometry args={[0.38, 0.06, 0.38]} />
        <meshStandardMaterial color={COLORS.stone} roughness={1} />
      </mesh>

      <mesh position={[-0.6, 0.61, 0.865]}>
        <boxGeometry args={[0.62, 1.1, 0.04]} />
        <meshStandardMaterial color={COLORS.stone} roughness={1} />
      </mesh>
      <mesh position={[-0.6, 0.4, 0.89]}>
        <boxGeometry args={[0.38, 0.7, 0.02]} />
        <meshStandardMaterial color={COLORS.trim} />
      </mesh>
      <mesh position={[-0.6, 0.38, 0.9]}>
        <boxGeometry args={[0.3, 0.63, 0.02]} />
        <meshStandardMaterial color={COLORS.door} roughness={0.5} />
      </mesh>
      <mesh position={[-0.6, 0.03, 1.08]}>
        <boxGeometry args={[0.95, 0.06, 0.45]} />
        <meshStandardMaterial color={COLORS.concrete} roughness={1} />
      </mesh>
      {[-1.0, -0.2].map((x) => (
        <mesh key={x} position={[x, 0.6, 1.24]}>
          <cylinderGeometry args={[0.045, 0.05, 1.08, 12]} />
          <meshStandardMaterial color={COLORS.trim} roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[-0.6, 1.11, 1.06]}>
        <boxGeometry args={[1.05, 0.06, 0.55]} />
        <meshStandardMaterial color={COLORS.trim} roughness={0.7} />
      </mesh>
      <mesh geometry={porchRoof} position={[-0.6, 1.14, 1.06]}>
        <meshStandardMaterial map={shingles} roughness={0.95} />
      </mesh>

      <Window position={[-1.5, 0.68, 0.87]} shutters />
      <Window position={[0.0, 0.68, 0.87]} shutters />
      <Window position={[-1.91, 0.68, 0.1]} rotationY={-Math.PI / 2} />
      <Window position={[-1.3, 0.68, -0.87]} rotationY={Math.PI} />
      <Window position={[-0.3, 0.68, -0.87]} rotationY={Math.PI} width={0.6} />
      <Window position={[1.66, 0.68, 0.2]} rotationY={Math.PI / 2} width={0.36} height={0.4} />

      <mesh position={[0.975, 0.48, 1.31]}>
        <boxGeometry args={[1.13, 0.86, 0.02]} />
        <meshStandardMaterial color={COLORS.trim} />
      </mesh>
      <mesh position={[0.975, 0.46, 1.32]}>
        <boxGeometry args={[1.05, 0.8, 0.02]} />
        <meshStandardMaterial color={COLORS.garageDoor} roughness={0.55} />
      </mesh>
      {[0.2, 0.4, 0.6].map((y) => (
        <mesh key={y} position={[0.975, 0.06 + y, 1.332]}>
          <boxGeometry args={[1.03, 0.012, 0.006]} />
          <meshStandardMaterial color="#C8C1B4" />
        </mesh>
      ))}
      <mesh geometry={star} position={[0.975, 0.98, 1.3]}>
        <meshStandardMaterial color="#3A3A38" metalness={0.7} roughness={0.4} />
      </mesh>
      {[0.36, 1.59].map((x) => (
        <mesh key={x} position={[x, 0.66, 1.33]}>
          <boxGeometry args={[0.05, 0.09, 0.05]} />
          <meshStandardMaterial color="#2B2B2B" emissive="#FFC27A" emissiveIntensity={0.35} />
        </mesh>
      ))}

      <mesh position={[-1.45, 0.07, 1.02]}>
        <boxGeometry args={[0.85, 0.03, 0.3]} />
        <meshStandardMaterial color="#3B2A1E" roughness={1} />
      </mesh>
      <mesh position={[0.0, 0.07, 1.02]}>
        <boxGeometry args={[0.5, 0.03, 0.3]} />
        <meshStandardMaterial color="#3B2A1E" roughness={1} />
      </mesh>
      <Shrub position={[-1.7, 0.18, 1.02]} />
      <Shrub position={[-1.3, 0.18, 1.02]} />
      <Shrub position={[-0.12, 0.18, 1.02]} radius={0.15} />
      <Shrub position={[0.14, 0.18, 1.02]} radius={0.15} />
      <Shrub position={[1.86, 0.18, 1.15]} radius={0.19} />
    </group>
  )
}

const CROWN: { position: Vec3; radius: number; scale: Vec3; color: string }[] = [
  { position: [0, 1.95, 0], radius: 0.75, scale: [1.5, 0.6, 1.3], color: COLORS.foliage[0] },
  { position: [0.85, 1.75, 0.25], radius: 0.5, scale: [1.3, 0.6, 1.2], color: COLORS.foliage[1] },
  { position: [-0.8, 1.8, -0.1], radius: 0.52, scale: [1.3, 0.6, 1.2], color: COLORS.foliage[2] },
  { position: [0.1, 1.85, -0.75], radius: 0.5, scale: [1.2, 0.6, 1.2], color: COLORS.foliage[3] },
  { position: [-0.1, 2.2, 0.5], radius: 0.45, scale: [1.3, 0.55, 1.2], color: COLORS.foliage[1] },
]

const BRANCHES: { position: Vec3; rotation: Vec3; length: number }[] = [
  { position: [0.42, 1.35, 0.08], rotation: [0, 0, -0.95], length: 1.0 },
  { position: [-0.42, 1.4, -0.06], rotation: [0, 0, 0.9], length: 0.95 },
  { position: [0.04, 1.4, -0.4], rotation: [-0.9, 0, 0], length: 0.85 },
]

const OVERGROWTH: { position: Vec3; radius: number }[] = [
  { position: [-1.25, 1.55, 0.3], radius: 0.42 },
  { position: [1.15, 2.0, -0.2], radius: 0.4 },
  { position: [0.2, 2.5, 0.3], radius: 0.38 },
  { position: [-0.3, 1.3, -0.95], radius: 0.34 },
]

function LiveOak({ progress }: { progress: ProgressRef }) {
  const crown = useRef<THREE.Group>(null)
  const growth = useRef<(THREE.Mesh | null)[]>([])
  const limb = useRef<THREE.Mesh>(null)

  useFrame(() => {
    const p = progress.current
    crown.current?.scale.setScalar(lerp(1.1, 1, ease(range(p, 0.68, 0.92))))
    growth.current.forEach((mesh, i) => {
      if (!mesh) return
      const t = ease(range(p, 0.68 + i * 0.04, 0.8 + i * 0.04))
      mesh.scale.setScalar(Math.max(0.0001, 1 - t))
      mesh.position.y = OVERGROWTH[i].position[1] - t * 1.2
      mesh.visible = t < 1
    })
    if (limb.current) {
      const t = ease(range(p, 0.7, 0.84))
      limb.current.scale.set(1, Math.max(0.0001, 1 - t), 1)
      limb.current.visible = t < 1
    }
  })

  return (
    <group position={[TREE.x, 0, TREE.z]}>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 0.04, 24]} />
        <meshStandardMaterial color="#3B2A1E" roughness={1} />
      </mesh>
      <mesh position={[0, 0.7, 0]} rotation={[0, 0, 0.06]}>
        <cylinderGeometry args={[0.13, 0.22, 1.4, 10]} />
        <meshStandardMaterial color="#4A3A2C" roughness={1} />
      </mesh>
      {BRANCHES.map((b, i) => (
        <mesh key={i} position={b.position} rotation={b.rotation}>
          <cylinderGeometry args={[0.05, 0.09, b.length, 8]} />
          <meshStandardMaterial color="#4A3A2C" roughness={1} />
        </mesh>
      ))}
      <mesh ref={limb} position={[0.7, 0.95, 0.5]} rotation={[0.3, 0, -1.2]}>
        <cylinderGeometry args={[0.03, 0.06, 1.3, 6]} />
        <meshStandardMaterial color="#6B5A48" roughness={1} />
      </mesh>
      <group ref={crown}>
        {CROWN.map((c, i) => (
          <mesh key={i} position={c.position} scale={c.scale}>
            <icosahedronGeometry args={[c.radius, 1]} />
            <meshStandardMaterial color={c.color} roughness={0.95} flatShading />
          </mesh>
        ))}
      </group>
      {OVERGROWTH.map((g, i) => (
        <mesh
          key={i}
          ref={(m) => {
            growth.current[i] = m
          }}
          position={g.position}
        >
          <icosahedronGeometry args={[g.radius, 1]} />
          <meshStandardMaterial color="#6E7F3A" roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  )
}

function GrassTufts({ progress }: { progress: ProgressRef }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const tufts = useMemo(() => scatter(GRASS_TUFTS, 11, 0.4, 4), [])
  const last = useRef(-1)

  useFrame(() => {
    const p = progress.current
    if (!mesh.current || Math.abs(p - last.current) < 0.0005) return
    last.current = p
    tufts.forEach((d, i) => {
      const start = 0.05 + ((d.x + 4) / 8) * 0.75
      const t = ease(range(p, start, start + 0.12))
      dummy.position.set(d.x, 0, d.z)
      dummy.rotation.set(0, d.r1 * Math.PI, 0)
      dummy.scale.set(1, lerp(1.4 + d.r2, 0.25, t), 1)
      dummy.updateMatrix()
      mesh.current!.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, GRASS_TUFTS]} frustumCulled={false}>
      <coneGeometry args={[0.06, 0.3, 4]} />
      <meshStandardMaterial color="#7A8F42" roughness={1} />
    </instancedMesh>
  )
}

function GroundLeaves({ progress }: { progress: ProgressRef }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const leaves = useMemo(() => scatter(GROUND_LEAVES, 7, 0.5, 4), [])
  const last = useRef(-1)

  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    leaves.forEach((d, i) => m.setColorAt(i, tmpColor.set(LEAF_COLORS[Math.floor(d.r3 * LEAF_COLORS.length)])))
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [leaves])

  useFrame(() => {
    const p = progress.current
    if (!mesh.current || Math.abs(p - last.current) < 0.0005) return
    last.current = p
    leaves.forEach((d, i) => {
      const start = 0.03 + (i / GROUND_LEAVES) * 0.15
      const t = ease(range(p, start, start + 0.16))
      dummy.position.set(lerp(d.x, PILE.x, t), 0.03 + Math.sin(t * Math.PI) * 0.9 + t * 0.3, lerp(d.z, PILE.z, t))
      dummy.rotation.set(-Math.PI / 2 + t * 3, 0, d.r1 * Math.PI * 2 + t * 4)
      dummy.scale.set((0.7 + d.r2 * 0.6) * (1 - range(t, 0.75, 1)) + 0.0001, (0.45 + d.r2 * 0.3) * (1 - range(t, 0.75, 1)) + 0.0001, 1)
      dummy.updateMatrix()
      mesh.current!.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, GROUND_LEAVES]} frustumCulled={false}>
      <circleGeometry args={[0.11, 6]} />
      <meshStandardMaterial side={THREE.DoubleSide} roughness={0.9} />
    </instancedMesh>
  )
}

function FallingLeaves({ progress, time: timeRef }: { progress: ProgressRef; time: MutableRefObject<number> }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const leaves = useMemo(() => {
    const rand = seeded(23)
    return Array.from({ length: FALLING_LEAVES }, () => ({
      x: (rand() - 0.5) * 7,
      z: (rand() - 0.5) * 7,
      speed: 0.35 + rand() * 0.4,
      phase: rand(),
      spin: 0.8 + rand() * 1.6,
      sway: 0.6 + rand(),
      color: FALLING_COLORS[Math.floor(rand() * FALLING_COLORS.length)],
    }))
  }, [])

  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    leaves.forEach((d, i) => m.setColorAt(i, tmpColor.set(d.color)))
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [leaves])

  useFrame(() => {
    if (!mesh.current) return
    const time = timeRef.current
    const visible = Math.ceil(FALLING_LEAVES * (1 - 0.8 * ease(range(progress.current, 0.06, 0.36))))
    const span = 6.4
    leaves.forEach((d, i) => {
      const fall = (time * d.speed + d.phase * span) % span
      dummy.position.set(d.x + Math.sin(time * d.sway + d.phase * 6) * 0.45, 6 - fall, d.z + Math.cos(time * d.sway * 0.7) * 0.25)
      dummy.rotation.set(time * d.spin, time * d.spin * 0.6, d.phase * 6)
      const s = i < visible ? 1 : 0.0001
      dummy.scale.set(s, s * 0.55, s)
      dummy.updateMatrix()
      mesh.current!.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, FALLING_LEAVES]} frustumCulled={false}>
      <circleGeometry args={[0.1, 6]} />
      <meshBasicMaterial side={THREE.DoubleSide} />
    </instancedMesh>
  )
}

const JUNK_BASE: Vec3[] = [
  [PILE.x, 0, PILE.z],
  [-1.3, 0, 2.5],
  [2.9, 0, 0.4],
  [-2.6, 0, -1.6],
  [-0.6, 0, 3.0],
]

function Junk({ progress }: { progress: ProgressRef }) {
  const items = useRef<(THREE.Group | null)[]>([])

  useFrame(() => {
    const p = progress.current
    items.current.forEach((group, i) => {
      if (!group) return
      const base = JUNK_BASE[i]
      const haul = ease(range(p, 0.36 + i * 0.05, 0.48 + i * 0.05))
      const appear = i === 0 ? ease(range(p, 0.05, 0.22)) : 1
      group.position.set(base[0] + haul * 1.6, base[1] + haul * 3.2, base[2] - haul * 0.6)
      group.rotation.y = i * 0.7 + haul * 2.5
      group.scale.setScalar(Math.max(0.0001, appear * (1 - haul)))
      group.visible = haul < 1 && appear > 0
    })
  })

  const register = (i: number) => (g: THREE.Group | null) => {
    items.current[i] = g
  }

  return (
    <group>
      <group ref={register(0)}>
        <mesh position={[0, 0.3, 0]} scale={[1, 1, 0.85]}>
          <sphereGeometry args={[0.32, 14, 10]} />
          <meshStandardMaterial color="#1E2A22" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.62, 0]}>
          <coneGeometry args={[0.1, 0.16, 8]} />
          <meshStandardMaterial color="#1E2A22" roughness={0.35} />
        </mesh>
      </group>
      <group ref={register(1)}>
        <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.27, 0.1, 10, 20]} />
          <meshStandardMaterial color="#1F1F1E" roughness={0.8} />
        </mesh>
      </group>
      <group ref={register(2)}>
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[0.5, 0.44, 0.5]} />
          <meshStandardMaterial color="#A57A4C" roughness={1} />
        </mesh>
        <mesh position={[0.1, 0.6, 0.05]} rotation={[0, 0.5, 0]}>
          <boxGeometry args={[0.34, 0.32, 0.34]} />
          <meshStandardMaterial color="#8E6640" roughness={1} />
        </mesh>
      </group>
      <group ref={register(3)}>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.6, 16]} />
          <meshStandardMaterial color="#5B6B73" metalness={0.5} roughness={0.6} />
        </mesh>
      </group>
      <group ref={register(4)}>
        {[0, 1, 2].map((b) => (
          <mesh key={b} position={[0, 0.04 + b * 0.07, b * 0.05]} rotation={[0, b * 0.5, 0]}>
            <boxGeometry args={[1, 0.06, 0.14]} />
            <meshStandardMaterial color="#B89464" roughness={1} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Yard({
  progress,
  drag,
  active,
}: {
  progress: MotionValue<number>
  drag: MutableRefObject<DragState>
  active: boolean
}) {
  const root = useRef<THREE.Group>(null)
  const smoothed = useRef(progress.get())
  // The scene keeps its own time: the renderer's clock restarts at zero whenever the hero leaves the screen.
  const time = useRef(0)

  // Coming back on screen, start from where the page is instead of replaying the clean-up.
  useLayoutEffect(() => {
    if (active) smoothed.current = progress.get()
  }, [active, progress])

  useLayoutEffect(() => {
    root.current?.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true
        object.receiveShadow = true
      }
    })
  }, [])

  useFrame((_, delta) => {
    const step = Math.min(delta, MAX_STEP)
    time.current += step
    const d = drag.current
    d.current += (d.target - d.current) * Math.min(1, step * 6)
    if (root.current) {
      // Sway gently instead of spinning, so the front of the house stays in view.
      root.current.rotation.y = d.current + Math.sin(time.current * 0.25) * 0.22
      root.current.position.y = -0.55 + Math.sin(time.current * 0.8) * 0.06
    }
  })

  return (
    <>
      <ProgressDriver progress={progress} smoothed={smoothed} />
      <group ref={root}>
        <Lot progress={smoothed} />
        <House />
        <LiveOak progress={smoothed} />
        <GrassTufts progress={smoothed} />
        <GroundLeaves progress={smoothed} />
        <Junk progress={smoothed} />
        <FallingLeaves progress={smoothed} time={time} />
      </group>
    </>
  )
}

/**
 * Frames the island inside the largest centred square, whatever the canvas shape,
 * so it is never cropped. The static posters use the same square framing.
 */
function FitCamera() {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)

  useLayoutEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return
    const half = Math.tan(THREE.MathUtils.degToRad(FIT_FOV / 2)) * Math.max(1, size.height / size.width)
    camera.fov = THREE.MathUtils.radToDeg(Math.atan(half) * 2)
    camera.lookAt(0, 0.1, 0)
    camera.updateProjectionMatrix()
  }, [camera, size])

  return null
}

/** If the browser drops the 3D context, show the picture instead of an empty space. */
function ContextGuard({ onLost }: { onLost: () => void }) {
  const canvas = useThree((state) => state.gl.domElement)
  const callback = useRef(onLost)

  useEffect(() => {
    callback.current = onLost
  }, [onLost])

  useEffect(() => {
    const handle = () => callback.current()
    canvas.addEventListener('webglcontextlost', handle)
    return () => canvas.removeEventListener('webglcontextlost', handle)
  }, [canvas])

  return null
}

type YardSceneProps = {
  progress: MotionValue<number>
  active: boolean
  onReady: () => void
  onFallback: () => void
}

export default function YardScene({ progress, active, onReady, onFallback }: YardSceneProps) {
  const drag = useRef<DragState>({ target: 0.12, current: 0.12, dragging: false, lastX: 0 })
  const [dpr, setDpr] = useState(1.5)

  return (
    <div
      className="h-full w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onPointerDown={(e) => {
        drag.current.dragging = true
        drag.current.lastX = e.clientX
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (e.buttons === 0) d.dragging = false
        if (!d.dragging) return
        d.target += (e.clientX - d.lastX) * 0.012
        d.lastX = e.clientX
      }}
      onPointerUp={() => {
        drag.current.dragging = false
      }}
      onPointerCancel={() => {
        drag.current.dragging = false
      }}
      onLostPointerCapture={() => {
        drag.current.dragging = false
      }}
    >
      <Canvas
        shadows
        frameloop={active ? 'always' : 'never'}
        dpr={[1, dpr]}
        camera={{ position: [8.5, 6.5, 9.5], fov: FIT_FOV }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: true }}
        onCreated={() => requestAnimationFrame(onReady)}
        aria-hidden="true"
      >
        <FitCamera />
        <ContextGuard onLost={onFallback} />
        {/* Slow devices get a lower resolution once. Never swap the scene out while someone is looking at it. */}
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <hemisphereLight args={['#FFF3DC', '#4A5A35', 1.1]} />
        <directionalLight
          position={[6, 10, 4]}
          intensity={2.4}
          color="#FFEBCB"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
          shadow-normalBias={0.03}
          shadow-camera-left={-6}
          shadow-camera-right={6}
          shadow-camera-top={6}
          shadow-camera-bottom={-6}
          shadow-camera-near={1}
          shadow-camera-far={25}
        />
        <Yard progress={progress} drag={drag} active={active} />
      </Canvas>
    </div>
  )
}
