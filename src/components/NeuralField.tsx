import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useUIStore } from '../store/useUIStore'

const NODE_COUNT = 600
const LINK_DISTANCE = 0.9
const MAX_LINKS = 1600
const REPEL_RADIUS = 1.15
const RADII = { x: 4.8, y: 2.7, z: 1.7 } as const

function cssColor(varName: string, fallback: string): THREE.Color {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim()
  const parts = raw.split(/\s+/).map(Number)
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return new THREE.Color(parts[0] / 255, parts[1] / 255, parts[2] / 255)
  }
  return new THREE.Color(fallback)
}

interface Network {
  base: Float32Array
  pairs: Uint16Array
}

function buildNetwork(): Network {
  const base = new Float32Array(NODE_COUNT * 3)
  for (let i = 0; i < NODE_COUNT; i++) {
    // Rejection-sample an ellipsoid, then split hemispheres like a brain.
    let x = 0
    let y = 0
    let z = 0
    do {
      x = (Math.random() * 2 - 1) * RADII.x
      y = (Math.random() * 2 - 1) * RADII.y
      z = (Math.random() * 2 - 1) * RADII.z
    } while (
      (x / RADII.x) ** 2 + (y / RADII.y) ** 2 + (z / RADII.z) ** 2 > 1
    )
    if (Math.abs(x) < 0.35) x = Math.sign(x || 1) * 0.35
    base[i * 3] = x
    base[i * 3 + 1] = y
    base[i * 3 + 2] = z
  }

  const found: number[] = []
  for (let i = 0; i < NODE_COUNT; i++) {
    for (let j = i + 1; j < NODE_COUNT; j++) {
      const dx = base[i * 3] - base[j * 3]
      const dy = base[i * 3 + 1] - base[j * 3 + 1]
      const dz = base[i * 3 + 2] - base[j * 3 + 2]
      if (dx * dx + dy * dy + dz * dz < LINK_DISTANCE * LINK_DISTANCE) {
        found.push(i, j)
      }
    }
  }
  const pairCount = Math.min(found.length / 2, MAX_LINKS)
  const pairs = new Uint16Array(pairCount * 2)
  const stride = found.length / 2 / pairCount
  for (let k = 0; k < pairCount; k++) {
    const src = Math.floor(k * stride) * 2
    pairs[k * 2] = found[src]
    pairs[k * 2 + 1] = found[src + 1]
  }
  return { base, pairs }
}

function NetworkMesh() {
  const theme = useUIStore((s) => s.theme)
  const groupRef = useRef<THREE.Group>(null)
  const pointsRef = useRef<THREE.Points>(null)
  const linesRef = useRef<THREE.LineSegments>(null)
  const pointsMatRef = useRef<THREE.PointsMaterial>(null)
  const linesMatRef = useRef<THREE.LineBasicMaterial>(null)

  const network = useMemo(buildNetwork, [])
  const offsets = useMemo(() => new Float32Array(NODE_COUNT * 3), [])

  const pointsGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(network.base), 3),
    )
    return geometry
  }, [network])

  const linesGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(network.pairs.length * 3), 3),
    )
    return geometry
  }, [network])

  useEffect(() => {
    return () => {
      pointsGeometry.dispose()
      linesGeometry.dispose()
    }
  }, [pointsGeometry, linesGeometry])

  useEffect(() => {
    pointsMatRef.current?.color.copy(cssColor('--accent-rgb', '#10f07a'))
    linesMatRef.current?.color.copy(cssColor('--accent2-rgb', '#c6f135'))
  }, [theme])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const px = state.pointer.x * RADII.x
    const py = state.pointer.y * RADII.y
    const { base, pairs } = network

    const posAttr = pointsGeometry.getAttribute('position') as THREE.BufferAttribute
    const positions = posAttr.array as Float32Array

    for (let i = 0; i < NODE_COUNT; i++) {
      const bx = base[i * 3]
      const by = base[i * 3 + 1]
      const dx = bx - px
      const dy = by - py
      const dist = Math.hypot(dx, dy)
      let tx = 0
      let ty = 0
      if (dist < REPEL_RADIUS && dist > 0.0001) {
        const force = (REPEL_RADIUS - dist) * 0.55
        tx = (dx / dist) * force
        ty = (dy / dist) * force
      }
      offsets[i * 3] += (tx - offsets[i * 3]) * 0.12
      offsets[i * 3 + 1] += (ty - offsets[i * 3 + 1]) * 0.12
      positions[i * 3] = bx + offsets[i * 3]
      positions[i * 3 + 1] = by + offsets[i * 3 + 1]
      positions[i * 3 + 2] = base[i * 3 + 2] + Math.sin(t * 0.6 + i * 0.37) * 0.03
    }
    posAttr.needsUpdate = true

    const lineAttr = linesGeometry.getAttribute('position') as THREE.BufferAttribute
    const linePositions = lineAttr.array as Float32Array
    for (let k = 0; k < pairs.length; k++) {
      const node = pairs[k]
      linePositions[k * 3] = positions[node * 3]
      linePositions[k * 3 + 1] = positions[node * 3 + 1]
      linePositions[k * 3 + 2] = positions[node * 3 + 2]
    }
    lineAttr.needsUpdate = true

    if (pointsMatRef.current) {
      pointsMatRef.current.size = 0.055 + Math.sin(t * 2) * 0.008
    }
    const group = groupRef.current
    if (group) {
      group.rotation.y = Math.sin(t * 0.08) * 0.12 + state.pointer.x * 0.08
      group.rotation.x = Math.cos(t * 0.06) * 0.05 - state.pointer.y * 0.05
      group.position.x += (state.pointer.x * 0.3 - group.position.x) * 0.04
      group.position.y += (state.pointer.y * 0.18 - group.position.y) * 0.04
    }
  })

  return (
    <group ref={groupRef}>
      <points ref={pointsRef} geometry={pointsGeometry}>
        <pointsMaterial
          ref={pointsMatRef}
          size={0.055}
          sizeAttenuation
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <lineSegments ref={linesRef} geometry={linesGeometry}>
        <lineBasicMaterial
          ref={linesMatRef}
          transparent
          opacity={0.14}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  )
}

/**
 * WebGL neural field (spec §5.1): ~600 glowing nodes + faint links in a
 * brain-like ellipsoid behind the hero subject. Nodes repel from the
 * cursor and pulse; camera group orbits slowly. DPR capped at 1.5;
 * rendering pauses off-screen and while the tab is hidden. Lazy-loaded
 * by the hero only on capable, non-Save-Data, motion-ok devices — the
 * Phase 2 particle canvas is the 2D fallback everywhere else.
 */
export default function NeuralField() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [frameloop, setFrameloop] = useState<'always' | 'never'>('always')

  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    let onScreen = true
    const update = () => setFrameloop(onScreen && !document.hidden ? 'always' : 'never')
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) onScreen = entry.isIntersecting
        update()
      },
      { threshold: 0.02 },
    )
    observer.observe(el)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return (
    <div ref={wrapperRef} className="absolute inset-0" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={frameloop}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, 9], fov: 55 }}
        style={{ pointerEvents: 'none' }}
      >
        <NetworkMesh />
      </Canvas>
    </div>
  )
}
