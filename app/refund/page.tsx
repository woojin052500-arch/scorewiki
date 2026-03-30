'use client'
import { useRouter } from 'next/navigation'

export default function RefundPage() {
  const router = useRouter()
  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif", color: '#191f28' }}>
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 20px', gap: '12px',
        position: 'sticky', top: 0, zIndex: 50 }}>
        <button onClick={() => router.back()}
          style={{ width: '32px', height: '32px', border: '1px solid #e5e8eb',
            borderRadius: '8px', background: '#fff', cursor: 'pointer', fontSize: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>←</button>
        <span style={{ fontSize: '16px', fontWeight: 800 }}>환불 정책</span>
      </nav>

      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '32px 20px 80px',
        lineHeight: 1.9, fontSize: '14px', color: '#333' }}>

        <div style={{ fontSize: '12px', color: '#8b95a1', marginBottom: '32px' }}>
          시행일: 2026년 01월 01일 | 우진에듀랩 (WJedulab)
        </div>

        <p style={{ color: '#4e5968', marginBottom: '28px' }}>
          Scorewiki의 포인트는 서비스 내 유료 정보 열람에 사용되는 <b>디지털 재화</b>입니다.
          「전자상거래 등에서의 소비자보호에 관한 법률」 제17조 제2항 제5호에 따라
          디지털 콘텐츠의 제공이 개시된 경우 청약철회가 제한됩니다.
        </p>

        <Section title="환불 기준 요약">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: '#191f28', color: '#fff' }}>
                <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>구분</th>
                <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>환불 가능 여부</th>
                <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>비고</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['미사용 포인트 (결제 후 7일 이내)', '전액 환불 가능', '결제 수단으로 환불'],
                ['미사용 포인트 (결제 후 7일 초과)', '환불 불가', '기간 경과'],
                ['일부 사용한 포인트', '환불 불가', '콘텐츠 이용 개시로 간주'],
                ['전량 사용한 포인트', '환불 불가', '-'],
                ['회사 귀책 사유 발생 시', '미사용 잔여분 전액 환불', '개별 협의'],
                ['무상 지급 포인트 (출석·이벤트 등)', '환불 대상 아님', '현금 결제 아님'],
                ['만 14세 미만 무단 결제', '법정대리인 확인 후 처리', '관련 서류 제출 필요'],
              ].map(([a, b, c], i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f2f4f6',
                  background: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td style={{ padding: '8px 12px', verticalAlign: 'top', fontWeight: 600, color: '#191f28' }}>{a}</td>
                  <td style={{ padding: '8px 12px', verticalAlign: 'top',
                    color: b.includes('불가') ? '#dc2626' : '#059669', fontWeight: 700 }}>{b}</td>
                  <td style={{ padding: '8px 12px', verticalAlign: 'top', color: '#8b95a1' }}>{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <Section title="환불 신청 방법">
          <p>환불을 원하시는 경우 아래 정보를 포함하여 이메일로 문의해 주세요.</p>
          <ul style={{ paddingLeft: '20px', margin: '8px 0' }}>
            <li>이메일: <b>woojin052501@gmail.com</b></li>
            <li>제목: [환불 신청] 닉네임</li>
            <li>내용: 결제일, 결제 금액, 환불 사유, 잔여 포인트 확인</li>
          </ul>
          <p>접수 후 <b>1–3 영업일 이내</b> 검토 후 처리 결과를 이메일로 안내합니다.</p>
        </Section>

        <Section title="법적 근거">
          <ul style={{ paddingLeft: '20px' }}>
            <li>전자상거래 등에서의 소비자보호에 관한 법률 제17조</li>
            <li>디지털 콘텐츠는 제공 개시 시 청약철회 제한 (동조 제2항 제5호)</li>
            <li>소비자기본법 및 공정거래위원회 고시 기준 적용</li>
          </ul>
          <p style={{ marginTop: '8px' }}>
            소비자 분쟁 발생 시 한국소비자원(www.kca.go.kr / 1372)에 도움을 요청하실 수 있습니다.
          </p>
        </Section>

        <div style={{ marginTop: '40px', padding: '20px', background: '#f2f4f6',
          borderRadius: '12px', fontSize: '12px', color: '#8b95a1' }}>
          <b>문의처:</b> woojin052501@gmail.com<br/>
          <b>사업자등록번호:</b> 243-09-03290<br/>
          본 환불 정책은 2026년 1월 1일부터 적용됩니다.
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '28px' }}>
      <h2 style={{ fontSize: '15px', fontWeight: 800, color: '#191f28',
        marginBottom: '10px', paddingBottom: '8px',
        borderBottom: '1px solid #e5e8eb' }}>{title}</h2>
      <div style={{ color: '#4e5968', lineHeight: 1.9 }}>{children}</div>
    </div>
  )
}
