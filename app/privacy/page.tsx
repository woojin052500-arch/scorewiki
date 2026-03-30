'use client'
import { useRouter } from 'next/navigation'

export default function PrivacyPage() {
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
        <span style={{ fontSize: '16px', fontWeight: 800 }}>개인정보 처리방침</span>
      </nav>

      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '32px 20px 80px',
        lineHeight: 1.9, fontSize: '14px', color: '#333' }}>

        <div style={{ fontSize: '12px', color: '#8b95a1', marginBottom: '32px' }}>
          시행일: 2026년 01월 01일 | 우진에듀랩 (WJedulab)
        </div>

        <p style={{ color: '#4e5968', marginBottom: '28px' }}>
          우진에듀랩(이하 "회사")은 「개인정보 보호법」, 「정보통신망 이용촉진 및 정보보호 등에 관한 법률」 등
          관련 법령을 준수하며, 이용자의 개인정보를 보호하고 이와 관련한 고충을 신속하고 원활하게 처리할 수 있도록
          다음과 같이 개인정보 처리방침을 수립·공개합니다.
        </p>

        {/* 제1조 */}
        <Section title="제1조 (수집하는 개인정보의 항목 및 수집 방법)">
          <p><b>① 수집 항목</b></p>
          <p style={{ marginBottom: '8px' }}>회사는 서비스 제공을 위해 다음의 개인정보를 수집합니다.</p>

          <div style={{ marginBottom: '12px' }}>
            <b style={{ color: '#191f28' }}>가. 회원 가입 시 (필수)</b>
            <ul style={{ paddingLeft: '20px', marginTop: '4px' }}>
              <li>이메일 주소, 비밀번호, 닉네임</li>
            </ul>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <b style={{ color: '#191f28' }}>나. 유료 서비스 결제 시 (필수)</b>
            <ul style={{ paddingLeft: '20px', marginTop: '4px' }}>
              <li>결제 수단 정보(카드사명, 카드번호 일부, 승인번호)</li>
              <li>결제 금액, 결제일시, 거래 ID</li>
              <li>이름(영수증 발행 시)</li>
            </ul>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <b style={{ color: '#191f28' }}>다. 서비스 이용 과정에서 자동 수집</b>
            <ul style={{ paddingLeft: '20px', marginTop: '4px' }}>
              <li>IP 주소, 접속 일시, 서비스 이용 기록, 불량 이용 기록</li>
              <li>기기 정보(OS 종류, 브라우저 종류)</li>
              <li>쿠키(Cookie)</li>
            </ul>
          </div>

          <p><b>② 수집 방법</b></p>
          <ul style={{ paddingLeft: '20px' }}>
            <li>홈페이지 회원 가입 및 서비스 이용 시 이용자가 직접 입력</li>
            <li>결제 대행사(PG사)를 통한 결제 정보 수신</li>
            <li>서비스 이용 중 자동 수집(로그, 쿠키 등)</li>
          </ul>
        </Section>

        {/* 제2조 */}
        <Section title="제2조 (개인정보의 수집 및 이용 목적)">
          <Table rows={[
            ['회원 관리', '회원제 서비스 제공, 본인확인, 불량 회원 제재, 분쟁 조정'],
            ['서비스 제공', '포인트 지급·차감, 유료 콘텐츠 열람 권한 부여, 챌린지·배지 등 부가 서비스 제공'],
            ['결제 처리', '유료 포인트 결제 처리, 영수증 발행, 환불 처리'],
            ['법령 준수', '전자금융거래법 등 관련 법령 준수, 분쟁 해결 시 증빙'],
            ['서비스 개선', '서비스 이용 통계 분석, 서비스 품질 개선'],
            ['공지·안내', '서비스 변경사항 및 이벤트 안내(동의 시)'],
          ]} />
        </Section>

        {/* 제3조 */}
        <Section title="제3조 (개인정보의 보유 및 이용 기간)">
          <p>회사는 수집한 개인정보를 다음의 기간 동안 보유·이용합니다.</p>

          <div style={{ marginBottom: '12px', marginTop: '8px' }}>
            <b style={{ color: '#191f28' }}>가. 회원 정보</b>
            <ul style={{ paddingLeft: '20px', marginTop: '4px' }}>
              <li>보유 기간: 회원 탈퇴 시까지</li>
              <li>단, 관계 법령에 따라 보존이 필요한 경우 아래 기간 동안 보관</li>
            </ul>
          </div>

          <Table rows={[
            ['계약·청약철회 등에 관한 기록', '5년 (전자상거래법)'],
            ['대금 결제 및 재화 공급에 관한 기록', '5년 (전자상거래법)'],
            ['소비자 불만·분쟁 처리에 관한 기록', '3년 (전자상거래법)'],
            ['표시·광고에 관한 기록', '6개월 (전자상거래법)'],
            ['서비스 이용 로그·접속 기록', '3개월 (통신비밀보호법)'],
            ['부정 이용 방지를 위한 기록', '1년 (회사 내부 방침)'],
          ]} />
        </Section>

        {/* 제4조 */}
        <Section title="제4조 (개인정보의 제3자 제공)">
          <p>회사는 원칙적으로 이용자의 개인정보를 외부에 제공하지 않습니다.
          다만, 아래의 경우에는 예외로 합니다.</p>
          <ul style={{ paddingLeft: '20px', marginTop: '8px' }}>
            <li>이용자가 사전에 동의한 경우</li>
            <li>법령의 규정에 의거하거나, 수사 목적으로 법령에 정해진 절차와 방법에 따라
            수사기관의 요구가 있는 경우</li>
          </ul>
          <p style={{ marginTop: '12px' }}>결제 처리를 위해 아래 PG사에 최소한의 정보를 제공합니다.</p>
          <Table rows={[
            ['제공 대상', 'KG이니시스, 카카오페이 등 결제대행사(PG사)'],
            ['제공 항목', '결제 금액, 결제 수단 정보, 거래 ID'],
            ['제공 목적', '결제 승인 및 정산 처리'],
            ['보유 기간', '결제 관련 법령에 따른 보존 기간'],
          ]} />
        </Section>

        {/* 제5조 */}
        <Section title="제5조 (개인정보 처리의 위탁)">
          <p>회사는 서비스 제공을 위해 아래와 같이 개인정보 처리를 위탁합니다.</p>
          <Table rows={[
            ['수탁업체', '위탁 업무 내용'],
            ['Supabase Inc.', '회원 인증, 데이터베이스 관리'],
            ['KG이니시스 / 카카오페이', '결제 처리 및 정산'],
            ['Vercel Inc.', '서비스 호스팅 및 배포'],
          ]} />
          <p style={{ marginTop: '12px' }}>
            각 수탁업체는 위탁받은 업무 이외의 목적으로 개인정보를 이용하지 않으며,
            위탁 계약 시 개인정보 보호 관련 사항을 규정합니다.
          </p>
        </Section>

        {/* 제6조 */}
        <Section title="제6조 (이용자 및 법정대리인의 권리와 행사 방법)">
          <p>① 이용자는 언제든지 자신의 개인정보를 조회하거나 수정할 수 있으며,
          가입 해지(동의 철회)를 요청할 수 있습니다.</p>
          <p>② 만 14세 미만 아동의 개인정보 처리에 대해 법정대리인은 다음 권리를 행사할 수 있습니다.</p>
          <ul style={{ paddingLeft: '20px' }}>
            <li>개인정보 열람 요청</li>
            <li>오류 정정 요청</li>
            <li>삭제 요청</li>
            <li>처리 정지 요청</li>
          </ul>
          <p>③ 권리 행사는 이메일(woojin052501@gmail.com)을 통해 요청하실 수 있으며,
          회사는 이를 지체 없이 처리합니다.</p>
          <p>④ 이용자가 개인정보의 오류 정정을 요청한 경우, 오류 정정이 완료될 때까지
          해당 개인정보를 이용하거나 제3자에게 제공하지 않습니다.</p>
        </Section>

        {/* 제7조 */}
        <Section title="제7조 (쿠키의 운영 및 거부)">
          <p>① 회사는 이용자에게 개인화된 서비스를 제공하기 위해 쿠키(cookie)를 운영합니다.</p>
          <p>② 쿠키는 웹사이트를 운영하는 데 이용되는 서버가 이용자의 브라우저에 보내는 작은 텍스트 파일로,
          이용자의 컴퓨터 하드디스크에 저장됩니다.</p>
          <p>③ 이용자는 쿠키 설치에 대한 선택권을 가지며, 브라우저의 옵션 설정을 통해 쿠키 허용·거부를
          선택할 수 있습니다. 단, 쿠키 저장을 거부할 경우 일부 서비스 이용에 어려움이 있을 수 있습니다.</p>
        </Section>

        {/* 제8조 */}
        <Section title="제8조 (개인정보의 안전성 확보 조치)">
          <p>회사는 개인정보의 안전성 확보를 위해 다음 조치를 취합니다.</p>
          <ul style={{ paddingLeft: '20px' }}>
            <li>비밀번호 암호화(Bcrypt) 및 전송 데이터 SSL 암호화</li>
            <li>개인정보 처리 시스템에 대한 접근 통제 및 접근 권한 관리</li>
            <li>Supabase Row Level Security(RLS) 적용</li>
            <li>결제 정보는 PG사가 직접 처리하며, 회사 서버에는 결제 수단의 민감 정보가 저장되지 않음</li>
          </ul>
        </Section>

        {/* 제9조 */}
        <Section title="제9조 (개인정보 보호책임자)">
          <Table rows={[
            ['성명', '염우진'],
            ['직책', '대표'],
            ['이메일', 'woojin052501@gmail.com'],
            ['문의 가능 시간', '평일 09:00 – 18:00 (주말·공휴일 제외, 답변은 1–3 영업일 소요)'],
          ]} />
          <p style={{ marginTop: '12px' }}>
            개인정보 침해에 관한 상담이 필요하신 경우 아래 기관에 문의하실 수 있습니다.
          </p>
          <ul style={{ paddingLeft: '20px' }}>
            <li>개인정보 침해신고센터: privacy.kisa.or.kr / 국번없이 118</li>
            <li>개인정보 분쟁조정위원회: www.kopico.go.kr / 1833-6972</li>
            <li>대검찰청 사이버수사과: www.spo.go.kr / 1301</li>
            <li>경찰청 사이버수사국: ecrm.police.go.kr / 182</li>
          </ul>
        </Section>

        {/* 제10조 */}
        <Section title="제10조 (개인정보 처리방침의 변경)">
          <p>이 개인정보 처리방침은 시행일로부터 적용되며, 법령 및 방침에 따른 변경 내용의 추가, 삭제 및
          정정이 있는 경우에는 변경사항의 시행 7일 전부터 공지사항을 통하여 고지합니다.</p>
        </Section>

        {/* 환불 정책 */}
        <Section title="부칙: 환불 정책 (PG사 심사 기준 명시)">
          <Table rows={[
            ['미사용 포인트 (7일 이내)', '전액 환불 가능 (결제 수단으로 환불)'],
            ['일부 사용 포인트', '환불 불가 (디지털 콘텐츠 이용 개시로 간주)'],
            ['결제일 7일 초과', '환불 불가'],
            ['회사 귀책 사유', '미사용 잔여 포인트 전액 환불'],
            ['무상 지급 포인트', '환불 대상 아님'],
            ['미성년자 무단 결제', '법정대리인 확인 후 환불 처리'],
          ]} />
          <p style={{ marginTop: '12px' }}>
            환불 신청: woojin052501@gmail.com (결제일, 결제 금액, 사유 명시 필요)
          </p>
        </Section>

        <div style={{ marginTop: '40px', padding: '20px', background: '#f2f4f6',
          borderRadius: '12px', fontSize: '12px', color: '#8b95a1' }}>
          <b>개인정보 보호책임자:</b> 염우진 (woojin052501@gmail.com)<br/>
          <b>사업자등록번호:</b> 243-09-03290<br/>
          본 방침은 2026년 1월 1일부터 적용됩니다.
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

function Table({ rows }: { rows: [string, string][] }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', marginTop: '6px' }}>
      <tbody>
        {rows.map(([label, value], i) => (
          <tr key={i} style={{ borderBottom: '1px solid #f2f4f6' }}>
            <td style={{ padding: '8px 12px', fontWeight: 700, color: '#191f28',
              background: '#f8fafc', width: '36%', verticalAlign: 'top' }}>{label}</td>
            <td style={{ padding: '8px 12px', color: '#4e5968' }}>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
