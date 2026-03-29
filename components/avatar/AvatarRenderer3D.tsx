'use client'
/**
 * AvatarRenderer3D.tsx
 * Three.js + 커스텀 셰이더로 제페토급 3D 아바타 렌더링
 *
 * 의존성 설치 필요:
 *   npm install three @types/three
 *
 * 동작 원리:
 * 1. useEffect에서 Three.js Scene 생성
 * 2. 각 신체 부위를 Geometry + ShaderMaterial로 구성
 * 3. AvatarConfig 변경 시 uniforms(셰이더 파라미터) 업데이트
 * 4. 부드러운 회전 애니메이션 (requestAnimationFrame)
 * 5. 컴포넌트 언마운트 시 WebGL 리소스 전부 정리
 */

import { useEffect, useRef, useCallback } from 'react'
import * as THREE from 'three'
import { AvatarConfig } from './AvatarConfig'
import { skinVertexShader, skinFragmentShader } from './shaders/skin.glsl'
import { hairVertexShader, hairFragmentShader } from './shaders/hair.glsl'

// ── hex 문자열 → THREE.Color ──────────────────────────────────────────────
function toColor(hex: string): THREE.Color {
  return new THREE.Color(hex)
}

// ── hex 문자열 → vec3 uniform용 object ────────────────────────────────────
function toVec3(hex: string): THREE.Vector3 {
  const c = new THREE.Color(hex)
  return new THREE.Vector3(c.r, c.g, c.b)
}

// ── 피부 ShaderMaterial 생성 ───────────────────────────────────────────────
function createSkinMaterial(config: AvatarConfig): THREE.ShaderMaterial {
  const skin = toVec3(config.skin_color)
  // 피하산란 컬러: 피부색보다 약간 더 핑크/따뜻하게
  const sssColor = new THREE.Vector3(
    Math.min(skin.x * 1.3, 1),
    skin.y * 0.85,
    skin.z * 0.75
  )

  return new THREE.ShaderMaterial({
    vertexShader: skinVertexShader,
    fragmentShader: skinFragmentShader,
    uniforms: {
      uSkinColor:   { value: skin },
      uLightPos:    { value: new THREE.Vector3(2, 4, 3) },
      uLightColor:  { value: new THREE.Vector3(1.0, 0.97, 0.92) }, // 약간 따뜻한 백색광
      uRimColor:    { value: new THREE.Vector3(0.7, 0.85, 1.0) },  // 차가운 림라이트
      uSSSStrength: { value: 0.45 },
      uSSSColor:    { value: sssColor },
      uShininess:   { value: 28.0 },
    },
  })
}

// ── 머리카락 ShaderMaterial 생성 ──────────────────────────────────────────
function createHairMaterial(config: AvatarConfig): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: hairVertexShader,
    fragmentShader: hairFragmentShader,
    uniforms: {
      uHairColor:      { value: toVec3(config.hair_color) },
      uHighlightColor: { value: toVec3(config.hair_highlight) },
      uLightPos:       { value: new THREE.Vector3(2, 4, 3) },
      uLightColor:     { value: new THREE.Vector3(1.0, 0.97, 0.92) },
      uShift1:         { value: 0.08 },   // 1차 하이라이트 오프셋
      uShift2:         { value: -0.06 },  // 2차 하이라이트 오프셋
      uSpecPower1:     { value: 80.0 },   // 선명한 하이라이트
      uSpecPower2:     { value: 18.0 },   // 넓은 하이라이트
    },
    side: THREE.DoubleSide, // 머리카락 안쪽도 렌더링
  })
}

// ── 눈 재질 (반짝이는 눈동자) ─────────────────────────────────────────────
function createEyeMaterial(config: AvatarConfig): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(config.eye_color),
    roughness: 0.1,
    metalness: 0.0,
    clearcoat: 1.0,           // 눈동자 위 투명 레이어 (유리 같은 광택)
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.2,
  })
}

// ── 입술 재질 ─────────────────────────────────────────────────────────────
function createLipMaterial(config: AvatarConfig): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(config.lip_color),
    roughness: 0.25,
    metalness: 0.0,
    clearcoat: 0.6,           // 립글로스 효과
    clearcoatRoughness: 0.1,
    sheen: 0.4,               // 벨벳/새틴 느낌
    sheenColor: new THREE.Color(config.lip_color).lerp(new THREE.Color('#fff'), 0.3),
  })
}

// ── 의상 재질 ─────────────────────────────────────────────────────────────
function createOutfitMaterial(config: AvatarConfig): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(config.outfit_color),
    roughness: config.outfit_top === 'hoodie' ? 0.85 : 0.5,
    metalness: 0.0,
  })
}

// ════════════════════════════════════════════════════════════════════════════
//  메인 컴포넌트
// ════════════════════════════════════════════════════════════════════════════

interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
  autoRotate?: boolean // 자동 회전 여부
}

export default function AvatarRenderer3D({
  config,
  size = 320,
  showBg = true,
  autoRotate = true,
}: Props) {
  const mountRef = useRef<HTMLDivElement>(null)

  // Three.js 핵심 객체들을 ref로 보관 (리렌더링에도 유지)
  const sceneRef    = useRef<THREE.Scene | null>(null)
  const cameraRef   = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const avatarRef   = useRef<THREE.Group | null>(null)
  const rafRef      = useRef<number>(0)

  // ── 아바타 메시 생성 ────────────────────────────────────────────────────
  const buildAvatar = useCallback((scene: THREE.Scene, cfg: AvatarConfig) => {
    // 기존 아바타 제거
    if (avatarRef.current) {
      scene.remove(avatarRef.current)
      avatarRef.current.traverse(obj => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose()
          if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose())
          else obj.material.dispose()
        }
      })
    }

    const avatar = new THREE.Group()
    const skinMat = createSkinMaterial(cfg)
    const hairMat = createHairMaterial(cfg)

    // ── 얼굴 (Face) ────────────────────────────────────────────────────────
    // SphereGeometry를 타원형으로 스케일해서 얼굴 모양 표현
    const faceGeo = new THREE.SphereGeometry(0.5, 64, 64)
    const face = new THREE.Mesh(faceGeo, skinMat)
    // 얼굴형별 스케일 조정
    if (cfg.face_shape === 'oval') {
      face.scale.set(1.0, 1.22, 0.92)
    } else if (cfg.face_shape === 'heart') {
      face.scale.set(1.05, 1.15, 0.90)
    } else { // round
      face.scale.set(1.08, 1.05, 0.94)
    }
    avatar.add(face)

    // ── 눈 흰자 (Sclera) ──────────────────────────────────────────────────
    const scleraMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.08,
      clearcoat: 0.8,
      clearcoatRoughness: 0.05,
    })
    const scleraGeo = new THREE.SphereGeometry(0.095, 32, 32)

    const scleraL = new THREE.Mesh(scleraGeo, scleraMat)
    scleraL.position.set(-0.17, 0.06, 0.44)
    scleraL.scale.set(1, 0.78, 0.5)
    avatar.add(scleraL)

    const scleraR = new THREE.Mesh(scleraGeo, scleraMat)
    scleraR.position.set(0.17, 0.06, 0.44)
    scleraR.scale.set(1, 0.78, 0.5)
    avatar.add(scleraR)

    // ── 홍채 + 동공 ───────────────────────────────────────────────────────
    const irisGeo = new THREE.CircleGeometry(0.055, 32)
    const eyeMat = createEyeMaterial(cfg)

    const irisL = new THREE.Mesh(irisGeo, eyeMat)
    irisL.position.set(-0.17, 0.06, 0.483)
    avatar.add(irisL)

    const irisR = new THREE.Mesh(irisGeo, eyeMat)
    irisR.position.set(0.17, 0.06, 0.483)
    avatar.add(irisR)

    // 동공 (검정 원)
    const pupilGeo = new THREE.CircleGeometry(0.028, 32)
    const pupilMat = new THREE.MeshBasicMaterial({ color: '#050208' })

    const pupilL = new THREE.Mesh(pupilGeo, pupilMat)
    pupilL.position.set(-0.17, 0.06, 0.485)
    avatar.add(pupilL)

    const pupilR = new THREE.Mesh(pupilGeo, pupilMat)
    pupilR.position.set(0.17, 0.06, 0.485)
    avatar.add(pupilR)

    // 눈 하이라이트 (흰 점 — 생동감)
    const sparkGeo = new THREE.CircleGeometry(0.012, 16)
    const sparkMat = new THREE.MeshBasicMaterial({ color: '#ffffff' })

    ;[[-0.155, 0.082, 0.487], [0.185, 0.082, 0.487]].forEach(([x, y, z]) => {
      const spark = new THREE.Mesh(sparkGeo, sparkMat)
      spark.position.set(x, y, z)
      avatar.add(spark)
    })

    // ── 속눈썹 (위 눈꺼풀 라인) ───────────────────────────────────────────
    // 얇은 타원 Torus로 눈꺼풀 표현
    const lashGeo = new THREE.TorusGeometry(0.075, 0.008, 8, 32, Math.PI)
    const lashMat = new THREE.MeshBasicMaterial({ color: '#0d0510' })

    const lashL = new THREE.Mesh(lashGeo, lashMat)
    lashL.position.set(-0.17, 0.06, 0.482)
    lashL.rotation.z = Math.PI
    lashL.scale.set(1, 0.72, 1)
    avatar.add(lashL)

    const lashR = new THREE.Mesh(lashGeo, lashMat)
    lashR.position.set(0.17, 0.06, 0.482)
    lashR.rotation.z = Math.PI
    lashR.scale.set(1, 0.72, 1)
    avatar.add(lashR)

    // ── 눈썹 ──────────────────────────────────────────────────────────────
    const browColor = new THREE.Color(cfg.hair_color).multiplyScalar(0.7)
    const browMat = new THREE.MeshBasicMaterial({ color: browColor })
    const browGeo = new THREE.BoxGeometry(0.16, 0.018, 0.01)

    const makeBrow = (x: number) => {
      const brow = new THREE.Mesh(browGeo, browMat)
      brow.position.set(x, 0.165, 0.46)
      // 눈썹 스타일별 각도
      if (cfg.eyebrow_style === 'arch') {
        brow.rotation.z = x < 0 ? 0.18 : -0.18
      } else if (cfg.eyebrow_style === 'thick') {
        brow.scale.y = 1.6
      } else if (cfg.eyebrow_style === 'thin') {
        brow.scale.y = 0.6
      }
      return brow
    }
    avatar.add(makeBrow(-0.17))
    avatar.add(makeBrow(0.17))

    // ── 코 ────────────────────────────────────────────────────────────────
    // 콧날 (얇은 실린더 2개)
    const noseSkinMat = skinMat.clone()
    const noseGeo = new THREE.SphereGeometry(0.028, 16, 16)
    const noseTip = new THREE.Mesh(noseGeo, noseSkinMat)
    noseTip.position.set(0, -0.05, 0.5)
    noseTip.scale.set(1.4, 0.8, 0.7)
    avatar.add(noseTip)

    // ── 입술 ──────────────────────────────────────────────────────────────
    const lipMat = createLipMaterial(cfg)

    // 윗입술
    const upperLipGeo = new THREE.SphereGeometry(0.11, 32, 32)
    const upperLip = new THREE.Mesh(upperLipGeo, lipMat)
    upperLip.position.set(0, -0.175, 0.455)
    upperLip.scale.set(1, 0.42, 0.35)
    avatar.add(upperLip)

    // 아랫입술 (더 통통하게)
    const lowerLipGeo = new THREE.SphereGeometry(0.12, 32, 32)
    const lowerLip = new THREE.Mesh(lowerLipGeo, lipMat)
    lowerLip.position.set(0, -0.215, 0.455)
    lowerLip.scale.set(1, 0.48, 0.38)
    avatar.add(lowerLip)

    // ── 볼터치 (Blush) — 반투명 분홍 타원 ────────────────────────────────
    const blushColor = new THREE.Color(cfg.blush_color)
    const blushMat = new THREE.MeshBasicMaterial({
      color: blushColor,
      transparent: true,
      opacity: 0.28,
    })
    const blushGeo = new THREE.CircleGeometry(0.1, 32)

    const blushL = new THREE.Mesh(blushGeo, blushMat)
    blushL.position.set(-0.28, 0.0, 0.425)
    blushL.scale.set(0.9, 0.65, 1)
    avatar.add(blushL)

    const blushR = new THREE.Mesh(blushGeo, blushMat)
    blushR.position.set(0.28, 0.0, 0.425)
    blushR.scale.set(0.9, 0.65, 1)
    avatar.add(blushR)

    // ── 목 ────────────────────────────────────────────────────────────────
    const neckGeo = new THREE.CylinderGeometry(0.16, 0.18, 0.35, 32)
    const neck = new THREE.Mesh(neckGeo, skinMat.clone())
    neck.position.set(0, -0.75, 0)
    avatar.add(neck)

    // ── 머리카락 ──────────────────────────────────────────────────────────
    buildHair(avatar, cfg, hairMat)

    // ── 몸통 / 의상 ────────────────────────────────────────────────────────
    buildBody(avatar, cfg)

    // 전체 아바타 위치 조정 (카메라 뷰에 맞게)
    avatar.position.set(0, 0.15, 0)

    scene.add(avatar)
    avatarRef.current = avatar
  }, [])

  // ── 머리카락 빌더 ─────────────────────────────────────────────────────────
  function buildHair(
    avatar: THREE.Group,
    cfg: AvatarConfig,
    hairMat: THREE.ShaderMaterial
  ) {
    const hairGroup = new THREE.Group()

    // 공통: 두피/크라운 (모든 헤어스타일 공유)
    const crownGeo = new THREE.SphereGeometry(0.505, 48, 48)
    const crown = new THREE.Mesh(crownGeo, hairMat)
    crown.scale.set(1.02, 1.05, 1.0)
    crown.position.set(0, 0.05, -0.02)
    hairGroup.add(crown)

    switch (cfg.hair_style) {
      case 'long':
      case 'wavy': {
        // 긴 머리 — 좌우 판넬
        const longGeo = new THREE.PlaneGeometry(0.35, 1.4, 4, 16)
        // 웨이비는 약간 구불구불하게 변형
        if (cfg.hair_style === 'wavy') {
          const pos = longGeo.attributes.position
          for (let i = 0; i < pos.count; i++) {
            const y = pos.getY(i)
            pos.setX(i, pos.getX(i) + Math.sin(y * 3.5) * 0.04)
          }
          longGeo.attributes.position.needsUpdate = true
        }

        const longL = new THREE.Mesh(longGeo, hairMat)
        longL.position.set(-0.52, -0.5, 0.0)
        hairGroup.add(longL)

        const longR = new THREE.Mesh(longGeo, hairMat)
        longR.position.set(0.52, -0.5, 0.0)
        hairGroup.add(longR)

        // 앞머리 (뱅)
        const bangGeo = new THREE.PlaneGeometry(0.85, 0.28, 8, 4)
        const bang = new THREE.Mesh(bangGeo, hairMat)
        bang.position.set(0, 0.28, 0.48)
        bang.rotation.x = -0.35
        hairGroup.add(bang)
        break
      }

      case 'bob': {
        const bobGeo = new THREE.SphereGeometry(0.52, 32, 32)
        const bob = new THREE.Mesh(bobGeo, hairMat)
        bob.scale.set(1.04, 0.72, 1.0)
        bob.position.set(0, -0.28, 0)
        hairGroup.add(bob)

        const bangGeo = new THREE.PlaneGeometry(0.82, 0.22, 8, 4)
        const bang = new THREE.Mesh(bangGeo, hairMat)
        bang.position.set(0, 0.26, 0.48)
        bang.rotation.x = -0.3
        hairGroup.add(bang)
        break
      }

      case 'short': {
        const bangGeo = new THREE.PlaneGeometry(0.78, 0.2, 8, 4)
        const bang = new THREE.Mesh(bangGeo, hairMat)
        bang.position.set(0, 0.24, 0.47)
        bang.rotation.x = -0.3
        hairGroup.add(bang)
        break
      }

      case 'bun': {
        // 머리 위 번
        const bunGeo = new THREE.SphereGeometry(0.22, 32, 32)
        const bun = new THREE.Mesh(bunGeo, hairMat)
        bun.position.set(0, 0.62, -0.05)
        bun.scale.set(1, 0.78, 0.9)
        hairGroup.add(bun)

        // 헤어타이
        const tieGeo = new THREE.TorusGeometry(0.18, 0.025, 8, 32)
        const tieMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(cfg.hair_color).multiplyScalar(0.5),
        })
        const tie = new THREE.Mesh(tieGeo, tieMat)
        tie.position.set(0, 0.45, -0.02)
        tie.rotation.x = Math.PI / 2
        hairGroup.add(tie)
        break
      }

      case 'ponytail': {
        // 포니테일 패널 (오른쪽으로 흘러내림)
        const tailGeo = new THREE.PlaneGeometry(0.28, 1.1, 4, 12)
        const tail = new THREE.Mesh(tailGeo, hairMat)
        tail.position.set(0.1, -0.35, -0.35)
        tail.rotation.y = 0.3
        hairGroup.add(tail)

        const bangGeo = new THREE.PlaneGeometry(0.8, 0.22, 8, 4)
        const bang = new THREE.Mesh(bangGeo, hairMat)
        bang.position.set(0, 0.25, 0.47)
        bang.rotation.x = -0.3
        hairGroup.add(bang)
        break
      }

      case 'twintail': {
        // 양쪽 트윈테일
        ;[-1, 1].forEach(side => {
          const tailGeo = new THREE.PlaneGeometry(0.22, 1.0, 4, 12)
          const tail = new THREE.Mesh(tailGeo, hairMat)
          tail.position.set(side * 0.54, -0.38, 0.0)
          tail.rotation.y = side * -0.2
          hairGroup.add(tail)

          // 묶음 (고무줄)
          const tieGeo = new THREE.TorusGeometry(0.06, 0.015, 8, 16)
          const tieMat = new THREE.MeshStandardMaterial({ color: '#ffb6c1' })
          const tie = new THREE.Mesh(tieGeo, tieMat)
          tie.position.set(side * 0.52, -0.08, -0.02)
          tie.rotation.x = Math.PI / 2
          hairGroup.add(tie)
        })

        const bangGeo = new THREE.PlaneGeometry(0.82, 0.24, 8, 4)
        const bang = new THREE.Mesh(bangGeo, hairMat)
        bang.position.set(0, 0.26, 0.47)
        bang.rotation.x = -0.32
        hairGroup.add(bang)
        break
      }
    }

    avatar.add(hairGroup)
  }

  // ── 몸통 빌더 ─────────────────────────────────────────────────────────────
  function buildBody(avatar: THREE.Group, cfg: AvatarConfig) {
    const outfitMat = createOutfitMaterial(cfg)
    const skinMat2 = createSkinMaterial(cfg)

    switch (cfg.outfit_top) {
      case 'off_shoulder': {
        // 어깨 노출 — 피부 어깨 + 상체 의상
        const shoulderGeo = new THREE.SphereGeometry(0.42, 32, 32)
        ;[-1, 1].forEach(side => {
          const shoulder = new THREE.Mesh(shoulderGeo, skinMat2)
          shoulder.position.set(side * 0.58, -0.98, 0)
          shoulder.scale.set(0.7, 0.55, 0.65)
          avatar.add(shoulder)
        })
        // 상체 (의상)
        const bodyGeo = new THREE.CylinderGeometry(0.42, 0.38, 0.55, 32)
        const body = new THREE.Mesh(bodyGeo, outfitMat)
        body.position.set(0, -1.18, 0)
        avatar.add(body)

        // 가슴 노출 피부 (상체 상단)
        const chestGeo = new THREE.SphereGeometry(0.38, 32, 16)
        const chest = new THREE.Mesh(chestGeo, skinMat2)
        chest.position.set(0, -0.92, 0.05)
        chest.scale.set(1, 0.45, 0.7)
        avatar.add(chest)
        break
      }

      case 'hoodie': {
        const bodyGeo = new THREE.CylinderGeometry(0.46, 0.44, 0.7, 32)
        const body = new THREE.Mesh(bodyGeo, outfitMat)
        body.position.set(0, -1.12, 0)
        avatar.add(body)

        // 후드 (뒤통수 덮음)
        const hoodGeo = new THREE.SphereGeometry(0.54, 32, 32)
        const hoodMat = outfitMat.clone()
        const hood = new THREE.Mesh(hoodGeo, hoodMat)
        hood.position.set(0, 0.1, -0.18)
        hood.scale.set(1.05, 0.85, 0.8)
        avatar.add(hood)
        break
      }

      case 'uniform': {
        // 교복 재킷
        const jacketMat = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.6 })
        const bodyGeo = new THREE.CylinderGeometry(0.44, 0.42, 0.7, 32)
        const body = new THREE.Mesh(bodyGeo, jacketMat)
        body.position.set(0, -1.12, 0)
        avatar.add(body)

        // 흰 셔츠 라인
        const shirtMat = new THREE.MeshStandardMaterial({ color: '#f8fafc' })
        const shirtGeo = new THREE.BoxGeometry(0.12, 0.55, 0.06)
        const shirt = new THREE.Mesh(shirtGeo, shirtMat)
        shirt.position.set(0, -1.12, 0.4)
        avatar.add(shirt)

        // 빨간 리본
        const ribbonMat = new THREE.MeshStandardMaterial({ color: '#dc2626' })
        const ribbonGeo = new THREE.BoxGeometry(0.12, 0.14, 0.04)
        const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat)
        ribbon.position.set(0, -0.88, 0.42)
        avatar.add(ribbon)
        break
      }

      default: {
        // basic / tube / dress
        const bodyGeo = new THREE.CylinderGeometry(0.42, 0.4, 0.65, 32)
        const body = new THREE.Mesh(bodyGeo, outfitMat)
        body.position.set(0, -1.12, 0)
        avatar.add(body)
        break
      }
    }
  }

  // ── Three.js 초기화 (마운트 시 1회) ─────────────────────────────────────
  useEffect(() => {
    if (!mountRef.current) return

    // Scene
    const scene = new THREE.Scene()
    sceneRef.current = scene

    // Camera (원근 카메라, 얼굴 클로즈업)
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
    camera.position.set(0, 0.15, 2.6)
    camera.lookAt(0, 0.1, 0)
    cameraRef.current = camera

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,         // 투명 배경 지원
      powerPreference: 'high-performance',
    })
    renderer.setSize(size, size)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)) // 레티나 지원
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping  // 영화적 색조
    renderer.toneMappingExposure = 1.1
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    rendererRef.current = renderer

    mountRef.current.appendChild(renderer.domElement)

    // ── 조명 설정 ──────────────────────────────────────────────────────────

    // 주광 (키라이트) — 약간 위, 왼쪽에서 따뜻한 백색
    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.2)
    keyLight.position.set(-1.5, 3, 3)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.width = 1024
    keyLight.shadow.mapSize.height = 1024
    scene.add(keyLight)

    // 필라이트 — 오른쪽에서 차가운 파란빛 (그림자 완화)
    const fillLight = new THREE.DirectionalLight(0xd0e8ff, 0.8)
    fillLight.position.set(2, 1, 1)
    scene.add(fillLight)

    // 림라이트 — 뒤에서 윤곽선 강조
    const rimLight = new THREE.DirectionalLight(0xb0d0ff, 1.0)
    rimLight.position.set(0, 1, -3)
    scene.add(rimLight)

    // 앰비언트 (전체 기본 밝기)
    const ambient = new THREE.AmbientLight(0xfff0f5, 0.4)
    scene.add(ambient)

    // ── 배경 ───────────────────────────────────────────────────────────────
    if (showBg) {
      if (config.bg_type === 'gradient') {
        // 배경 그라디언트 캔버스 텍스처 생성
        const canvas = document.createElement('canvas')
        canvas.width = 2
        canvas.height = 256
        const ctx = canvas.getContext('2d')!
        const gradient = ctx.createLinearGradient(0, 0, 0, 256)
        gradient.addColorStop(0, config.bg_value)
        gradient.addColorStop(1, '#ffffff')
        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, 2, 256)
        const tex = new THREE.CanvasTexture(canvas)
        scene.background = tex
      } else {
        scene.background = new THREE.Color(config.bg_value)
      }
    }

    // ── 아바타 생성 ────────────────────────────────────────────────────────
    buildAvatar(scene, config)

    // ── 애니메이션 루프 ────────────────────────────────────────────────────
    let t = 0
    const animate = () => {
      rafRef.current = requestAnimationFrame(animate)
      t += 0.008

      if (autoRotate && avatarRef.current) {
        // 부드러운 좌우 흔들림 (제페토 스타일)
        avatarRef.current.rotation.y = Math.sin(t) * 0.18
        avatarRef.current.rotation.x = Math.sin(t * 0.5) * 0.03
      }

      renderer.render(scene, camera)
    }
    animate()

    // ── 클린업 ─────────────────────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(rafRef.current)
      renderer.dispose()
      if (mountRef.current) {
        mountRef.current.removeChild(renderer.domElement)
      }
    }
  }, [size, showBg]) // size/showBg 변경 시 재초기화

  // ── config 변경 시 아바타만 재빌드 (씬 재생성 없이) ────────────────────
  useEffect(() => {
    if (!sceneRef.current) return
    buildAvatar(sceneRef.current, config)
  }, [config, buildAvatar])

  return (
    <div
      ref={mountRef}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.08,
        overflow: 'hidden',
        display: 'block',
      }}
    />
  )
}
