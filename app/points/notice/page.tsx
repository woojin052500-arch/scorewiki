'use client'
import { useRouter } from 'next/navigation'

export default function PointsNoticePage() {
  const router = useRouter()

  const sections = [
    {
      icon: '⏰',
      title: '입금 기한',
      color: '#f04452',
      bg: '#fff5f5',
      border: '#fecaca',
      items: [
        '입금 요청 후 **24시간 이내**에 입금하지 않으면 요청이 자동 취소됩니다.',
        '24시간 이후 입금하셔도 포인트 지급이 어려울 수 있습니다.',
        '입금 후 반드시 카카오톡으로 입금 완료 사실을 알려주세요.',
        '입금자명이 닉네임과 다를 경우 반드시 카카오톡으로 안내해 주세요.',
      ]
    },
    {
      icon: '🔄',
      title: '환불 정책',
      color: '#d97706',
      bg: '#fffbeb',
      border: '#fde68a',
      items: [
        '환불은 충전 후 **24시간 이내**, **미사용 포인트**에 한해서만 가능합니다.',
        '게시글 열람 등 포인트를 1P라도 사용한 경우 환불이 불가합니다.',
        '환불 요청은 카카오톡 채널로만 접수 가능합니다.',
        '환불 처리는 영업일 기준 1~3일 소요될 수 있습니다.',
      ]
    },
    {
      icon: '📌',
      title: '포인트 사용',
      color: '#3182f6',
      bg: '#f0f7ff',
      border: '#bfdbfe',
      items: [
        '포인트는 ScoreWiki 내 게시글 열람에만 사용 가능합니다.',
        '포인트는 현금으로 교환되지 않습니다.',
        '부정한 방법으로 획득한 포인트는 임의 회수될 수 있습니다.',
        '계정 탈퇴 시 보유 포인트는 즉시 소멸되며 환불되지 않습니다.',
      ]
    },
    {
      icon: '⚠️',
      title: '기타 유의사항',
      color: '#8b5cf6',
      bg: '#f5f3ff',
      border: '#ddd6fe',
      items: [
        '포인트 충전은 계좌이체만 가능합니다. (카드 결제 불가)',
        '운영자 사정에 따라 보너스 이벤트는 사전 고지 없이 변경될 수 있습니다.',
        '장기간 미사용 포인트(6개월 이상)는 소멸될 수 있습니다.',
        '서비스 이용약관 위반 시 포인트 및 계정이 회수될 수 있습니다.',
      ]
    },
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#f2f4f6',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>

      {/* NAV */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px',
        position: 'sticky', top: 0, zIndex: 50 }}>
        <button onClick={() => router.back()}
          style={{ width: '32px', height: '32px', border: 'none', background: '#f2f4f6',
            borderRadius: '8px', cursor: 'pointer', fontSize: '16px', display: 'flex',
            alignItems: 'center', justifyContent: 'center' }}>←</button>
        <span style={{ fontSize: '16px', fontWeight: 800, letterSpacing: '-0.5px', flex: 1 }}>
          Score<span style={{ color: '#3182f6' }}>Wiki</span>
        </span>
        <span style={{ fontSize: '12px', color: '#8b95a1' }}>결제 유의사항</span>
      </nav>

      <div style={{ maxWidth: '640px', margin: '0 auto', padding: '24px 16px 60px' }}>

        {/* 헤더 */}
        <div style={{ background: 'linear-gradient(135deg, #191f28, #2d3748)',
          borderRadius: '20px', padding: '24px', marginBottom: '16px',
          textAlign: 'center', color: '#fff' }}>
          <div style={{ fontSize: '32px', marginBottom: '10px' }}>📋</div>
          <div style={{ fontSize: '18px', fontWeight: 900, letterSpacing: '-0.5px',
            marginBottom: '6px' }}>포인트 충전 유의사항</div>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.7 }}>
            충전 전 반드시 확인해주세요.<br />
            아래 내용에 동의하신 것으로 간주됩니다.
          </div>
        </div>

        {/* 핵심 요약 */}
        <div style={{ background: '#fff', borderRadius: '16px', padding: '18px',
          marginBottom: '16px', border: '2px solid #f04452' }}>
          <div style={{ fontSize: '13px', fontWeight: 800, color: '#f04452',
            marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            🚨 핵심 요약
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { emoji: '⏰', text: '입금 요청 후 24시간 내 미입금 시 → 포인트 지급 불가' },
              { emoji: '🚫', text: '포인트 사용 후 → 환불 불가' },
              { emoji: '💬', text: '입금 완료 후 카카오톡 필수 알림' },
              { emoji: '🔒', text: '계정 탈퇴 시 포인트 즉시 소멸' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 12px', borderRadius: '10px', background: '#f8f9fa' }}>
                <span style={{ fontSize: '16px', flexShrink: 0 }}>{item.emoji}</span>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#191f28' }}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 섹션별 상세 내용 */}
        {sections.map((section, si) => (
          <div key={si} style={{ background: '#fff', borderRadius: '16px', padding: '20px',
            marginBottom: '12px', border: `1px solid ${section.border}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px',
              marginBottom: '14px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px',
                background: section.bg, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '18px', flexShrink: 0 }}>
                {section.icon}
              </div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: section.color }}>
                {section.title}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {section.items.map((item, ii) => {
                // **텍스트** → 볼드 처리
                const parts = item.split(/\*\*(.*?)\*\*/)
                return (
                  <div key={ii} style={{ display: 'flex', alignItems: 'flex-start',
                    gap: '8px', padding: '10px 12px', borderRadius: '10px',
                    background: section.bg }}>
                    <span style={{ color: section.color, flexShrink: 0,
                      fontSize: '12px', marginTop: '1px', fontWeight: 700 }}>
                      {ii + 1}
                    </span>
                    <span style={{ fontSize: '13px', color: '#4e5968', lineHeight: 1.6 }}>
                      {parts.map((part, pi) =>
                        pi % 2 === 1
                          ? <strong key={pi} style={{ color: section.color }}>{part}</strong>
                          : <span key={pi}>{part}</span>
                      )}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        ))}

        {/* 문의 */}
        <div style={{ background: '#fff', borderRadius: '16px', padding: '20px',
          marginBottom: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28', marginBottom: '8px' }}>
            문의 및 입금 확인
          </div>
          <div style={{ fontSize: '12px', color: '#8b95a1', marginBottom: '14px', lineHeight: 1.7 }}>
            입금 완료 후 아래 카카오톡으로 알려주시면<br />
            빠르게 포인트를 지급해드립니다.
          </div>
          <a href="https://open.kakao.com/o/gJkgcDni" target="_blank" rel="noopener noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px',
              height: '44px', padding: '0 24px', borderRadius: '12px',
              background: '#FEE500', color: '#3C1E1E', textDecoration: 'none',
              fontSize: '13px', fontWeight: 800 }}>
            💬 카카오톡 입금 확인
          </a>
        </div>

        {/* 동의 버튼 */}
        <button onClick={() => router.push('/points')}
          style={{ width: '100%', height: '52px', borderRadius: '16px', border: 'none',
            background: 'linear-gradient(135deg, #3182f6, #6366f1)',
            color: '#fff', fontSize: '15px', fontWeight: 800, cursor: 'pointer',
            fontFamily: 'inherit', boxShadow: '0 4px 20px rgba(49,130,246,0.3)',
            boxSizing: 'border-box' }}>
          확인했어요 → 충전 페이지로
        </button>

        <div style={{ textAlign: 'center', fontSize: '11px', color: '#8b95a1',
          marginTop: '20px', lineHeight: 1.7 }}>
          본 유의사항은 사전 고지 없이 변경될 수 있습니다.<br />
          © 2026 WJedulab · ScoreWiki
        </div>
      </div>
    </div>
  )
}