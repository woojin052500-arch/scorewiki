export default function TermsPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#f2f4f6',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>

      {/* NAV */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px',
        position: 'sticky', top: 0, zIndex: 50 }}>
        <a href="/wiki" style={{ width: '32px', height: '32px', border: 'none', background: '#f2f4f6',
          borderRadius: '8px', cursor: 'pointer', fontSize: '16px', display: 'flex',
          alignItems: 'center', justifyContent: 'center', textDecoration: 'none', color: '#191f28' }}>←</a>
        <span style={{ fontSize: '16px', fontWeight: 800, letterSpacing: '-0.5px', marginLeft: '12px' }}>
          이용약관
        </span>
      </nav>

      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '32px 20px 60px' }}>

        {/* 헤더 */}
        <div style={{ background: '#fff', borderRadius: '20px', padding: '28px',
          marginBottom: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '22px', fontWeight: 800, color: '#191f28',
            letterSpacing: '-0.5px', marginBottom: '8px' }}>
            ScoreWiki 이용약관 및 법적 면책 조항
          </div>
          <div style={{ fontSize: '12px', color: '#8b95a1' }}>
            최종 수정일: 2026년 3월 25일 · 운영 주체: WJedulab
          </div>
        </div>

        {/* 중요 경고 */}
        <div style={{ background: '#fff8eb', border: '1px solid #fcd34d', borderRadius: '16px',
          padding: '20px', marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
          <span style={{ fontSize: '20px', flexShrink: 0 }}>⚠️</span>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#92510b', marginBottom: '4px' }}>
              꼭 읽어주세요
            </div>
            <div style={{ fontSize: '13px', color: '#92510b', lineHeight: 1.7 }}>
              ScoreWiki의 모든 정보는 선배들의 경험을 바탕으로 한 참고 자료입니다.
              이를 근거로 한 입시 결과 및 피해에 대해 WJedulab은 법적 책임을 지지 않습니다.
              중요한 결정은 반드시 학교 공식 발표와 교차 확인하세요.
            </div>
          </div>
        </div>

        {/* 제1조 */}
        <Section title="제1조 목적">
          이 약관은 WJedulab(이하 "운영자")이 운영하는 ScoreWiki(이하 "서비스")를 이용함에 있어,
          운영자와 이용자 간의 권리·의무 및 책임 사항을 규정하는 것을 목적으로 합니다.
        </Section>

        {/* 제2조 */}
        <Section title="제2조 서비스의 성격 및 정보의 한계">
          <Item num={1}>
            ScoreWiki는 특목고·자사고 입시를 준비하는 학생과 선배들이 자신의 경험을 자발적으로
            공유하는 오픈 커뮤니티 플랫폼입니다.
          </Item>
          <Item num={2}>
            서비스 내 모든 정보(면접 족보, 내신 합격컷, 합격률 등)는 개인의 경험에 기반한
            참고 자료이며, <strong>정확성·완전성·최신성을 보장하지 않습니다.</strong>
          </Item>
          <Item num={3}>
            학교별 전형 방식, 합격 기준 등은 매년 변경될 수 있으며, 게시된 정보가 현재
            기준과 다를 수 있습니다.
          </Item>
          <Item num={4}>
            본 서비스의 정보는 입시 전문 기관의 공식 자문을 대체하지 않습니다. 중요한 입시
            결정은 반드시 학교 공식 발표 및 전문 입시 상담을 병행하시기 바랍니다.
          </Item>
        </Section>

        {/* 제3조 */}
        <div style={{ background: '#fff', borderRadius: '16px', padding: '24px',
          marginBottom: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          border: '1.5px solid #fecaca' }}>
          <div style={{ fontSize: '15px', fontWeight: 800, color: '#f04452',
            marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            ⚡ 제3조 법적 면책 조항
            <span style={{ fontSize: '11px', fontWeight: 600, background: '#fee2e2',
              color: '#f04452', padding: '2px 8px', borderRadius: '99px' }}>가장 중요</span>
          </div>
          <div style={{ fontSize: '13px', color: '#4e5968', lineHeight: 1.9 }}>
            <strong style={{ color: '#191f28' }}>운영자는 아래의 경우에 대해 어떠한 민사·형사상 법적 책임도 지지 않습니다.</strong>
          </div>
          <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              {
                title: '입시 결과에 대한 책임 불소재',
                desc: 'ScoreWiki에 게시된 정보를 참고하여 내린 지원 결정, 전략 수립, 최종 입시 결과(합격·불합격)에 대한 책임은 전적으로 이용자 본인에게 있습니다.'
              },
              {
                title: '정보의 부정확성으로 인한 피해',
                desc: '다른 이용자가 작성한 게시물의 내용이 부정확하거나 허위인 경우, 이로 인해 발생한 직접적·간접적 피해에 대해 운영자는 책임을 지지 않습니다.'
              },
              {
                title: '서비스 이용 중단 및 데이터 손실',
                desc: '시스템 오류, 점검, 천재지변 등으로 인한 서비스 중단이나 데이터 손실에 대해 운영자는 책임을 지지 않습니다.'
              },
              {
                title: '제3자에 의한 피해',
                desc: '다른 이용자의 게시물, 댓글 등으로 인해 발생한 피해에 대해 운영자는 직접적인 책임을 지지 않으나, 신고 접수 시 신속하게 조치합니다.'
              }
            ].map((item, i) => (
              <div key={i} style={{ background: '#fff5f5', borderRadius: '10px',
                padding: '12px 14px', borderLeft: '3px solid #f04452' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28', marginBottom: '4px' }}>
                  {i + 1}. {item.title}
                </div>
                <div style={{ fontSize: '12px', color: '#4e5968', lineHeight: 1.7 }}>
                  {item.desc}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 제4조 */}
        <Section title="제4조 이용자의 의무">
          <Item num={1}>
            <strong>사실에 기반한 정보 작성</strong><br />
            본인이 직접 경험하지 않은 내용이나 확인되지 않은 정보를 사실인 것처럼 작성해서는 안 됩니다.
          </Item>
          <Item num={2}>
            <strong>허위 족보 작성 금지</strong><br />
            악의적인 목적으로 조작된 면접 질문, 거짓 합격컷 등을 작성하는 행위는 다른 수험생에게
            심각한 피해를 줄 수 있으며, 이는 서비스 이용 영구 제한 사유에 해당합니다.
          </Item>
          <Item num={3}>
            <strong>타인 정보 무단 도용 금지</strong><br />
            다른 이용자의 게시물, 타 커뮤니티의 정보를 무단으로 복사·도용하여 게시해서는 안 됩니다.
          </Item>
          <Item num={4}>
            <strong>타인 비방 및 욕설 금지</strong><br />
            특정 학교, 개인, 집단을 근거 없이 비방하거나 모욕하는 게시물을 작성해서는 안 됩니다.
          </Item>
          <Item num={5}>
            <strong>지적재산권 존중</strong><br />
            저작권이 있는 자료(문제, 이미지 등)를 허가 없이 게시해서는 안 됩니다.
          </Item>
        </Section>

        {/* 제5조 */}
        <Section title="제5조 게시물 관리 및 이용 제한">
          <Item num={1}>
            <strong>운영자의 게시물 관리 권한</strong><br />
            운영자는 다음에 해당하는 게시물을 사전 통보 없이 블라인드(숨김) 또는 삭제 처리할 수 있습니다.
            <ul style={{ marginTop: '8px', paddingLeft: '20px', lineHeight: 2 }}>
              <li>허위 정보 또는 확인되지 않은 내용을 사실로 게시한 경우</li>
              <li>타인을 비방하거나 욕설·혐오 표현이 포함된 경우</li>
              <li>지적재산권을 침해하는 경우</li>
              <li>광고·스팸성 게시물인 경우</li>
              <li>기타 서비스의 건전한 운영을 해치는 경우</li>
            </ul>
          </Item>
          <Item num={2}>
            <strong>이용 제한</strong><br />
            위반 행위가 반복되거나 중대한 경우, 운영자는 해당 계정의 서비스 이용을
            일시 또는 영구적으로 제한할 수 있습니다.
          </Item>
          <Item num={3}>
            <strong>이의 신청</strong><br />
            게시물 삭제 또는 이용 제한에 이의가 있는 경우,
            woojin052501@gmail.com으로 문의하시기 바랍니다.
          </Item>
        </Section>

        {/* 제6조 */}
        <Section title="제6조 개인정보 처리">
          운영자는 서비스 제공을 위해 이메일, 닉네임을 수집하며, 이는 회원 식별 및 서비스 운영
          목적으로만 사용됩니다. 수집된 정보는 회원 탈퇴 시 삭제되며, 제3자에게 제공되지 않습니다.
        </Section>

        {/* 제7조 */}
        <Section title="제7조 약관의 변경">
          운영자는 필요한 경우 이 약관을 변경할 수 있으며, 변경 시 서비스 내 공지사항을 통해
          사전 고지합니다. 변경된 약관에 동의하지 않는 경우 서비스 이용을 중단하고 탈퇴할 수 있습니다.
        </Section>

        {/* 제8조 */}
        <Section title="제8조 준거법 및 관할">
          이 약관은 대한민국 법률에 따라 해석되며, 서비스 이용과 관련한 분쟁은
          대한민국 법원을 관할 법원으로 합니다.
        </Section>

        {/* 푸터 */}
        <div style={{ textAlign: 'center', padding: '24px', fontSize: '12px', color: '#8b95a1', lineHeight: 2 }}>
          <div>운영자: WJedulab</div>
          <div>문의: woojin052501@gmail.com</div>
          <div>인스타그램: @adlink_official</div>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string, children: React.ReactNode }) {
  return (
    <div style={{ background: '#fff', borderRadius: '16px', padding: '24px',
      marginBottom: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
      <div style={{ fontSize: '15px', fontWeight: 800, color: '#191f28', marginBottom: '16px',
        paddingBottom: '10px', borderBottom: '1px solid #f2f4f6' }}>
        {title}
      </div>
      <div style={{ fontSize: '13px', color: '#4e5968', lineHeight: 1.9 }}>
        {children}
      </div>
    </div>
  )
}

function Item({ num, children }: { num: number, children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', alignItems: 'flex-start' }}>
      <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#ebf3fe',
        color: '#3182f6', fontSize: '11px', fontWeight: 800, display: 'flex',
        alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
        {num}
      </div>
      <div style={{ fontSize: '13px', color: '#4e5968', lineHeight: 1.9, flex: 1 }}>
        {children}
      </div>
    </div>
  )
}