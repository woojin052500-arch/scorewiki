'use client'
import { useRouter } from 'next/navigation'

export default function TermsPage() {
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
        <span style={{ fontSize: '16px', fontWeight: 800 }}>이용약관</span>
      </nav>

      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '32px 20px 80px',
        lineHeight: 1.9, fontSize: '14px', color: '#333' }}>

        <div style={{ fontSize: '12px', color: '#8b95a1', marginBottom: '32px' }}>
          시행일: 2026년 01월 01일 | 우진에듀랩 (WJedulab)
        </div>

        {/* 제1조 */}
        <Section title="제1조 (목적)">
          이 약관은 우진에듀랩(이하 "회사")이 운영하는 Scorewiki(이하 "서비스")의 이용 조건 및 절차,
          회사와 이용자의 권리·의무 및 책임사항을 규정함을 목적으로 합니다.
        </Section>

        {/* 제2조 */}
        <Section title="제2조 (사업자 정보)">
          <Table rows={[
            ['상호명', '우진에듀랩 (WJedulab)'],
            ['대표자', '염우진'],
            ['사업자등록번호', '243-09-03290'],
            ['업태/종목', '정보통신업 / 응용 소프트웨어 개발 및 공급업, 전자상거래 소매업'],
            ['주소', '충청남도 천안시 서북구 시청로 39, 106동 1001호 (불당동, 대동다승아파트)'],
            ['이메일', 'woojin052501@gmail.com'],
            ['서비스명', 'Scorewiki (scorewiki.vercel.app)'],
          ]} />
        </Section>

        {/* 제3조 */}
        <Section title="제3조 (약관의 효력 및 변경)">
          <p>① 본 약관은 서비스 초기 화면에 게시하거나 기타의 방법으로 이용자에게 공지함으로써 효력이 발생합니다.</p>
          <p>② 회사는 「약관의 규제에 관한 법률」, 「정보통신망 이용촉진 및 정보보호 등에 관한 법률」 등 관련 법령을
          위배하지 않는 범위에서 본 약관을 개정할 수 있습니다.</p>
          <p>③ 약관 변경 시 적용 예정일 7일 전부터 서비스 내 공지사항을 통해 공지합니다. 변경 내용이 이용자에게
          불리한 경우 최소 30일 전에 공지합니다.</p>
          <p>④ 이용자가 변경된 약관에 동의하지 않을 경우 서비스 이용을 중단하고 탈퇴할 수 있습니다.</p>
        </Section>

        {/* 제4조 */}
        <Section title="제4조 (서비스의 제공)">
          <p>① 회사는 다음 서비스를 제공합니다.</p>
          <ul style={{ paddingLeft: '20px', margin: '8px 0' }}>
            <li>입시·교육 관련 정보 열람 서비스</li>
            <li>커뮤니티 게시판(입시 게시판, 자유 게시판)</li>
            <li>포인트 기반 유료 콘텐츠 열람 서비스</li>
            <li>챌린지, 아바타, 배지 등 부가 서비스</li>
          </ul>
          <p>② 회사는 서비스의 유지·보수, 시스템 점검 등을 위해 서비스 제공을 일시 중단할 수 있으며,
          이 경우 사전 공지합니다. 단, 불가피한 경우 사후 공지할 수 있습니다.</p>
        </Section>

        {/* 제5조 */}
        <Section title="제5조 (회원 가입 및 자격)">
          <p>① 이용자는 회사가 정한 절차에 따라 회원 가입을 신청하고, 회사가 이를 승낙함으로써 회원이 됩니다.</p>
          <p>② 만 14세 미만 아동은 법정대리인의 동의 없이 회원 가입 및 유료 서비스 이용이 불가합니다.
          만 14세 미만 이용자는 반드시 법정대리인의 동의를 받아야 하며, 무단 이용이 발견된 경우 회사는
          해당 계정을 즉시 정지할 수 있습니다.</p>
          <p>③ 다음 각 호에 해당하는 경우 회사는 가입 신청을 거부하거나 사후 회원자격을 상실시킬 수 있습니다.</p>
          <ul style={{ paddingLeft: '20px', margin: '8px 0' }}>
            <li>타인의 명의를 이용한 경우</li>
            <li>허위 정보를 기재한 경우</li>
            <li>서비스 이용에 관한 법령 또는 이 약관을 위반한 경우</li>
          </ul>
        </Section>

        {/* 제6조 */}
        <Section title="제6조 (포인트 및 유료 서비스)">
          <p>① <b>포인트</b>란 회사가 제공하는 디지털 재화로, 현금 결제 또는 서비스 내 활동(출석, 콘텐츠 등록 등)을
          통해 적립되며 유료 콘텐츠 열람 등에 사용할 수 있습니다.</p>
          <p>② <b>결제 즉시 지급:</b> 현금 결제로 취득한 포인트는 결제 승인 즉시 이용자 계정에 지급됩니다.</p>
          <p>③ <b>환불 규정:</b></p>
          <ul style={{ paddingLeft: '20px', margin: '8px 0' }}>
            <li><b>미사용 포인트:</b> 결제일로부터 7일 이내, 전혀 사용하지 않은 포인트에 한해 전액 환불이 가능합니다.</li>
            <li><b>사용 후 환불 불가:</b> 포인트를 일부라도 사용하여 디지털 콘텐츠를 열람한 경우, 「전자상거래 등에서의
            소비자보호에 관한 법률」 제17조 제2항 제5호에 따라 해당 콘텐츠의 제공이 개시된 것으로 간주되어
            환불이 불가합니다. 회원은 결제 전 이 사실에 동의함으로써 청약철회권을 포기합니다.</li>
            <li><b>7일 경과 후:</b> 미사용 포인트라도 결제일로부터 7일이 초과된 경우 환불이 불가합니다.</li>
            <li><b>보너스 포인트:</b> 이벤트, 출석, 콘텐츠 등록 등으로 무상 지급된 포인트는 환불 대상이 아닙니다.</li>
            <li><b>회사 귀책:</b> 회사의 귀책사유로 서비스를 이용하지 못한 경우, 미사용 포인트를 환불받을 수 있습니다.</li>
          </ul>
          <p>④ 포인트는 현금으로 전환되지 않으며, 타인에게 양도할 수 없습니다.</p>
          <p>⑤ <b>미성년자 결제:</b> 만 14세 미만 아동이 법정대리인의 동의 없이 포인트를 결제한 경우,
          법정대리인은 회사에 취소를 요청할 수 있습니다. 이 경우 회사는 관련 법령에 따라 처리합니다.</p>
        </Section>

        {/* 제7조 */}
        <Section title="제7조 (이용자의 의무)">
          <p>이용자는 다음 각 호의 행위를 하여서는 안 됩니다.</p>
          <ul style={{ paddingLeft: '20px', margin: '8px 0' }}>
            <li>타인의 정보를 도용하거나 허위 정보를 등록하는 행위</li>
            <li>서비스의 정상적인 운영을 방해하는 행위(해킹, 스팸 등)</li>
            <li>저작권 등 지식재산권을 침해하는 콘텐츠를 게시하는 행위</li>
            <li>타인의 명예를 훼손하거나 불법 정보를 유포하는 행위</li>
            <li>회사의 사전 허락 없이 서비스를 영리 목적으로 이용하는 행위</li>
            <li>포인트 결제 후 사기적 환불을 시도하는 행위</li>
          </ul>
        </Section>

        {/* 제8조 */}
        <Section title="제8조 (회사의 책임 제한)">
          <p>① 회사는 천재지변, 전쟁, 불가항력적 사유로 서비스를 제공하지 못한 경우 책임을 지지 않습니다.</p>
          <p>② 회사는 이용자 간 또는 이용자와 제3자 간의 분쟁에 대하여 개입할 의무가 없으며 이로 인한
          손해에 대해 책임을 지지 않습니다.</p>
          <p>③ 서비스 내 게시된 정보(입시 정보 등)는 참고용이며, 회사는 해당 정보의 정확성 및 완전성을 보장하지
          않습니다. 중요한 의사결정은 반드시 공식 기관을 통해 확인하시기 바랍니다.</p>
        </Section>

        {/* 제9조 */}
        <Section title="제9조 (개인정보 보호)">
          회사는 이용자의 개인정보를 보호하기 위해 「개인정보 보호법」 및 관련 법령을 준수합니다.
          개인정보 수집·이용에 관한 세부사항은 서비스 내 「개인정보 처리방침」을 통해 확인하실 수 있습니다.
        </Section>

        {/* 제10조 */}
        <Section title="제10조 (서비스 이용 제한 및 계약 해지)">
          <p>① 이용자는 언제든지 서비스 내 탈퇴 기능을 통해 이용 계약을 해지할 수 있습니다.</p>
          <p>② 회사는 이용자가 이 약관 또는 관련 법령을 위반한 경우 사전 통보 없이 서비스 이용을 제한하거나
          계약을 해지할 수 있습니다.</p>
          <p>③ 이용 계약 해지 시 미사용 유료 포인트는 제6조의 환불 규정에 따라 처리됩니다.</p>
        </Section>

        {/* 제11조 */}
        <Section title="제11조 (준거법 및 관할법원)">
          <p>① 이 약관은 대한민국 법률에 따라 규율되고 해석됩니다.</p>
          <p>② 서비스 이용과 관련하여 회사와 이용자 간에 분쟁이 발생한 경우, 1차적으로 상호 협의를 통해
          해결하며, 협의가 이루어지지 않을 경우 「민사소송법」상의 관할법원에 소를 제기할 수 있습니다.</p>
        </Section>

        <div style={{ marginTop: '40px', padding: '20px', background: '#f2f4f6',
          borderRadius: '12px', fontSize: '12px', color: '#8b95a1' }}>
          <b>문의처:</b> woojin052501@gmail.com<br/>
          본 약관은 2026년 1월 1일부터 적용됩니다.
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
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label} style={{ borderBottom: '1px solid #f2f4f6' }}>
            <td style={{ padding: '8px 12px', fontWeight: 700, color: '#191f28',
              background: '#f8fafc', width: '36%', verticalAlign: 'top' }}>{label}</td>
            <td style={{ padding: '8px 12px', color: '#4e5968' }}>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
