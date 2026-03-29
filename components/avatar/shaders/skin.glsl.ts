// shaders/skin.glsl.ts
// Subsurface Scattering(SSS) 피부 셰이더
// 빛이 피부 안쪽에서 산란되는 효과 → 제페토급 리얼 피부

export const skinVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;

    // 월드 좌표 (빛 계산에 사용)
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const skinFragmentShader = `
  uniform vec3 uSkinColor;       // 피부 베이스 컬러
  uniform vec3 uLightPos;        // 주광 위치
  uniform vec3 uLightColor;      // 주광 컬러
  uniform vec3 uRimColor;        // 림라이트 컬러 (윤곽선 빛)
  uniform float uSSSStrength;    // 피하산란 강도 (0~1)
  uniform vec3 uSSSColor;        // 피하산란 컬러 (보통 핑크/오렌지)
  uniform float uShininess;      // 반짝임 강도

  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;
  varying vec3 vWorldPosition;

  void main() {
    vec3 N = normalize(vNormal);

    // ── 주광 방향 ──
    vec3 L = normalize(uLightPos - vWorldPosition);

    // ── 카메라 방향 (Three.js에서 카메라는 항상 +Z) ──
    vec3 V = normalize(cameraPosition - vWorldPosition);

    // ── Diffuse (램버트) ──
    float NdotL = max(dot(N, L), 0.0);

    // ── Specular (블린-퐁) — 피부의 은은한 광택 ──
    vec3 H = normalize(L + V);
    float NdotH = max(dot(N, H), 0.0);
    float spec = pow(NdotH, uShininess) * 0.3;

    // ── SSS (피하산란) — 빛이 피부를 통과하는 느낌 ──
    // 빛 반대편(그림자쪽)에서도 약하게 핑크빛이 새어나옴
    float sss = pow(max(0.0, dot(-L, V)), 3.0) * uSSSStrength;
    vec3 sssContrib = uSSSColor * sss;

    // ── 림라이트 — 윤곽선에 은은한 빛 ──
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.5);
    vec3 rimContrib = uRimColor * rim * 0.4;

    // ── 앰비언트 (전체 기본 밝기) ──
    vec3 ambient = uSkinColor * 0.35;

    // ── 최종 합산 ──
    vec3 diffuse = uSkinColor * uLightColor * NdotL;
    vec3 color = ambient + diffuse + vec3(spec) + sssContrib + rimContrib;

    // ── 피부 톤 보정 (약간 따뜻하게) ──
    color.r = min(color.r * 1.05, 1.0);

    gl_FragColor = vec4(color, 1.0);
  }
`
