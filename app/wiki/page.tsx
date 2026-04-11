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
        <div style={{ fontSize: '20px', fontWeight: 900, color: '#1a1c2e',
          marginBottom: '32px', letterSpacing: '-0.5px', textAlign: 'center' }}>
          Score<span style={{ color: '#6366f1' }}>Wiki</span>
        </div>

        {/* 제목 */}
        <div style={{ background: '#fff', border: '1.5px solid #e5e7eb',
          borderRadius: '16px', padding: '24px', marginBottom: '12px' }}>
          <div style={{ fontSize: '18px', fontWeight: 900, color: '#111827',
            marginBottom: '10px', letterSpacing: '-0.3px' }}>
            보안 침해 사고 공지
          </div>
          <div style={{ fontSize: '13px', color: '#6b7280', lineHeight: 1.9 }}>
            안녕하세요, ScoreWiki 운영자 염우진입니다.<br />
            외부 공격으로 인한 보안 침해 사고가 발생하여 공지드립니다.
          </div>
        </div>

        {/* 피해 내용 */}
        <div style={{ background: '#fff', border: '1px solid #e5e7eb',
          borderRadius: '16px', padding: '20px', marginBottom: '12px' }}>
          <div style={{ fontSize: '12px', fontWeight: 800, color: '#6b7280',
            letterSpacing: '0.5px', marginBottom: '14px' }}>확인된 피해 내용</div>
          {[
            { label: 'DB 데이터 무단 접근이 확인됐습니다.' },
            { label: '관리자 권한이 탈취됐습니다.' },
            { label: '회원 정보(닉네임, 이메일)가 노출됐을 수 있습니다.' },
            { label: '비밀번호는 암호화 저장되어 직접 노출되지 않았습니다.', safe: true },
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '10px',
              paddingBottom: '10px',
              borderBottom: i < 3 ? '1px solid #f3f4f6' : 'none' }}>
              <div style={{ width: '4px', borderRadius: '99px', flexShrink: 0,
                background: item.safe ? '#10b981' : '#ef4444',
                alignSelf: 'stretch', minHeight: '16px' }} />
              <div style={{ fontSize: '13px', color: item.safe ? '#065f46' : '#374151',
                lineHeight: 1.7, fontWeight: item.safe ? 600 : 400 }}>
                {item.label}
              </div>
            </div>
          ))}
        </div>

        {/* 수사 중 */}
        <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe',
          borderRadius: '16px', padding: '20px', marginBottom: '12px' }}>
          <div style={{ fontSize: '12px', fontWeight: 800, color: '#6b7280',
            letterSpacing: '0.5px', marginBottom: '10px' }}>수사 현황</div>
          <div style={{ fontSize: '13px', color: '#1e40af', lineHeight: 1.9 }}>
            해당 사건은 현재 <b>경찰에 신고되었으며 수사가 진행 중</b>입니다.<br />
            공격자 추적 및 법적 조치를 적극적으로 진행하고 있습니다.
          </div>
        </div>

        {/* 조치 내용 */}
        <div style={{ background: '#fff', border: '1px solid #e5e7eb',
          borderRadius: '16px', padding: '20px', marginBottom: '12px' }}>
          <div style={{ fontSize: '12px', fontWeight: 800, color: '#6b7280',
            letterSpacing: '0.5px', marginBottom: '14px' }}>진행 중인 조치</div>
          {[
            '서비스 전면 중단 및 DB 접근 차단',
            '관리자 계정 및 API 키 전체 교체',
            '보안 취약점 전수 점검 및 패치 작업',
            '경찰 신고 및 수사 협조',
            '피해 범위 추가 조사',
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '8px',
              fontSize: '13px', color: '#374151', lineHeight: 1.7 }}>
              <span style={{ color: '#9ca3af', flexShrink: 0 }}>{i + 1}.</span>
              <span>{item}</span>
            </div>
          ))}
        </div>

        {/* 이용자 권고 */}
        <div style={{ background: '#fffbeb', border: '1px solid #fde68a',
          borderRadius: '16px', padding: '20px', marginBottom: '12px' }}>
          <div style={{ fontSize: '12px', fontWeight: 800, color: '#6b7280',
            letterSpacing: '0.5px', marginBottom: '10px' }}>이용자 권고사항</div>
          <div style={{ fontSize: '13px', color: '#78350f', lineHeight: 1.9 }}>
            ScoreWiki와 동일한 비밀번호를 다른 서비스에서 사용 중이라면
            즉시 변경하시기 바랍니다.<br />
            추가적인 피해가 의심될 경우 아래 연락처로 제보해 주세요.
          </div>
        </div>

        {/* 사과문 + 연락처 */}
        <div style={{ background: '#fff', border: '1px solid #e5e7eb',
          borderRadius: '16px', padding: '20px', marginBottom: '24px' }}>
          <div style={{ fontSize: '13px', color: '#6b7280', lineHeight: 2,
            marginBottom: '18px' }}>
            이용자분들께 심려를 끼쳐드려 진심으로 사과드립니다.<br />
            보안 강화 조치 완료 후 빠른 시일 내에 서비스를 재개하겠습니다.
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <a href="mailto:woojin052501@gmail.com"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px',
                height: '40px', padding: '0 16px', borderRadius: '10px',
                background: '#1a1c2e', color: '#fff', fontSize: '12px', fontWeight: 700,
                textDecoration: 'none' }}>
              이메일 문의
            </a>
            <a href="https://open.kakao.com/o/gJkgcDni" target="_blank" rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px',
                height: '40px', padding: '0 16px', borderRadius: '10px',
                background: '#FEE500', color: '#3C1E1E', fontSize: '12px', fontWeight: 700,
                textDecoration: 'none' }}>
              카카오톡 문의
            </a>
          </div>
        </div>

        <div style={{ textAlign: 'center', fontSize: '11px', color: '#9ca3af', lineHeight: 1.9 }}>
          공지 일시: 2026년 4월 11일<br />
          ScoreWiki · WJedulab · 대표 염우진
        </div>

      </div>
    </div>
  )
}
