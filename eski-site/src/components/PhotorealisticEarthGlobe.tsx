import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  Building2,
  Calendar,
  Compass,
  Navigation,
  RotateCcw,
  Users,
  X,
} from 'lucide-react'
import type { Mobility } from '../types/erasmus'
import { ActivityBadge, getActivityColor } from './ActivityBadge'
import { COUNTRY_FLAG_EMOJI, KIRSEHIR_COORDS } from '../utils/filters'

interface CityCluster {
  cityKey: string
  city: string
  country: string
  coordinates: [number, number] // [lon, lat]
  mobilities: Mobility[]
}

interface PhotorealisticEarthGlobeProps {
  mobilities: Mobility[]
  onOpenMobility: (slug: string) => void
  mode?: 'hero' | 'portal'
  fallback?: React.ReactNode
}

interface DiveState {
  cluster: CityCluster
  altitudeKm: number
  progress: number
  phase: 'diving' | 'chooser'
}

const EARTH_RADIUS = 1

// Hand-tuned screen-space label offsets so adjacent cities NEVER collide
const LABEL_OFFSET: Record<string, { dx: number; dy: number; align: 'left' | 'right' | 'center' }> = {
  'Lousada (Porto)': { dx: -14, dy: -16, align: 'right' },
  'Montijo (Lizbon)': { dx: -14, dy: 16, align: 'right' },
  'Sevilla (Mairena del Aljarafe)': { dx: 0, dy: 18, align: 'center' },
  Deventer: { dx: -14, dy: -12, align: 'right' },
  Fredensborg: { dx: 14, dy: -10, align: 'left' },
  Varşova: { dx: 0, dy: -16, align: 'center' },
  'Zamość': { dx: 14, dy: 4, align: 'left' },
  Budapeşte: { dx: 0, dy: 18, align: 'center' },
  Selanik: { dx: -14, dy: 16, align: 'right' },
  'Kavala & Selanik': { dx: 14, dy: -14, align: 'left' },
}

function latLonToVec3(lat: number, lon: number, radius = EARTH_RADIUS): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lon + 180) * (Math.PI / 180)
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  )
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2
}

function formatCoord(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'K' : 'G'
  const lonDir = lon >= 0 ? 'D' : 'B'
  return `${Math.abs(lat).toFixed(2)}° ${latDir} · ${Math.abs(lon).toFixed(2)}° ${lonDir}`
}

function checkWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

const EARTH_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const EARTH_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform sampler2D uSpecMap;
  uniform vec3 uSunDir;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(cameraPosition - vWorldPosition);
    vec3 H = normalize(L + V);

    vec3 dayColor = texture2D(uDayMap, vUv).rgb;
    vec3 nightColor = texture2D(uNightMap, vUv).rgb;
    float oceanMask = texture2D(uSpecMap, vUv).r;

    // Slight lift on daylight land/ocean vibrancy
    dayColor = pow(dayColor, vec3(0.95)) * 1.12;

    float ndl = dot(N, L);
    // Smooth twilight terminator so Europe sits in crisp golden-hour daylight
    // while far flanks gracefully transition to glowing city lights
    float dayMix = smoothstep(-0.22, 0.28, ndl);
    float diffuse = clamp(ndl * 0.78 + 0.34, 0.0, 1.0);

    // Warm golden scattering along twilight band
    float twilight = exp(-pow((ndl + 0.04) * 5.2, 2.0));
    vec3 twilightTint = vec3(0.95, 0.48, 0.24) * twilight * 0.28;

    // Crisp ocean specular glint
    float specPow = pow(max(dot(N, H), 0.0), 34.0);
    vec3 specular = vec3(0.65, 0.84, 1.0) * specPow * oceanMask * dayMix * 0.46;

    // Subtle city lights glow on twilight & night side
    vec3 cityLights = nightColor * vec3(1.18, 0.86, 0.48) * (1.0 - dayMix) * 1.65;
    // Gentle permanent whisper of city clusters on Europe twilight
    vec3 duskWhisper = nightColor * vec3(1.0, 0.78, 0.42) * smoothstep(0.45, -0.05, ndl) * 0.38;

    // Atmospheric Rayleigh rim scattering
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);
    vec3 rimColor = vec3(0.26, 0.60, 1.0) * fresnel * (0.45 + 0.55 * dayMix) * 0.92;

    vec3 color = dayColor * diffuse * mix(0.28, 1.05, dayMix)
      + cityLights
      + duskWhisper
      + twilightTint
      + specular
      + rimColor;

    gl_FragColor = vec4(color, 1.0);
  }
`

export function PhotorealisticEarthGlobe({
  mobilities,
  onOpenMobility,
  mode = 'hero',
  fallback,
}: PhotorealisticEarthGlobeProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const pinRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const originRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)
  const [hoveredCluster, setHoveredCluster] = useState<CityCluster | null>(null)
  const [diveState, setDiveState] = useState<DiveState | null>(null)
  const hoveredKeyRef = useRef<string | null>(null)
  const divingRef = useRef(false)
  const diveTargetRef = useRef<{
    startPos: THREE.Vector3
    endPos: THREE.Vector3
    startTarget: THREE.Vector3
    endTarget: THREE.Vector3
    startFov: number
    endFov: number
    startTime: number
    duration: number
    cluster: CityCluster | null
    returning: boolean
  } | null>(null)

  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const defaultCamPos = useMemo(
    () => latLonToVec3(45.5, 13.0, mode === 'hero' ? 2.42 : 2.28),
    [mode]
  )
  const defaultTarget = useMemo(() => latLonToVec3(45.8, 12.5, 0.16), [])

  const clusters = useMemo<CityCluster[]>(() => {
    const map = new Map<string, CityCluster>()
    for (const m of mobilities) {
      const existing = map.get(m.city)
      if (existing) existing.mobilities.push(m)
      else {
        map.set(m.city, {
          cityKey: m.city,
          city: m.city,
          country: m.country,
          coordinates: m.coordinates,
          mobilities: [m],
        })
      }
    }
    return Array.from(map.values())
  }, [mobilities])

  const clustersRef = useRef<CityCluster[]>(clusters)
  clustersRef.current = clusters

  const onOpenMobilityRef = useRef(onOpenMobility)
  onOpenMobilityRef.current = onOpenMobility

  useEffect(() => {
    hoveredKeyRef.current = hoveredCluster?.cityKey ?? null
  }, [hoveredCluster])

  const triggerDive = useCallback((cluster: CityCluster) => {
    const cam = cameraRef.current
    const controls = controlsRef.current
    if (!cam || !controls) {
      if (cluster.mobilities.length === 1) {
        onOpenMobilityRef.current(cluster.mobilities[0].slug)
      }
      return
    }
    setHoveredCluster(null)
    divingRef.current = true
    controls.enabled = false

    // Reset hero offset cleanly during Street-View dive so the city centers majestically!
    cam.clearViewOffset()
    cam.updateProjectionMatrix()

    const [lon, lat] = cluster.coordinates
    const surfaceDir = latLonToVec3(lat, lon, 1).normalize()
    const endPos = surfaceDir.clone().multiplyScalar(1.13)
    const endTarget = surfaceDir.clone().multiplyScalar(0.92)

    diveTargetRef.current = {
      startPos: cam.position.clone(),
      endPos,
      startTarget: controls.target.clone(),
      endTarget,
      startFov: cam.fov,
      endFov: 60,
      startTime: performance.now(),
      duration: 1450,
      cluster,
      returning: false,
    }
    setDiveState({ cluster, altitudeKm: 2480, progress: 0, phase: 'diving' })
  }, [])

  const applyViewOffset = useCallback(
    (cam: THREE.PerspectiveCamera, width: number, height: number) => {
      // Shift Earth smoothly to the right on wide hero viewports so left editorial rail never overlaps pins!
      if (mode === 'hero' && width >= 1024 && !divingRef.current) {
        const shiftX = -width * 0.175
        cam.setViewOffset(width, height, shiftX, 0, width, height)
      } else {
        cam.clearViewOffset()
      }
      cam.aspect = width / height
      cam.updateProjectionMatrix()
    },
    [mode]
  )

  const returnToOrbit = useCallback(() => {
    const cam = cameraRef.current
    const controls = controlsRef.current
    if (!cam || !controls) {
      setDiveState(null)
      return
    }
    divingRef.current = true
    controls.enabled = false
    setDiveState(null)
    diveTargetRef.current = {
      startPos: cam.position.clone(),
      endPos: defaultCamPos.clone(),
      startTarget: controls.target.clone(),
      endTarget: defaultTarget.clone(),
      startFov: cam.fov,
      endFov: 38,
      startTime: performance.now(),
      duration: 1000,
      cluster: null,
      returning: true,
    }
  }, [defaultCamPos, defaultTarget])

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<string>
      const found = clustersRef.current.find((c) => c.cityKey === custom.detail)
      if (found) triggerDive(found)
    }
    window.addEventListener('erasmus-globe-dive', handler)
    return () => window.removeEventListener('erasmus-globe-dive', handler)
  }, [triggerDive])

  useEffect(() => {
    if (!checkWebGL()) {
      setWebglOk(false)
      return
    }
    const container = containerRef.current
    if (!container) return

    const width = container.clientWidth || 960
    const height = container.clientHeight || 600

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.04, 100)
    camera.position.copy(defaultCamPos)
    applyViewOffset(camera, width, height)
    cameraRef.current = camera

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglOk(false)
      return
    }
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    renderer.outputColorSpace = THREE.SRGBColorSpace
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.copy(defaultTarget)
    controls.enableDamping = true
    controls.dampingFactor = 0.055
    controls.enablePan = false
    controls.minDistance = 1.26
    controls.maxDistance = 4.2
    controls.rotateSpeed = 0.5
    controls.zoomSpeed = 0.72
    controls.update()
    controlsRef.current = controls

    // Sun position tilted so Europe & Turkey glow in crisp daylight, while edges reveal golden city lights
    const sunDir = latLonToVec3(40, -10, 1).normalize()

    // Procedural subtle deep-space Starfield
    const starCount = 1900
    const starPositions = new Float32Array(starCount * 3)
    for (let i = 0; i < starCount; i++) {
      const r = 9 + Math.random() * 20
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      starPositions[i * 3 + 1] = r * Math.cos(phi)
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
    }
    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    const starMat = new THREE.PointsMaterial({
      color: 0xe2ecff,
      size: 0.032,
      transparent: true,
      opacity: 0.72,
      sizeAttenuation: true,
    })
    const stars = new THREE.Points(starGeo, starMat)
    scene.add(stars)

    // Load 4K NASA Blue Marble & Black Marble City Lights locally
    const loader = new THREE.TextureLoader()
    const maxAniso = renderer.capabilities.getMaxAnisotropy()

    const dayTex = loader.load('./textures/earth/earth_day_4k.jpg')
    dayTex.colorSpace = THREE.SRGBColorSpace
    dayTex.anisotropy = maxAniso

    const nightTex = loader.load('./textures/earth/earth_night_4k.jpg')
    nightTex.colorSpace = THREE.SRGBColorSpace
    nightTex.anisotropy = maxAniso

    const specTex = loader.load('./textures/earth/earth_specular.jpg')
    specTex.anisotropy = maxAniso

    const cloudTex = loader.load('./textures/earth/earth_clouds.png')
    cloudTex.anisotropy = maxAniso

    // Primary Earth Sphere with custom GLSL Day+Night+Specular+Rayleigh Shader
    const earthGeo = new THREE.SphereGeometry(EARTH_RADIUS, 128, 128)
    const earthMat = new THREE.ShaderMaterial({
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
      uniforms: {
        uDayMap: { value: dayTex },
        uNightMap: { value: nightTex },
        uSpecMap: { value: specTex },
        uSunDir: { value: sunDir },
      },
    })
    const earthMesh = new THREE.Mesh(earthGeo, earthMat)
    scene.add(earthMesh)

    // Soft Drifting Atmospheric Cloud Layer
    const cloudGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.013, 72, 72)
    const cloudMat = new THREE.MeshBasicMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat)
    scene.add(cloudMesh)

    // Outer Fresnel Atmospheric Halo
    const atmosGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.09, 72, 72)
    const atmosMat = new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.6);
          gl_FragColor = vec4(0.28, 0.62, 1.0, 1.0) * intensity * 1.35;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    })
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat)
    scene.add(atmosMesh)

    // Delicate tilted orbital ring (signature Awwwards spatial framing)
    const orbitRingGeo = new THREE.RingGeometry(1.19, 1.194, 140)
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: 0x93c5fd,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    })
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat)
    orbitRing.rotation.x = Math.PI * 0.42
    orbitRing.rotation.y = Math.PI * 0.12
    scene.add(orbitRing)

    // Markers & Flight Arcs Group
    const markersGroup = new THREE.Group()
    scene.add(markersGroup)

    const kPos = latLonToVec3(KIRSEHIR_COORDS[1], KIRSEHIR_COORDS[0], EARTH_RADIUS * 1.006)
    const kDotGeo = new THREE.SphereGeometry(0.011, 18, 18)
    const kDotMat = new THREE.MeshBasicMaterial({ color: 0xf5c26b })
    const kDot = new THREE.Mesh(kDotGeo, kDotMat)
    kDot.position.copy(kPos)
    markersGroup.add(kDot)

    // Soft Kırşehir vertical light beacon
    const kPillarGeo = new THREE.CylinderGeometry(0.001, 0.0045, 0.09, 10)
    const kPillarMat = new THREE.MeshBasicMaterial({
      color: 0xf5c26b,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const kPillar = new THREE.Mesh(kPillarGeo, kPillarMat)
    const kUp = kPos.clone().normalize()
    kPillar.position.copy(kUp.clone().multiplyScalar(EARTH_RADIUS + 0.048))
    kPillar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), kUp)
    markersGroup.add(kPillar)

    const pulseItems: Array<{
      curve: THREE.CatmullRomCurve3
      mesh: THREE.Mesh
      offset: number
      speed: number
      lineMat: THREE.LineBasicMaterial
      cityKey: string
    }> = []

    const rebuildArcs = (activeClusters: CityCluster[]) => {
      while (markersGroup.children.length > 2) {
        const child = markersGroup.children.pop()!
        if ((child as THREE.Mesh).geometry) (child as THREE.Mesh).geometry.dispose()
        if ((child as THREE.Mesh).material) {
          const mat = (child as THREE.Mesh).material
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
          else mat.dispose()
        }
      }
      pulseItems.length = 0

      activeClusters.forEach((cluster, idx) => {
        const [lon, lat] = cluster.coordinates
        const end = latLonToVec3(lat, lon, EARTH_RADIUS * 1.006)
        const colorHex = getActivityColor(cluster.mobilities[0].activityType)
        const color = new THREE.Color(colorHex)

        // Surface luminous pin dot
        const pinMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.0078, 16, 16),
          new THREE.MeshBasicMaterial({ color })
        )
        pinMesh.position.copy(end)
        markersGroup.add(pinMesh)

        // Halo ring
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.011, 0.0155, 24),
          new THREE.MeshBasicMaterial({
            color,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.78,
          })
        )
        ring.position.copy(end.clone().multiplyScalar(1.001))
        ring.lookAt(end.clone().multiplyScalar(2))
        markersGroup.add(ring)

        // Raised geodesic flight arc
        const dist = kPos.distanceTo(end)
        const maxAlt = 0.055 + Math.min(dist * 0.24, 0.24)
        const pts: THREE.Vector3[] = []
        const steps = 44
        for (let s = 0; s <= steps; s++) {
          const t = s / steps
          const v = new THREE.Vector3().copy(kPos).lerp(end, t).normalize()
          v.multiplyScalar(EARTH_RADIUS + 0.006 + Math.sin(Math.PI * t) * maxAlt)
          pts.push(v)
        }
        const curve = new THREE.CatmullRomCurve3(pts)
        const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(56))
        const lineMat = new THREE.LineBasicMaterial({
          color,
          transparent: true,
          opacity: 0.82,
        })
        const arcLine = new THREE.Line(arcGeo, lineMat)
        markersGroup.add(arcLine)

        // Traveling photon bead
        const pulseMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.0065, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        )
        markersGroup.add(pulseMesh)

        pulseItems.push({
          curve,
          mesh: pulseMesh,
          offset: (idx * 0.19) % 1,
          speed: 0.24 + (idx % 3) * 0.05,
          lineMat,
          cityKey: cluster.cityKey,
        })
      })
    }

    rebuildArcs(clustersRef.current)
    const onSync = () => rebuildArcs(clustersRef.current)
    container.addEventListener('erasmus-sync-arcs', onSync)

    let rafId = 0
    const clock = new THREE.Clock()
    const tempVec = new THREE.Vector3()
    const camDir = new THREE.Vector3()
    let lastAltUpdate = 0

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.elapsedTime

      cloudMesh.rotation.y += dt * 0.007
      orbitRing.rotation.z += dt * 0.01

      const dive = diveTargetRef.current
      if (dive) {
        const now = performance.now()
        const rawT = Math.min(1, (now - dive.startTime) / dive.duration)
        const t = easeInOutQuart(rawT)

        camera.position.lerpVectors(dive.startPos, dive.endPos, t)
        if (camera.position.length() < 1.12) {
          camera.position.setLength(1.12)
        }
        controls.target.lerpVectors(dive.startTarget, dive.endTarget, t)
        camera.fov = dive.startFov + (dive.endFov - dive.startFov) * t
        camera.updateProjectionMatrix()
        camera.lookAt(controls.target)

        if (!dive.returning && dive.cluster && now - lastAltUpdate > 40) {
          lastAltUpdate = now
          const alt = Math.max(1, Math.round((camera.position.length() - 1.11) * 1920))
          setDiveState({
            cluster: dive.cluster,
            altitudeKm: alt,
            progress: rawT,
            phase: 'diving',
          })
        }

        if (rawT >= 1) {
          diveTargetRef.current = null
          if (dive.returning) {
            divingRef.current = false
            controls.enabled = true
            camera.position.copy(defaultCamPos)
            controls.target.copy(defaultTarget)
            controls.update()
            applyViewOffset(camera, container.clientWidth, container.clientHeight)
          } else if (dive.cluster) {
            const targetCluster = dive.cluster
            if (targetCluster.mobilities.length === 1) {
              divingRef.current = false
              controls.enabled = true
              setDiveState(null)
              onOpenMobilityRef.current(targetCluster.mobilities[0].slug)
            } else {
              setDiveState({ cluster: targetCluster, altitudeKm: 1, progress: 1, phase: 'chooser' })
            }
          }
        }
      } else {
        controls.update()
      }

      const hKey = hoveredKeyRef.current
      for (const item of pulseItems) {
        const t = (elapsed * item.speed + item.offset) % 1
        item.curve.getPointAt(t, item.mesh.position)
        const focused = !hKey || hKey === item.cityKey
        item.lineMat.opacity = hKey ? (focused ? 1.0 : 0.14) : 0.78
      }

      // Project 3D beacons to screen space (direct DOM updates, zero React overhead!)
      const cw = container.clientWidth
      const ch = container.clientHeight
      camDir.copy(camera.position).normalize()

      if (originRef.current) {
        const visible = kPos.clone().normalize().dot(camDir) > 0.18 && !divingRef.current
        tempVec.copy(kPos).project(camera)
        const x = (tempVec.x * 0.5 + 0.5) * cw
        const y = (-tempVec.y * 0.5 + 0.5) * ch
        originRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
        originRef.current.style.opacity = visible ? '1' : '0'
      }

      for (const cluster of clustersRef.current) {
        const el = pinRefs.current.get(cluster.cityKey)
        if (!el) continue
        const p3 = latLonToVec3(cluster.coordinates[1], cluster.coordinates[0], EARTH_RADIUS * 1.009)
        const visible = p3.clone().normalize().dot(camDir) > 0.2 && !divingRef.current
        tempVec.copy(p3).project(camera)
        const x = (tempVec.x * 0.5 + 0.5) * cw
        const y = (-tempVec.y * 0.5 + 0.5) * ch
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
        el.style.opacity = visible ? '1' : '0'
        el.style.pointerEvents = visible ? 'auto' : 'none'
      }

      renderer.render(scene, camera)
    }
    animate()

    const ro = new ResizeObserver(() => {
      const nw = container.clientWidth
      const nh = container.clientHeight
      if (!nw || !nh) return
      applyViewOffset(camera, nw, nh)
      renderer.setSize(nw, nh)
    })
    ro.observe(container)

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      container.removeEventListener('erasmus-sync-arcs', onSync)
      controls.dispose()
      earthGeo.dispose()
      earthMat.dispose()
      cloudGeo.dispose()
      cloudMat.dispose()
      atmosGeo.dispose()
      atmosMat.dispose()
      orbitRingGeo.dispose()
      orbitRingMat.dispose()
      starGeo.dispose()
      starMat.dispose()
      dayTex.dispose()
      nightTex.dispose()
      specTex.dispose()
      cloudTex.dispose()
      renderer.dispose()
    }
  }, [defaultCamPos, defaultTarget, applyViewOffset])

  useEffect(() => {
    containerRef.current?.dispatchEvent(new Event('erasmus-sync-arcs'))
  }, [clusters])

  if (!webglOk) {
    return (
      <div className="space-y-3">
        <div className="px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-400/30 text-xs text-amber-200">
          WebGL kullanılamadığı için 2D vektör harita görünümüne geçildi.
        </div>
        {fallback}
      </div>
    )
  }

  const stageHeight =
    mode === 'hero'
      ? 'h-[390px] sm:h-[460px] lg:h-[calc(100vh-64px)] lg:min-h-[680px] lg:max-h-[900px]'
      : 'h-[520px] sm:h-[620px]'

  return (
    <div
      className={`relative w-full ${stageHeight} overflow-hidden ${
        mode === 'portal' ? 'rounded-3xl border border-white/10 shadow-2xl' : ''
      }`}
      style={{
        background:
          'radial-gradient(ellipse at 65% 48%, #0E1F42 0%, #060B18 55%, #03050C 100%)',
      }}
    >
      {/* Three.js WebGL Stage */}
      <div ref={containerRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

      {/* Subtle Atmospheric Edge Blending */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050811]/40 via-transparent to-[#050811]/85" />
      {mode === 'hero' && (
        <div className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-[44%] bg-gradient-to-r from-[#050811]/90 via-[#050811]/55 to-transparent" />
      )}

      {/* Kırşehir Golden Origin Beacon */}
      <div
        ref={originRef}
        className="pointer-events-none absolute top-0 left-0 z-10 transition-opacity duration-200"
        style={{ opacity: 0 }}
      >
        <div className="relative flex items-center justify-center">
          <span className="w-6 h-6 rounded-full bg-amber-300/25 animate-ping absolute" />
          <span className="w-3 h-3 rounded-full bg-[#F5C26B] ring-2 ring-[#050811] shadow-[0_0_16px_rgba(245,194,107,0.9)]" />
          <span
            className="absolute left-4 whitespace-nowrap px-2 py-0.5 rounded-full bg-[#050811]/90 border border-[#F5C26B]/55 text-[#F5C26B] text-[10px] font-bold tracking-wide shadow-lg"
            style={{ fontFamily: 'JetBrains Mono, monospace' }}
          >
            KIRŞEHİR
          </span>
        </div>
      </div>

      {/* Zero-Overlap Orbital Beacon Dots + Offset Micro-Labels */}
      {clusters.map((cluster) => {
        const isHovered = hoveredCluster?.cityKey === cluster.cityKey
        const color = getActivityColor(cluster.mobilities[0].activityType)
        const shortCity = cluster.city
          .replace(' (Mairena del Aljarafe)', '')
          .replace(' (Porto)', '')
          .replace(' (Lizbon)', '')
          .replace(' & Selanik', '')
        const offset = LABEL_OFFSET[cluster.city] ?? { dx: 12, dy: -12, align: 'left' as const }

        return (
          <button
            key={cluster.cityKey}
            ref={(el) => {
              if (el) pinRefs.current.set(cluster.cityKey, el)
              else pinRefs.current.delete(cluster.cityKey)
            }}
            type="button"
            onMouseEnter={() => setHoveredCluster(cluster)}
            onMouseLeave={() => setHoveredCluster(null)}
            onClick={() => triggerDive(cluster)}
            aria-label={`${cluster.city} (${cluster.country}) projesine yakınlaş`}
            className="absolute top-0 left-0 z-20 cursor-pointer group focus:outline-none"
            style={{ opacity: 0 }}
          >
            <span className="relative flex items-center justify-center w-6 h-6">
              <span
                className="absolute inset-0 rounded-full opacity-40 transition-transform duration-300 group-hover:scale-150"
                style={{ backgroundColor: color }}
              />
              <span
                className="relative w-3 h-3 rounded-full ring-2 ring-white/90 shadow-lg transition-transform duration-200 group-hover:scale-125"
                style={{
                  backgroundColor: color,
                  boxShadow: `0 0 14px ${color}`,
                }}
              />
              {cluster.mobilities.length > 1 && (
                <span
                  className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-white text-[#050811] text-[8.5px] font-extrabold flex items-center justify-center shadow"
                >
                  {cluster.mobilities.length}
                </span>
              )}
            </span>

            {/* Crisp Non-Overlapping Micro-Label */}
            <span
              className="hidden sm:block pointer-events-none absolute whitespace-nowrap px-1.5 py-0.5 rounded bg-[#050811]/82 backdrop-blur-sm border text-[10px] font-semibold tracking-tight transition-all duration-200"
              style={{
                left: offset.align === 'left' ? `${offset.dx + 10}px` : offset.align === 'center' ? '50%' : 'auto',
                right: offset.align === 'right' ? `${Math.abs(offset.dx) + 10}px` : 'auto',
                top: `${offset.dy}px`,
                transform: offset.align === 'center' ? 'translateX(-50%)' : 'none',
                borderColor: isHovered ? color : 'rgba(255,255,255,0.18)',
                color: isHovered ? '#FFFFFF' : 'rgba(241,245,249,0.92)',
              }}
            >
              {shortCity}
            </span>
          </button>
        )
      })}

      {/* Hover Floating Preview Card */}
      <AnimatePresence>
        {hoveredCluster && !diveState && (
          <motion.div
            key={hoveredCluster.cityKey}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none hidden md:block absolute top-20 right-6 z-30 w-72 rounded-2xl overflow-hidden glass-obsidian text-white shadow-2xl"
          >
            {hoveredCluster.mobilities[0].coverImage && (
              <div className="aspect-[16/9] relative overflow-hidden">
                <img
                  src={hoveredCluster.mobilities[0].coverImage}
                  alt={hoveredCluster.city}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050811] via-[#050811]/20 to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-1.5">
                    <span>{COUNTRY_FLAG_EMOJI[hoveredCluster.country]}</span>
                    {hoveredCluster.city}
                  </span>
                  <span className="text-[10px] font-mono text-white/70">
                    {hoveredCluster.country}
                  </span>
                </div>
              </div>
            )}
            <div className="p-4 space-y-2.5">
              <div className="text-xs font-medium text-white/90 line-clamp-1">
                {hoveredCluster.mobilities.map((m) => m.hostInstitutions[0]?.name).join(' · ')}
              </div>
              <div className="flex items-center justify-between text-[11px] text-white/60 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3 h-3 text-sky-400" />
                  {hoveredCluster.mobilities.reduce((s, m) => s + m.participants.length, 0)} katılımcı
                </span>
                <span>{hoveredCluster.mobilities.length} hareketlilik</span>
              </div>
              <div className="pt-2 border-t border-white/10 text-[11px] font-semibold text-sky-300 flex items-center gap-1.5">
                <Navigation className="w-3 h-3" />
                Tıkla · Atmosfere dal ve projeyi aç
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cinema 3-Stage Atmospheric Dive Overlay + Iris Bloom */}
      <AnimatePresence>
        {diveState?.phase === 'diving' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
          >
            {/* Atmospheric cloud-iris bloom right as we approach surface */}
            <div
              className="absolute inset-0 transition-opacity duration-150"
              style={{
                background:
                  'radial-gradient(circle at center, rgba(186,230,253,0.22) 0%, rgba(5,8,17,0.45) 55%, rgba(5,8,17,0.88) 100%)',
                opacity: Math.max(0, (diveState.progress - 0.55) / 0.45),
              }}
            />

            {/* Precision Reticle */}
            <div className="relative flex items-center justify-center">
              <div className="w-48 h-48 rounded-full border border-sky-400/45 flex items-center justify-center">
                <div
                  className="w-32 h-32 rounded-full border border-sky-300/70 border-dashed animate-spin"
                  style={{ animationDuration: '5s' }}
                />
              </div>
              <span className="absolute w-2.5 h-2.5 rounded-full bg-sky-300 shadow-[0_0_20px_rgba(125,211,252,1)]" />
            </div>

            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 px-6 py-3.5 rounded-2xl glass-obsidian border-sky-400/35 text-white text-center shadow-2xl min-w-[270px]">
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-sky-300">
                Atmosferik Yaklaşma
              </div>
              <div className="font-serif-editorial italic text-2xl font-semibold mt-0.5 flex items-center justify-center gap-2">
                <span>{COUNTRY_FLAG_EMOJI[diveState.cluster.country]}</span>
                {diveState.cluster.city}
              </div>
              <div className="text-[11px] text-white/65 tabular-nums mt-1 font-mono">
                İrtifa: {diveState.altitudeKm.toLocaleString('tr-TR')} km ·{' '}
                {formatCoord(diveState.cluster.coordinates[1], diveState.cluster.coordinates[0])}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* High-Contrast Multi-Mobility City Chooser (Deventer / Budapest) */}
      <AnimatePresence>
        {diveState?.phase === 'chooser' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-[#050811]/72 backdrop-blur-lg flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-2xl rounded-3xl obsidian-card p-6 sm:p-7 text-white shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-sky-300 flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" />
                    {diveState.cluster.country} · İki Proje Kaydı
                  </div>
                  <h3 className="font-serif-editorial text-3xl font-semibold mt-1">
                    {COUNTRY_FLAG_EMOJI[diveState.cluster.country]} {diveState.cluster.city}
                  </h3>
                  <p className="text-[11px] text-white/55 mt-0.5 font-mono tabular-nums">
                    {formatCoord(diveState.cluster.coordinates[1], diveState.cluster.coordinates[0])}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={returnToOrbit}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="Yörüngeye dön"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {diveState.cluster.mobilities.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onOpenMobility(m.slug)}
                    className="rounded-2xl overflow-hidden bg-white/[0.04] hover:bg-white/[0.08] border border-white/12 hover:border-sky-400/60 text-left transition-all cursor-pointer group flex flex-col"
                  >
                    {m.coverImage && (
                      <div className="aspect-[16/10] relative overflow-hidden">
                        <img
                          src={m.coverImage}
                          alt={m.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#050811]/75 via-transparent to-[#050811]/35" />
                        <div className="absolute top-2.5 left-2.5">
                          <ActivityBadge type={m.activityType} solid />
                        </div>
                      </div>
                    )}
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="text-[11px] text-white/60 flex items-center gap-1 font-mono">
                          <Calendar className="w-3 h-3 text-sky-400" />
                          {m.datesDisplay}
                        </div>
                        <div className="font-display text-sm font-bold leading-snug text-white">
                          {m.title}
                        </div>
                        <div className="text-[11px] text-white/65 flex items-center gap-1 line-clamp-1">
                          <Building2 className="w-3 h-3 shrink-0 text-white/45" />
                          {m.hostInstitutions[0]?.name}
                        </div>
                      </div>
                      <div className="text-xs font-semibold text-sky-300 inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                        Raporu Aç <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={returnToOrbit}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Yörüngeye Çık
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Camera Reset in Portal Mode */}
      {mode === 'portal' && !diveState && (
        <button
          type="button"
          onClick={returnToOrbit}
          className="absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass-obsidian text-xs font-medium text-white/90 hover:text-white cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 text-sky-400" />
          Avrupa&apos;ya Odakla
        </button>
      )}
    </div>
  )
}
