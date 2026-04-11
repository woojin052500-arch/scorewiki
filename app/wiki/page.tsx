export default function MaintenancePage() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#f9fafb',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif",
    }}>
      <div style={{ maxWidth: '460px', width: '100%' }}>

        {/* 로고 */}
        <div style={{ fontSize: '22px', fontWeight: 900, color: '#1a1c2e',
          marginBottom: '28px', letterSpacing: '-0.5px', textAlign: 'center' }}>
          Score<span style={{ color: '#6366f1' }}>Wiki</span>
        </div>

        {/* 경고 카드 */}
        <div style={{ background: '#fff1f2', border: '1.5px solid #fecdd3',
          borderRadius: '16px', padding: '20px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <span style={{ fontSize: '24px' }}>🚨</span>
            <div style={{ fontSize: '17px', fontWeight: 900, color: '#be123c' }}>
              보안 침해 사고 공지
            </div>
          </div>
          <div style={{ fontSize: '13px', color: '#9f1239', lineHeight: 1.9, fontWeight: 600 }}>
            ScoreWiki 서비스가 외부 공격으로 인해<br />
            보안 침해가 발생했습니다.
          </div>
        </div>

        {/* 피해 내용 */}
        <div style={{ background: '#fff', border: '1px solid #e5e7eb',
          borderRadius: '16px', padding: '20px', marginBottom: '16px' }}>
          <div style={{ fontSize: '13px', fontWeight: 800, color: '#111827',
            marginBottom: '14px' }}>📋 확인된 피해 내용</div>
          {[
            { icon: '⚠️', text: 'DB 데이터 무단 접근이 확인됐습니다.' },
            { icon: '⚠️', text: '관리자 권한이 탈취됐습니다.' },
            { icon: '⚠️', text: '회원 정보(닉네임, 이메일)가 노출됐을 수 있습니다.' },
            { icon: '✅', text: '비밀번호는 Supabase Auth에서 암호화 저장되어 직접 노출되지 않았습니다.' },
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '10px',
              fontSize: '13px', color: '#374151', lineHeight: 1.7 }}>
              <span style={{ flexShrink: 0 }}>{item.icon}</span>
              <span>{item.text}</span>
            </div>
          ))}
        </div>

        {/* 조치 내용 */}
        <div style={{ background: '#fff', border: '1px solid #e5e7eb',
          borderRadius: '16px', padding: '20px', marginBottom: '16px' }}>
          <div style={{ fontSize: '13px', fontWeight: 800, color: '#111827',
            marginBottom: '14px' }}>🔧 현재 진행 중인 조치</div>
          {[
            '서비스 전면 중단 및 DB 접근 차단',
            '관리자 계정 및 API 키 전체 교체',
            '보안 취약점 전수 점검 및 패치',
            '피해 범위 추가 조사 중',
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '8px',
              fontSize: '13px', color: '#374151', lineHeight: 1.7 }}>
              <span style={{ color: '#6366f1', fontWeight: 700, flexShrink: 0 }}>·</span>
              <span>{item}</span>
            </div>
          ))}
        </div>

        {/* 이용자 권고 */}
        <div style={{ background: '#fffbeb', border: '1px solid #fde68a',
          borderRadius: '16px', padding: '16px', marginBottom: '16px' }}>
          <div style={{ fontSize: '13px', fontWeight: 800, color: '#92400e', marginBottom: '10px' }}>
            💡 이용자 권고사항
          </div>
          <div style={{ fontSize: '13px', color: '#78350f', lineHeight: 1.9 }}>
            ScoreWiki와 동일한 비밀번호를 타 사이트에서 사용 중이라면
            <b> 즉시 변경</b>해 주시기 바랍니다.<br />
            추가 피해 발생 시 아래 이메일로 제보해 주세요.
          </div>
        </div>

        {/* 사과 + 연락처 */}
        <div style={{ background: '#fff', border: '1px solid #e5e7eb',
          borderRadius: '16px', padding: '20px', marginBottom: '20px',
          textAlign: 'center' }}>
          <div style={{ fontSize: '13px', color: '#6b7280', lineHeight: 1.9, marginBottom: '16px' }}>
            이용자분들께 큰 불편과 불안을 드려 진심으로 사과드립니다.<br />
            보안 강화 후 빠른 시일 내에 서비스를 재개하겠습니다.
          </div>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="mailto:woojin052501@gmail.com"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px',
                height: '40px', padding: '0 16px', borderRadius: '10px',
                background: '#1a1c2e', color: '#fff', fontSize: '12px', fontWeight: 700,
                textDecoration: 'none' }}>
              ✉️ 이메일 문의
            </a>
            <a href="https://open.kakao.com/o/gJkgcDni" target="_blank" rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px',
                height: '40px', padding: '0 16px', borderRadius: '10px',
                background: '#FEE500', color: '#3C1E1E', fontSize: '12px', fontWeight: 700,
                textDecoration: 'none' }}>
              💬 카카오톡 문의
            </a>
          </div>
        </div>

        <div style={{ textAlign: 'center', fontSize: '11px', color: '#d1d5db', lineHeight: 1.8 }}>
          공지 일시: {new Date().toLocaleDateString('ko-KR', {
            year: 'numeric', month: 'long', day: 'numeric'
          })}<br />
          ScoreWiki · WJedulab · 대표 염우진
        </div>
      </div>
    </div>
  )
}
