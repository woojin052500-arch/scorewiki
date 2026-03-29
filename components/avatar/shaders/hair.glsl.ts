// shaders/hair.glsl.ts
// Kajiya-Kay 헤어 셰이더
// 실제 헤어 렌더링에 쓰이는 이방성(anisotropic) 반사 모델
// → 제페토처럼 머리카락에 길게 늘어지는 하이라이트 구현

export const hairVertexShader = `
  varying vec3 vNormal;
  varying vec3 vTangent;    // 머리카락 방향 벡터
  varying vec2 vUv;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);

    // Tangent = 머리카락이 자라는 방향 (위→아래)
    // Three.js geometry에 tangent 속성이 있으면 사용, 없으면 추정
    vTangent = normalize(normalMatrix * vec3(0.0, -1.0, 0.0));

    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const hairFragmentShader = `
  uniform vec3 uHairColor;         // 베이스 헤어 컬러
  uniform vec3 uHighlightColor;    // 하이라이트 컬러
  uniform vec3 uLightPos;
  uniform vec3 uLightColor;
  uniform float uShift1;           // 하이라이트1 위치 오프셋
  uniform float uShift2;           // 하이라이트2 위치 오프셋
  uniform float uSpecPower1;       // 하이라이트1 날카로움
  uniform float uSpecPower2;       // 하이라이트2 날카로움

  varying vec3 vNormal;
  varying vec3 vTangent;
  varying vec2 vUv;
  varying vec3 vWorldPosition;

  // Kajiya-Kay 이방성 스페큘러
  // T: 탄젠트(머리카락 방향), L: 라이트 방향, V: 뷰 방향
  float KajiyaKay(vec3 T, vec3 L, vec3 V, float power) {
    float TdotL = dot(T, L);
    float TdotV = dot(T, V);
    float sinTL = sqrt(max(0.0, 1.0 - TdotL * TdotL));
    float sinTV = sqrt(max(0.0, 1.0 - TdotV * TdotV));
    return pow(max(0.0, sinTL * sinTV - TdotL * TdotV), power);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 T = normalize(vTangent);
    vec3 L = normalize(uLightPos - vWorldPosition);
    vec3 V = normalize(cameraPosition - vWorldPosition);

    // ── 하이라이트 위치 오프셋 (UV 기반으로 위치 이동) ──
    // vUv.y 기준으로 쉬프트 → 머리카락 길이 방향으로 하이라이트가 이동
    vec3 T1 = normalize(T + vNormal * uShift1);
    vec3 T2 = normalize(T + vNormal * uShift2);

    // ── Diffuse ──
    float NdotL = max(dot(N, L), 0.2); // 0.2 = 최소 앰비언트
    vec3 diffuse = uHairColor * uLightColor * NdotL;

    // ── 1차 하이라이트 (좁고 선명 — 주 반사) ──
    float spec1 = KajiyaKay(T1, L, V, uSpecPower1);
    vec3 highlight1 = uHighlightColor * spec1 * 0.8;

    // ── 2차 하이라이트 (넓고 부드러움 — 확산 반사) ──
    // 헤어 컬러와 혼합해서 자연스럽게
    float spec2 = KajiyaKay(T2, L, V, uSpecPower2);
    vec3 highlight2 = mix(uHairColor, uHighlightColor, 0.6) * spec2 * 0.5;

    // ── 림라이트 (헤어 윤곽) ──
    float rim = pow(1.0 - max(dot(N, V), 0.0), 4.0);
    vec3 rimContrib = uHighlightColor * rim * 0.25;

    // ── 루트(뿌리) 어둡게 ──
    // UV Y값이 0에 가까울수록(뿌리) 더 어둡게
    float rootDarken = mix(0.7, 1.0, vUv.y);

    vec3 color = (diffuse + highlight1 + highlight2 + rimContrib) * rootDarken;

    gl_FragColor = vec4(color, 1.0);
  }
`
