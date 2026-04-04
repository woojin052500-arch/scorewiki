'use client'
/**
 * AvatarRenderer3D.tsx — 제페토급 리얼 3D 아바타
 * 
 * 핵심 개선사항:
 * - 정확한 인체 비율 (머리:몸 = 1:2.5)
 * - 갸름한 얼굴형 (타원 + 턱 라인)
 * - 자연스럽게 흘러내리는 긴 머리 (PlaneGeometry 다층 레이어)
 * - 섬세한 눈 (홍채 + 동공 + 하이라이트 3단계)
 * - SSS 피부 셰이더 + Kajiya-Kay 헤어 셰이더
 * - 카메라: 얼굴 위주 클로즈업 (제페토 앱 기본 뷰)
 */

import { useEffect, useRef, useCallback } from 'react'
import * as THREE from 'three'
import type { AvatarConfig } from './AvatarConfig'

// ── 색상 유틸 ─────────────────────────────────────────────────────────────
function c3(hex: string): THREE.Vector3 {
  const c = new THREE.Color(hex)
  return new THREE.Vector3(c.r, c.g, c.b)
}
function col(hex: string): THREE.Color {
  return new THREE.Color(hex)
}
function darken(hex: string, amt: number): string {
  const c = new THREE.Color(hex)
  c.r = Math.max(0, c.r - amt / 255)
  c.g = Math.max(0, c.g - amt / 255)
  c.b = Math.max(0, c.b - amt / 255)
  return '#' + c.getHexString()
}

function lighten(hex: string, amt: number): string {
  const c = new THREE.Color(hex)
  c.r = Math.min(1, c.r + amt / 255)
  c.g = Math.min(1, c.g + amt / 255)
  c.b = Math.min(1, c.b + amt / 255)
  return '#' + c.getHexString()
}

// ── 피부 셰이더 (SSS) ─────────────────────────────────────────────────────
const SKIN_VERT = `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vWorldPos = (modelMatrix * vec4(position,1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
  }
`
const SKIN_FRAG = `
  uniform vec3 uSkin;
  uniform vec3 uSSSColor;
  uniform float uSSS;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  void main() {
    vec3 N = normalize(vNormal);
    vec3 L = normalize(vec3(1.5, 3.0, 2.0) - vWorldPos);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 H = normalize(L + V);

    // Diffuse
    float NdL = max(dot(N,L), 0.0);
    // Specular (피부 은은한 광택)
    float spec = pow(max(dot(N,H),0.0), 32.0) * 0.18;
    // SSS — 역방향 빛이 피부를 통과하는 핑크빛
    float sss = pow(max(dot(-L,V),0.0), 2.5) * uSSS;
    // Rim
    float rim = pow(1.0 - max(dot(N,V),0.0), 4.0) * 0.3;
    // 앰비언트
    vec3 amb = uSkin * 0.38;
    vec3 diff = uSkin * vec3(1.0,0.96,0.90) * NdL;
    vec3 color = amb + diff + vec3(spec) + uSSSColor*sss + vec3(0.55,0.72,1.0)*rim;
    color.r = min(color.r*1.04, 1.0);
    gl_FragColor = vec4(color, 1.0);
  }
`

// ── 헤어 셰이더 (Kajiya-Kay 이방성) ──────────────────────────────────────
const HAIR_VERT = `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vWorldPos = (modelMatrix * vec4(position,1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
  }
`
const HAIR_FRAG = `
  uniform vec3 uHair;
  uniform vec3 uHighlight;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  float KK(vec3 T, vec3 L, vec3 V, float p) {
    float TL = dot(T,L), TV = dot(T,V);
    float sinTL = sqrt(max(0.0,1.0-TL*TL));
    float sinTV = sqrt(max(0.0,1.0-TV*TV));
    return pow(max(0.0, sinTL*sinTV - TL*TV), p);
  }

  void main() {
    vec3 N = normalize(vNormal);
    // 머리카락 결 방향 (위→아래)
    vec3 T = normalize(vec3(0.0,-1.0,0.2));
    vec3 L = normalize(vec3(1.5,3.0,2.0) - vWorldPos);
    vec3 V = normalize(cameraPosition - vWorldPos);

    float NdL = max(dot(N,L), 0.15);
    vec3 diff = uHair * NdL;

    // 1차 하이라이트 (선명)
    float spec1 = KK(T, L, V, 90.0) * 0.7;
    // 2차 하이라이트 (넓고 부드러움)
    float spec2 = KK(T, L, V, 20.0) * 0.4;
    vec3 h1 = uHighlight * spec1;
    vec3 h2 = mix(uHair, uHighlight, 0.5) * spec2;

    // 뿌리 어둡게
    float root = mix(0.65, 1.0, vUv.y);
    // 림라이트
    float rim = pow(1.0-max(dot(N,V),0.0),5.0)*0.2;

    vec3 color = (diff + h1 + h2)*root + uHighlight*rim;
    gl_FragColor = vec4(color, 1.0);
  }
`

// ── 재질 팩토리 ───────────────────────────────────────────────────────────
function skinMat(cfg: AvatarConfig) {
  const skin = c3(cfg.skin_color)
  const sss  = new THREE.Vector3(
    Math.min(skin.x * 1.35, 1.0),
    skin.y * 0.80,
    skin.z * 0.72
  )
  return new THREE.ShaderMaterial({
    vertexShader: SKIN_VERT,
    fragmentShader: SKIN_FRAG,
    uniforms: {
      uSkin:     { value: skin },
      uSSSColor: { value: sss },
      uSSS:      { value: 0.5 },
    },
  })
}

function hairMat(cfg: AvatarConfig) {
  return new THREE.ShaderMaterial({
    vertexShader: HAIR_VERT,
    fragmentShader: HAIR_FRAG,
    uniforms: {
      uHair:      { value: c3(cfg.hair_color) },
      uHighlight: { value: c3(cfg.hair_highlight || '#c8935a') },
    },
    side: THREE.DoubleSide,
  })
}

function eyeMat(cfg: AvatarConfig) {
  return new THREE.MeshPhysicalMaterial({
    color: col(cfg.eye_color),
    roughness: 0.05,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
  })
}

function lipMat(cfg: AvatarConfig) {
  return new THREE.MeshPhysicalMaterial({
    color: col(cfg.lip_color),
    roughness: 0.2,
    clearcoat: 0.7,
    clearcoatRoughness: 0.08,
    sheen: 0.5,
    sheenColor: col(cfg.lip_color).lerp(col('#ffffff'), 0.35),
  })
}

// ════════════════════════════════════════════════════════════════════════════
interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
  autoRotate?: boolean
}

export default function AvatarRenderer3D({
  config,
  size = 320,
  showBg = true,
  autoRotate = true,
}: Props) {
  const mountRef  = useRef<HTMLDivElement>(null)
  const sceneRef  = useRef<THREE.Scene | null>(null)
  const camRef    = useRef<THREE.PerspectiveCamera | null>(null)
  const rendRef   = useRef<THREE.WebGLRenderer | null>(null)
  const groupRef  = useRef<THREE.Group | null>(null)
  const rafRef    = useRef<number>(0)

  // ── 아바타 빌드 ──────────────────────────────────────────────────────────
  const build = useCallback((scene: THREE.Scene, cfg: AvatarConfig) => {
    // 기존 제거
    if (groupRef.current) {
      scene.remove(groupRef.current)
      groupRef.current.traverse(o => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose()
          ;(Array.isArray(o.material) ? o.material : [o.material])
            .forEach((m: THREE.Material) => m.dispose())
        }
      })
    }

    const g = new THREE.Group()
    const sm = skinMat(cfg)
    const hm = hairMat(cfg)

    buildBackgroundEffects(scene, cfg)

    // ══ 얼굴 ══════════════════════════════════════════════════════════════
    // 제페토처럼 갸름한 타원형 얼굴
    // SphereGeometry + Y스케일로 타원형 만들기
    const faceGeo = new THREE.SphereGeometry(0.46, 64, 64)
    const face = new THREE.Mesh(faceGeo, sm)
    face.scale.set(
      cfg.face_shape === 'round' ? 1.06 : 0.98,  // X: 둥글기
      cfg.face_shape === 'oval'  ? 1.30 :         // Y: 높이
      cfg.face_shape === 'heart' ? 1.22 : 1.10,
      0.88   // Z: 앞뒤 납작하게 (얼굴은 구가 아니라 납작한 타원)
    )
    face.position.set(0, 0, 0)
    g.add(face)

    // 턱 (아래 살짝 뾰족하게)
    const jawGeo = new THREE.SphereGeometry(0.28, 32, 32)
    const jaw = new THREE.Mesh(jawGeo, sm)
    jaw.scale.set(
      cfg.face_shape === 'heart' ? 0.72 : 0.88,
      0.62,
      0.75
    )
    jaw.position.set(0, -0.38, 0.02)
    g.add(jaw)

    // ══ 눈 ════════════════════════════════════════════════════════════════
    const EYE_X = 0.155   // 눈 좌우 간격
    const EYE_Y = 0.055   // 눈 높이 (얼굴 중심 약간 위)
    const EYE_Z = 0.40    // 눈 앞면 Z

    ;[-1, 1].forEach(side => {
      const ex = side * EYE_X

      // 흰자 (납작한 타원)
      const scleraGeo = new THREE.SphereGeometry(0.082, 32, 32)
      const scleraMat = new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        roughness: 0.06,
        clearcoat: 0.9,
        clearcoatRoughness: 0.04,
      })
      const sclera = new THREE.Mesh(scleraGeo, scleraMat)
      sclera.position.set(ex, EYE_Y, EYE_Z)
      sclera.scale.set(1.0, 0.72, 0.45)
      g.add(sclera)

      // 홍채
      const irisGeo = new THREE.CircleGeometry(0.048, 32)
      const iris = new THREE.Mesh(irisGeo, eyeMat(cfg))
      iris.position.set(ex, EYE_Y, EYE_Z + 0.038)
      g.add(iris)

      // 동공
      const pupilGeo = new THREE.CircleGeometry(0.024, 32)
      const pupilM = new THREE.MeshBasicMaterial({ color: '#03010a' })
      const pupil = new THREE.Mesh(pupilGeo, pupilM)
      pupil.position.set(ex, EYE_Y, EYE_Z + 0.040)
      g.add(pupil)

      // 눈 하이라이트 큰 것 (왼쪽 위)
      const sp1Geo = new THREE.CircleGeometry(0.013, 16)
      const spM = new THREE.MeshBasicMaterial({ color: '#ffffff' })
      const sp1 = new THREE.Mesh(sp1Geo, spM)
      sp1.position.set(ex - 0.018, EYE_Y + 0.022, EYE_Z + 0.041)
      g.add(sp1)

      // 눈 하이라이트 작은 것 (오른쪽 아래)
      const sp2Geo = new THREE.CircleGeometry(0.006, 16)
      const sp2 = new THREE.Mesh(sp2Geo, spM.clone())
      sp2.position.set(ex + 0.022, EYE_Y - 0.010, EYE_Z + 0.041)
      g.add(sp2)

      // 아이섀도우 (눈 위 반투명 타원)
      if (cfg.eyeshadow_color && cfg.eyeshadow_color !== 'none') {
        const esGeo = new THREE.CircleGeometry(0.072, 32)
        const esMat = new THREE.MeshBasicMaterial({
          color: col(cfg.eyeshadow_color),
          transparent: true,
          opacity: 0.30,
        })
        const es = new THREE.Mesh(esGeo, esMat)
        es.position.set(ex, EYE_Y + 0.032, EYE_Z + 0.036)
        es.scale.set(1.1, 0.7, 1)
        g.add(es)
      }

      // 속눈썹 (위 눈꺼풀 - 반원 Torus)
      const lashGeo = new THREE.TorusGeometry(0.065, 0.007, 8, 32, Math.PI)
      const lashM = new THREE.MeshBasicMaterial({ color: '#08020f' })
      const lash = new THREE.Mesh(lashGeo, lashM)
      lash.position.set(ex, EYE_Y, EYE_Z + 0.038)
      lash.rotation.z = Math.PI
      lash.scale.set(1.0, 0.68, 1)
      g.add(lash)

      // 눈꺼풀 끝 (cat eye 라인 연장)
      if (cfg.eye_style === 'cat' || cfg.eye_style === 'sharp') {
        const lineGeo = new THREE.BoxGeometry(0.022, 0.006, 0.002)
        const lineM = new THREE.MeshBasicMaterial({ color: '#08020f' })
        const line = new THREE.Mesh(lineGeo, lineM)
        line.position.set(ex + side * 0.072, EYE_Y + 0.008, EYE_Z + 0.038)
        line.rotation.z = side * -0.45
        g.add(line)
      }

      // 아래 속눈썹 (얇은 선)
      const lowLashGeo = new THREE.TorusGeometry(0.065, 0.003, 8, 32, Math.PI * 0.6)
      const lowLashM = new THREE.MeshBasicMaterial({
        color: '#1a0a22',
        transparent: true,
        opacity: 0.5,
      })
      const lowLash = new THREE.Mesh(lowLashGeo, lowLashM)
      lowLash.position.set(ex, EYE_Y - 0.005, EYE_Z + 0.036)
      lowLash.scale.set(1.0, 0.55, 1)
      g.add(lowLash)
    })

    // ══ 눈썹 ══════════════════════════════════════════════════════════════
    const browColor = darken(cfg.hair_color, 15)
    ;[-1, 1].forEach(side => {
      const bx = side * EYE_X
      const browGeo = new THREE.BoxGeometry(0.130, 0.016, 0.008)
      const browM = new THREE.MeshBasicMaterial({ color: browColor })
      const brow = new THREE.Mesh(browGeo, browM)
      brow.position.set(bx, EYE_Y + 0.115, EYE_Z - 0.02)

      if (cfg.eyebrow_style === 'arch') {
        brow.rotation.z = side * -0.22
      } else if (cfg.eyebrow_style === 'thick') {
        brow.scale.y = 1.7
      } else if (cfg.eyebrow_style === 'thin') {
        brow.scale.y = 0.55
      } else {
        brow.rotation.z = side * -0.10
      }
      g.add(brow)
    })

    // ══ 코 ════════════════════════════════════════════════════════════════
    // 제페토식: 코끝 작은 구 + 콧볼 두 점
    const noseTipGeo = new THREE.SphereGeometry(0.022, 16, 16)
    const noseTip = new THREE.Mesh(noseTipGeo, sm.clone())
    noseTip.position.set(0, -0.065, 0.445)
    noseTip.scale.set(1.5, 0.85, 0.9)
    g.add(noseTip)

    ;[-1, 1].forEach(side => {
      const nostrilGeo = new THREE.SphereGeometry(0.014, 12, 12)
      const nostril = new THREE.Mesh(nostrilGeo, sm.clone())
      nostril.position.set(side * 0.032, -0.075, 0.438)
      g.add(nostril)
    })

    // ══ 입술 ══════════════════════════════════════════════════════════════
    const lm = lipMat(cfg)
    const LIP_Y = -0.170
    const LIP_Z = 0.395

    // 윗입술 (큐피드 활)
    const upLipGeo = new THREE.SphereGeometry(0.095, 32, 32)
    const upLip = new THREE.Mesh(upLipGeo, lm)
    upLip.position.set(0, LIP_Y, LIP_Z)
    upLip.scale.set(1.0, 0.38, 0.32)
    g.add(upLip)

    // 아랫입술 (더 통통하게)
    const loLipGeo = new THREE.SphereGeometry(0.102, 32, 32)
    const loLip = new THREE.Mesh(loLipGeo, lm)
    loLip.position.set(0, LIP_Y - 0.040, LIP_Z)
    loLip.scale.set(1.0, 0.45, 0.35)
    g.add(loLip)

    // 립글로스 하이라이트
    const glossGeo = new THREE.CircleGeometry(0.028, 16)
    const glossM = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.45,
    })
    const gloss = new THREE.Mesh(glossGeo, glossM)
    gloss.position.set(-0.018, LIP_Y - 0.028, LIP_Z + 0.026)
    gloss.scale.set(1.4, 0.7, 1)
    g.add(gloss)

    // ══ 볼터치 ════════════════════════════════════════════════════════════
    if (cfg.blush_color && cfg.blush_color !== 'none') {
      ;[-1, 1].forEach(side => {
        const bGeo = new THREE.CircleGeometry(0.082, 32)
        const bM = new THREE.MeshBasicMaterial({
          color: col(cfg.blush_color),
          transparent: true,
          opacity: 0.28,
        })
        const blush = new THREE.Mesh(bGeo, bM)
        blush.position.set(side * 0.235, 0.008, EYE_Z - 0.02)
        blush.scale.set(1.0, 0.65, 1)
        g.add(blush)
      })
    }

    // ══ 목 ════════════════════════════════════════════════════════════════
    const neckGeo = new THREE.CylinderGeometry(0.13, 0.15, 0.30, 32)
    const neck = new THREE.Mesh(neckGeo, sm.clone())
    neck.position.set(0, -0.64, 0)
    g.add(neck)

    // 쇄골 라인 (얇은 박스)
    ;[-1, 1].forEach(side => {
      const clavGeo = new THREE.BoxGeometry(0.22, 0.012, 0.04)
      const clavM = new THREE.MeshBasicMaterial({
        color: darken(cfg.skin_color, 22),
        transparent: true,
        opacity: 0.35,
      })
      const clav = new THREE.Mesh(clavGeo, clavM)
      clav.position.set(side * 0.22, -0.80, 0.10)
      clav.rotation.z = side * 0.18
      g.add(clav)
    })

    // ══ 몸통 (어깨 + 의상) ════════════════════════════════════════════════
    buildBody(g, cfg, sm)

    // ══ 머리카락 ══════════════════════════════════════════════════════════
    buildHair(g, cfg, hm)

    // 전체 위치 (카메라가 얼굴 클로즈업)
    g.position.set(0, 0.22, 0)

    scene.add(g)
    groupRef.current = g
  }, [])

  function buildBackgroundEffects(scene: THREE.Scene, cfg: AvatarConfig) {
    scene.children
      .filter(obj => obj.userData?.avatarBgEffect)
      .forEach(obj => scene.remove(obj))

    if (cfg.bg_object === 'none') return

    const group = new THREE.Group()
    group.userData.avatarBgEffect = true

    const addSpriteDot = (x: number, y: number, color: string, scale = 0.06, opacity = 0.9) => {
      const material = new THREE.SpriteMaterial({ color, transparent: true, opacity })
      const sprite = new THREE.Sprite(material)
      sprite.position.set(x, y, -0.9)
      sprite.scale.set(scale, scale, scale)
      group.add(sprite)
    }

    if (cfg.bg_object === 'stars' || cfg.bg_object === 'confetti') {
      for (let i = 0; i < 18; i++) {
        const x = -1 + (i % 6) * 0.4
        const y = 1.2 - Math.floor(i / 6) * 0.5
        const colors = cfg.bg_object === 'stars'
          ? ['#f8fafc', '#fde68a', '#bfdbfe']
          : ['#fda4af', '#fcd34d', '#93c5fd', '#86efac']
        addSpriteDot(x, y, colors[i % colors.length], cfg.bg_object === 'stars' ? 0.05 : 0.07, 0.85)
      }
    }

    if (cfg.bg_object === 'books') {
      for (let i = 0; i < 10; i++) {
        const geometry = new THREE.BoxGeometry(0.08, 0.11, 0.02)
        const material = new THREE.MeshStandardMaterial({
          color: [0x2563eb, 0xef4444, 0x16a34a, 0xf59e0b][i % 4],
          roughness: 0.5,
        })
        const mesh = new THREE.Mesh(geometry, material)
        mesh.position.set(-0.95 + (i % 5) * 0.45, 1.15 - Math.floor(i / 5) * 0.7, -0.9)
        mesh.rotation.z = i % 2 === 0 ? 0.35 : -0.35
        group.add(mesh)
      }
    }

    if (cfg.bg_object === 'hearts') {
      for (let i = 0; i < 8; i++) {
        addSpriteDot(-0.9 + (i % 4) * 0.55, 1.1 - Math.floor(i / 4) * 0.7, i % 2 === 0 ? '#fb7185' : '#f9a8d4', 0.08, 0.8)
      }
    }

    if (cfg.bg_object === 'clouds') {
      for (let i = 0; i < 5; i++) {
        const geometry = new THREE.SphereGeometry(0.09, 16, 16)
        const material = new THREE.MeshStandardMaterial({ color: lighten(cfg.bg_value, 35), transparent: true, opacity: 0.95 })
        const cloud = new THREE.Mesh(geometry, material)
        cloud.position.set(-0.85 + i * 0.4, i % 2 === 0 ? 0.95 : 0.65, -0.95)
        cloud.scale.set(1.6, 0.9, 0.8)
        group.add(cloud)
      }
    }

    scene.add(group)
  }

  // ── 머리카락 빌더 ─────────────────────────────────────────────────────────
  function buildHair(g: THREE.Group, cfg: AvatarConfig, hm: THREE.ShaderMaterial) {
    const h = new THREE.Group()

    // 두피 (크라운) — 모든 헤어스타일 공통
    const crownGeo = new THREE.SphereGeometry(0.468, 48, 48)
    const crown = new THREE.Mesh(crownGeo, hm)
    crown.scale.set(1.01, 1.04, 0.96)
    crown.position.set(0, 0.04, -0.01)
    h.add(crown)

    switch (cfg.hair_style) {
      case 'long':
      case 'wavy': {
        // ── 긴 머리 ── 다층 패널로 볼륨감
        const isWavy = cfg.hair_style === 'wavy'

        // 뒷머리 (메인 패널 - 넓고 길게)
        const backGeo = new THREE.PlaneGeometry(0.88, 1.55, 6, 24)
        if (isWavy) {
          const pos = backGeo.attributes.position
          for (let i = 0; i < pos.count; i++) {
            const y = pos.getY(i)
            const x = pos.getX(i)
            pos.setX(i, x + Math.sin(y * 4.0 + x) * 0.035)
          }
          backGeo.attributes.position.needsUpdate = true
          backGeo.computeVertexNormals()
        }
        const back = new THREE.Mesh(backGeo, hm)
        back.position.set(0, -0.46, -0.32)
        back.rotation.x = 0.12
        h.add(back)

        // 왼쪽 옆머리
        const leftGeo = new THREE.PlaneGeometry(0.30, 1.40, 4, 20)
        if (isWavy) {
          const pos = leftGeo.attributes.position
          for (let i = 0; i < pos.count; i++) {
            pos.setZ(i, Math.sin(pos.getY(i) * 3.5) * 0.04)
          }
          leftGeo.attributes.position.needsUpdate = true
          leftGeo.computeVertexNormals()
        }
        const leftHair = new THREE.Mesh(leftGeo, hm)
        leftHair.position.set(-0.46, -0.42, -0.02)
        leftHair.rotation.y = 0.55
        h.add(leftHair)

        // 오른쪽 옆머리
        const rightGeo = new THREE.PlaneGeometry(0.30, 1.40, 4, 20)
        if (isWavy) {
          const pos = rightGeo.attributes.position
          for (let i = 0; i < pos.count; i++) {
            pos.setZ(i, Math.sin(pos.getY(i) * 3.5) * 0.04)
          }
          rightGeo.attributes.position.needsUpdate = true
          rightGeo.computeVertexNormals()
        }
        const rightHair = new THREE.Mesh(rightGeo, hm)
        rightHair.position.set(0.46, -0.42, -0.02)
        rightHair.rotation.y = -0.55
        h.add(rightHair)

        // 앞머리 (뱅) — 이마를 자연스럽게 덮음
        const bangGeo = new THREE.PlaneGeometry(0.80, 0.32, 8, 6)
        // 아래쪽을 약간 구불하게
        const bangPos = bangGeo.attributes.position
        for (let i = 0; i < bangPos.count; i++) {
          const x = bangPos.getX(i)
          const y = bangPos.getY(i)
          if (y < 0) bangPos.setZ(i, Math.cos(x * 2.0) * 0.02)
        }
        bangPos.needsUpdate = true
        bangGeo.computeVertexNormals()
        const bang = new THREE.Mesh(bangGeo, hm)
        bang.position.set(0, 0.295, 0.38)
        bang.rotation.x = -0.42
        h.add(bang)

        // 가르마 (약간 비대칭으로 자연스럽게)
        const partGeo = new THREE.PlaneGeometry(0.38, 0.20, 4, 4)
        const part = new THREE.Mesh(partGeo, hm)
        part.position.set(-0.04, 0.35, 0.28)
        part.rotation.x = -0.65
        h.add(part)

        break
      }

      case 'bob': {
        const sideGeo = new THREE.PlaneGeometry(0.32, 0.68, 4, 10)
        ;[-1, 1].forEach(side => {
          const s = new THREE.Mesh(sideGeo, hm)
          s.position.set(side * 0.44, -0.32, 0.0)
          s.rotation.y = side * 0.5
          h.add(s)
        })
        const backGeo = new THREE.PlaneGeometry(0.82, 0.62, 6, 10)
        const back = new THREE.Mesh(backGeo, hm)
        back.position.set(0, -0.30, -0.30)
        back.rotation.x = 0.10
        h.add(back)

        const bangGeo = new THREE.PlaneGeometry(0.75, 0.24, 8, 4)
        const bang = new THREE.Mesh(bangGeo, hm)
        bang.position.set(0, 0.285, 0.37)
        bang.rotation.x = -0.40
        h.add(bang)
        break
      }

      case 'short': {
        const backGeo = new THREE.PlaneGeometry(0.72, 0.38, 6, 8)
        const back = new THREE.Mesh(backGeo, hm)
        back.position.set(0, -0.10, -0.28)
        back.rotation.x = 0.08
        h.add(back)

        const bangGeo = new THREE.PlaneGeometry(0.72, 0.20, 8, 4)
        const bang = new THREE.Mesh(bangGeo, hm)
        bang.position.set(0, 0.275, 0.36)
        bang.rotation.x = -0.38
        h.add(bang)
        break
      }

      case 'bun': {
        // 번
        const bunGeo = new THREE.SphereGeometry(0.19, 32, 32)
        const bun = new THREE.Mesh(bunGeo, hm)
        bun.position.set(0, 0.54, -0.08)
        bun.scale.set(1.0, 0.80, 0.88)
        h.add(bun)

        // 헤어타이
        const tieGeo = new THREE.TorusGeometry(0.155, 0.020, 8, 32)
        const tieMat = new THREE.MeshStandardMaterial({
          color: darken(cfg.hair_color, 40),
          roughness: 0.6,
        })
        const tie = new THREE.Mesh(tieGeo, tieMat)
        tie.position.set(0, 0.40, -0.05)
        tie.rotation.x = Math.PI / 2
        h.add(tie)

        // 앞머리
        const bangGeo = new THREE.PlaneGeometry(0.74, 0.22, 8, 4)
        const bang = new THREE.Mesh(bangGeo, hm)
        bang.position.set(0, 0.28, 0.37)
        bang.rotation.x = -0.40
        h.add(bang)
        break
      }

      case 'ponytail': {
        // 포니테일
        const tailGeo = new THREE.PlaneGeometry(0.26, 1.10, 4, 16)
        const tail = new THREE.Mesh(tailGeo, hm)
        tail.position.set(0.08, -0.32, -0.35)
        tail.rotation.y = 0.20
        h.add(tail)

        const bangGeo = new THREE.PlaneGeometry(0.76, 0.22, 8, 4)
        const bang = new THREE.Mesh(bangGeo, hm)
        bang.position.set(0, 0.28, 0.37)
        bang.rotation.x = -0.40
        h.add(bang)
        break
      }

      case 'twintail': {
        ;[-1, 1].forEach(side => {
          const tailGeo = new THREE.PlaneGeometry(0.22, 1.0, 4, 14)
          const tail = new THREE.Mesh(tailGeo, hm)
          tail.position.set(side * 0.46, -0.34, -0.05)
          tail.rotation.y = side * -0.22
          h.add(tail)

          const tieGeo = new THREE.TorusGeometry(0.055, 0.014, 8, 16)
          const tieMat = new THREE.MeshStandardMaterial({ color: '#ffb6c1' })
          const tie = new THREE.Mesh(tieGeo, tieMat)
          tie.position.set(side * 0.44, -0.06, -0.05)
          tie.rotation.x = Math.PI / 2
          h.add(tie)
        })

        const bangGeo = new THREE.PlaneGeometry(0.78, 0.24, 8, 4)
        const bang = new THREE.Mesh(bangGeo, hm)
        bang.position.set(0, 0.29, 0.37)
        bang.rotation.x = -0.40
        h.add(bang)
        break
      }
    }

    g.add(h)
  }

  // ── 몸통 빌더 ─────────────────────────────────────────────────────────────
  function buildBody(g: THREE.Group, cfg: AvatarConfig, sm: THREE.ShaderMaterial) {
    const outfitM = new THREE.MeshStandardMaterial({
      color: col(cfg.outfit_color),
      roughness: cfg.outfit_top === 'hoodie' ? 0.88 : 0.52,
      metalness: 0.0,
    })

    switch (cfg.outfit_top) {
      case 'off_shoulder': {
        // 피부 어깨 (노출)
        ;[-1, 1].forEach(side => {
          const shGeo = new THREE.SphereGeometry(0.36, 32, 24)
          const sh = new THREE.Mesh(shGeo, sm.clone())
          sh.position.set(side * 0.50, -0.88, 0.02)
          sh.scale.set(0.72, 0.55, 0.62)
          g.add(sh)
        })
        // 가슴 노출 피부
        const chestGeo = new THREE.SphereGeometry(0.34, 32, 16)
        const chest = new THREE.Mesh(chestGeo, sm.clone())
        chest.position.set(0, -0.82, 0.06)
        chest.scale.set(1.0, 0.42, 0.65)
        g.add(chest)

        // 상체 의상
        const bodyGeo = new THREE.CylinderGeometry(0.38, 0.34, 0.52, 32)
        const body = new THREE.Mesh(bodyGeo, outfitM)
        body.position.set(0, -1.08, 0)
        g.add(body)

        // 러플 네크라인
        const ruffleGeo = new THREE.TorusGeometry(0.30, 0.028, 8, 32)
        const ruffleM = new THREE.MeshStandardMaterial({
          color: darken(cfg.outfit_color, 25),
          roughness: 0.7,
        })
        const ruffle = new THREE.Mesh(ruffleGeo, ruffleM)
        ruffle.position.set(0, -0.84, 0.10)
        ruffle.rotation.x = -0.55
        g.add(ruffle)

        // 보 (리본)
        ;[-1, 1].forEach(side => {
          const bowGeo = new THREE.BoxGeometry(0.06, 0.055, 0.02)
          const bowM = new THREE.MeshStandardMaterial({ color: '#f8f8f8', roughness: 0.5 })
          const bow = new THREE.Mesh(bowGeo, bowM)
          bow.position.set(side * 0.042, -0.84, 0.28)
          bow.rotation.z = side * 0.55
          g.add(bow)
        })
        break
      }

      case 'hoodie': {
        const bodyGeo = new THREE.CylinderGeometry(0.42, 0.40, 0.65, 32)
        const body = new THREE.Mesh(bodyGeo, outfitM)
        body.position.set(0, -1.05, 0)
        g.add(body)

        // 후드
        const hoodGeo = new THREE.SphereGeometry(0.50, 32, 32)
        const hoodM = outfitM.clone()
        const hood = new THREE.Mesh(hoodGeo, hoodM)
        hood.position.set(0, 0.08, -0.20)
        hood.scale.set(1.05, 0.82, 0.78)
        g.add(hood)

        // 캥거루 포켓
        const pocketGeo = new THREE.BoxGeometry(0.28, 0.12, 0.04)
        const pocket = new THREE.Mesh(pocketGeo, hoodM.clone())
        pocket.position.set(0, -1.12, 0.38)
        g.add(pocket)
        break
      }

      case 'uniform': {
        const jacketM = new THREE.MeshStandardMaterial({ color: col(cfg.outfit_color), roughness: 0.58 })
        const bodyGeo = new THREE.CylinderGeometry(0.40, 0.38, 0.65, 32)
        const body = new THREE.Mesh(bodyGeo, jacketM)
        body.position.set(0, -1.05, 0)
        g.add(body)

        // 흰 셔츠
        const shirtM = new THREE.MeshStandardMaterial({ color: '#f8fafc' })
        const shirtGeo = new THREE.BoxGeometry(0.10, 0.52, 0.06)
        const shirt = new THREE.Mesh(shirtGeo, shirtM)
        shirt.position.set(0, -1.05, 0.36)
        g.add(shirt)

        // 빨간 리본
        const ribbonM = new THREE.MeshStandardMaterial({ color: '#dc2626' })
        const ribbonGeo = new THREE.BoxGeometry(0.10, 0.12, 0.04)
        const ribbon = new THREE.Mesh(ribbonGeo, ribbonM)
        ribbon.position.set(0, -0.82, 0.38)
        g.add(ribbon)
        break
      }

      case 'tube': {
        const bodyGeo = new THREE.CylinderGeometry(0.34, 0.36, 0.48, 32)
        const body = new THREE.Mesh(bodyGeo, outfitM)
        body.position.set(0, -1.02, 0)
        g.add(body)
        break
      }

      case 'dress': {
        const topGeo = new THREE.CylinderGeometry(0.33, 0.35, 0.36, 32)
        const top = new THREE.Mesh(topGeo, outfitM)
        top.position.set(0, -0.93, 0)
        g.add(top)

        const skirtGeo = new THREE.CylinderGeometry(0.30, 0.56, 0.44, 32)
        const skirt = new THREE.Mesh(skirtGeo, outfitM.clone())
        skirt.position.set(0, -1.28, 0)
        g.add(skirt)
        break
      }

      default: {
        const bodyGeo = new THREE.CylinderGeometry(0.40, 0.38, 0.60, 32)
        const body = new THREE.Mesh(bodyGeo, outfitM)
        body.position.set(0, -1.04, 0)
        g.add(body)
        break
      }
    }

    // 어깨 (공통)
    ;[-1, 1].forEach(side => {
      const shGeo = new THREE.SphereGeometry(0.20, 16, 16)
      const shM = cfg.outfit_top === 'off_shoulder'
        ? sm.clone()
        : new THREE.MeshStandardMaterial({ color: col(cfg.outfit_color), roughness: 0.55 })
      const sh = new THREE.Mesh(shGeo, shM)
      sh.position.set(side * 0.46, -0.88, 0)
      sh.scale.set(0.8, 0.68, 0.72)
      g.add(sh)
    })
  }

  // ── Three.js 씬 초기화 ────────────────────────────────────────────────────
  useEffect(() => {
    if (!mountRef.current) return

    const scene = new THREE.Scene()
    sceneRef.current = scene

    // 카메라 — 얼굴 클로즈업 (제페토 앱 기본 뷰)
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
    camera.position.set(0, 0.22, 2.4)
    camera.lookAt(0, 0.12, 0)
    camRef.current = camera

    // 렌더러
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    renderer.setSize(size, size)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    rendRef.current = renderer
    mountRef.current.appendChild(renderer.domElement)

    // ── 조명 ──
    // 키라이트 (왼쪽 위 — 따뜻한 백색)
    const key = new THREE.DirectionalLight(0xfff4e8, 2.4)
    key.position.set(-1.2, 2.8, 2.5)
    key.castShadow = true
    scene.add(key)

    // 필라이트 (오른쪽 — 차가운 파랑)
    const fill = new THREE.DirectionalLight(0xc8deff, 0.9)
    fill.position.set(2.0, 0.8, 1.0)
    scene.add(fill)

    // 림라이트 (뒤 — 윤곽)
    const rim = new THREE.DirectionalLight(0xaac8ff, 1.1)
    rim.position.set(0, 1.5, -3)
    scene.add(rim)

    // 앰비언트
    const amb = new THREE.AmbientLight(0xffe8f5, 0.45)
    scene.add(amb)

    // ── 아바타 빌드 ──
    build(scene, config)

    // ── 애니메이션 루프 ──
    let t = 0
    const animate = () => {
      rafRef.current = requestAnimationFrame(animate)
      t += 0.007
      if (autoRotate && groupRef.current) {
        // 자연스러운 살짝 흔들림
        groupRef.current.rotation.y = Math.sin(t) * 0.14
        groupRef.current.rotation.x = Math.sin(t * 0.6) * 0.025
      }
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafRef.current)
      renderer.dispose()
      mountRef.current?.removeChild(renderer.domElement)
    }
  }, [size, showBg])

  // config 변경 시 아바타만 재빌드
  useEffect(() => {
    if (!sceneRef.current) return
    build(sceneRef.current, config)
  }, [config, build])

  useEffect(() => {
    if (!sceneRef.current) return

    if (!showBg) {
      sceneRef.current.background = null
      return
    }

    if (config.bg_type === 'gradient') {
      const cvs = document.createElement('canvas')
      cvs.width = 2
      cvs.height = 512
      const ctx = cvs.getContext('2d')!
      const grad = ctx.createLinearGradient(0, 0, 0, 512)
      grad.addColorStop(0, config.bg_value)
      grad.addColorStop(1, '#ffffff')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 2, 512)
      sceneRef.current.background = new THREE.CanvasTexture(cvs)
    } else {
      sceneRef.current.background = new THREE.Color(config.bg_value)
    }
  }, [config.bg_type, config.bg_value, showBg])

  return (
    <div
      ref={mountRef}
      style={{ width: size, height: size, borderRadius: size * 0.08, overflow: 'hidden', display: 'block' }}
    />
  )
}
