'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Zap, Copy, Check, MessageCircle } from 'lucide-react'
import PaymentButton from '@/components/PaymentButton'

const PACKAGES = [
  { price: 1000,  points: 150,   base: 100,  bonus: 50,   bonusRate: '+50%',  label: null,            highlight: false, accent: '#3182f6' },
  { price: 3000,  points: 450,   base: 300,  bonus: 150,  bonusRate: '+50%',  label: null,            highlight: false, accent: '#3182f6' },
  { price: 5000,  points: 850,   base: 500,  bonus: 350,  bonusRate: '+70%',  label: '보너스 강조',   highlight: false, accent: '#8b5cf6' },
  { price: 10000, points: 2000,  base: 1000, bonus: 1000, bonusRate: '+100%', label: '강력 추천',     highlight: true,  accent: '#3182f6' },
  { price: 30000, points: 7500,  base: 3000, bonus: 4500, bonusRate: '+150%', label: '베스트 가성비', highlight: false, accent: '#059669' },
  { price: 50000, points: 15000, base: 5000, bonus: 10000,bonusRate: '+200%', label: 'VVIP',          highlight: false, accent: '#d97706' },
]

const ACCOUNT        = '3516376760453'
const ACCOUNT_BANK   = 'NH농협(지역조합)'
const ACCOUNT_HOLDER = '염우진'
const KAKAO_URL      = 'https://open.kakao.com/o/gJkgcDni'
const BANNER_HEIGHT  = 80

type PayMethod = 'card' | 'bank'

export default function PointsPage() {
  const router = useRouter()
  const [copied, setCopied]       = useState(false)
  const [selected, setSelected]   = useState<number | null>(null)
  const [user, setUser]           = useState<any>(null)
  const [nickname, setNickname]   = useState('')
  const [email, setEmail]         = useState('')
  const [phone, setPhone]         = useState('')
  const [buyerName, setBuyerName] = useState('')
  const [myPoints, setMyPoints]   = useState(0)
  const [payMethod, setPayMethod] = useState<PayMethod>('card')

  const [requesting, setRequesting] = useState(false)
  const [requested, setRequested]   = useState(false)

  const [cardSuccess, setCardSuccess] = useState(false)
  const [cardMsg, setCardMsg]         = useState('')
  const [cardError, setCardError]     = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return
      setUser(data.user)
      setEmail(data.user.email ?? '')
      const { data: profile } = await supabase
        .from('profiles').select('nickname, points, phone').eq('id', data.user.id).single()
      if (profile) {
        setNickname(profile.nickname ?? '')
        setMyPoints(profile.points ?? 0)
        setPhone(profile.phone ?? '')
      }
    })
  }, [])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(ACCOUNT)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleBankRequest = async () => {
    if (!selected) { alert('패키지를 선택해주세요.'); return }
    if (!user) { alert('로그인이 필요해요.'); router.push('/wiki'); return }
    const pkg = PACKAGES.find(p => p.price === selected)!
    setRequesting(true)
    const { error } = await supabase.from('point_requests').insert({
      user_id: user.id,
      user_nickname: nickname || '익명',
      amount: pkg.price,
      points: pkg.points,
      status: 'pending',
    })
    setRequesting(false)
    if (error) { alert('오류: ' + error.message); return }
    setRequested(true)
    setTimeout(() => window.open(KAKAO_URL, '_blank'), 500)
  }

  const handleCardSuccess = (grantedPoints: number) => {
    setMyPoints(prev => prev + grantedPoints)
    setCardSuccess(true)
    setCardMsg(`${grantedPoints.toLocaleString()}P가 즉시 지급됐어요!`)
    setSelected(null)
  }

  const handlePhoneChange = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 11)
    if (d.length <= 3) setPhone(d)
    else if (d.length <= 7) setPhone(`${d.slice(0,3)}-${d.slice(3)}`)
    else setPhone(`${d.slice(0,3)}-${d.slice(3,7)}-${d.slice(7)}`)
  }

  const phoneValid = phone.replace(/\D/g, '').length >= 10
  const nameValid  = buyerName.trim().length >= 2
  const canPay     = !!user && !!selected && phoneValid && nameValid

  const fmt         = (n: number) => n.toLocaleString('ko-KR')
  const selectedPkg = PACKAGES.find(p => p.price === selected)
  const firstBonus  = selectedPkg ? Math.round(selectedPkg.points * 0.1) : 0
  const totalPoints = selectedPkg ? selectedPkg.points + firstBonus : 0

  const inputStyle = (valid: boolean, touched: boolean): React.CSSProperties => ({
    width: '100%', boxSizing: 'border-box',
    height: '46px', borderRadius: '10px', padding: '0 14px',
    border: `1.5px solid ${touched && !valid ? '#fecaca' : valid ? '#86efac' : '#e5e8eb'}`,
    fontSize: '15px', color: '#191f28', fontFamily: 'inherit',
    outline: 'none', background: '#fff',
  })

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif", color: '#191f28' }}>

      {/* NAV */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px',
        position: 'sticky', top: `${BANNER_HEIGHT}px`, zIndex: 50 }}>
        <button onClick={() => router.back()}
          style={{ width: '32px', height: '32px', border: 'none', background: '#f2f4f6',
            borderRadius: '8px', cursor: 'pointer', fontSize: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>←</button>
        <span style={{ fontSize: '16px', fontWeight: 800, flex: 1 }}>
          Score<span style={{ color: '#3182f6' }}>Wiki</span>
        </span>
        <span style={{ fontSize: '12px', color: '#8b95a1' }}>포인트 충전</span>
        {user && (
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#3182f6',
              background: '#eff6ff', padding: '4px 10px', borderRadius: '8px',
              border: '1px solid #bfdbfe' }}>
              {fmt(myPoints)}P
            </div>
            <button onClick={() => router.push('/points/history')}
              style={{ fontSize: '11px', fontWeight: 600, color: '#8b95a1',
                background: '#f2f4f6', border: 'none', borderRadius: '6px',
                padding: '4px 8px', cursor: 'pointer', fontFamily: 'inherit' }}>
              내역
            </button>
          </div>
        )}
      </nav>

      <div style={{ maxWidth: '640px', margin: '0 auto', padding: '24px 16px 60px' }}>

        {/* 헤더 */}
        <div style={{ background: '#fff', borderRadius: '16px', padding: '24px',
          marginBottom: '16px', border: '1px solid #e5e8eb', textAlign: 'center' }}>
          <div style={{ fontSize: '22px', fontWeight: 900, letterSpacing: '-0.5px',
            marginBottom: '8px', color: '#191f28' }}>
            지금 충전하면<br />
            <span style={{ color: '#3182f6' }}>최대 3배 포인트</span>
          </div>
          <div style={{ fontSize: '13px', color: '#8b95a1', lineHeight: 1.7 }}>
            계좌 입금 또는 카드 결제로 간편하게 충전<br />
            고액 충전 시 추가 혜택이 커져요
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px',
            marginTop: '12px', padding: '6px 14px', borderRadius: '99px',
            background: '#fef3c7', border: '1px solid #fde68a',
            fontSize: '12px', fontWeight: 700, color: '#92400e' }}>
            신규 개업 기념 +10% 추가 보너스
          </div>
        </div>

        {/* 이니시스 필수 고지 */}
        <div style={{ background: '#fff', border: '1px solid #e5e8eb', borderRadius: '12px',
          padding: '14px 16px', marginBottom: '16px',
          fontSize: '11px', color: '#8b95a1', lineHeight: 1.9 }}>
          <div style={{ fontWeight: 800, color: '#4e5968', marginBottom: '4px' }}>
            결제 전 필수 확인사항
          </div>
          <div>
            · 포인트 소진 기한은 <b style={{ color: '#191f28' }}>결제 시점부터 1년 이내</b>이며,
            미사용 포인트는 소멸됩니다.
          </div>
          <div>
            · 환불은 <b style={{ color: '#191f28' }}>결제 수단(카드)으로만 가능</b>하며,
            현금 환불은 불가합니다.
          </div>
          <div>
            · 챌린지 상금은 <b style={{ color: '#191f28' }}>ScoreWiki 내 포인트로 지급</b>되며,
            현금 전환은 불가합니다.
          </div>
          <div>
            · 모든 거래에 대한 책임과 환불, 민원 등은
            <b style={{ color: '#191f28' }}> 우진에듀랩(WJedulab)</b>에서 진행합니다.
          </div>
          <div>· 민원 담당자: 염우진 · woojin052501@gmail.com</div>
        </div>

        {/* 혜택 카드 */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          {[
            { label: '출석 보너스', value: '매일 +10P', sub: '7일 연속 50P' },
            { label: '족보 등록',   value: '+25P',      sub: '즉시 지급' },
            { label: '신규 가입',   value: '+100P',     sub: '즉시 지급' },
          ].map((item, i) => (
            <div key={i} style={{ flex: 1, background: '#fff', borderRadius: '12px', padding: '14px',
              border: '1px solid #e5e8eb', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: '#8b95a1', marginBottom: '4px' }}>{item.label}</div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#191f28' }}>{item.value}</div>
              <div style={{ fontSize: '11px', color: '#8b95a1', marginTop: '2px' }}>{item.sub}</div>
            </div>
          ))}
        </div>

        {/* 패키지 */}
        <div style={{ fontSize: '14px', fontWeight: 800, color: '#191f28', marginBottom: '10px' }}>
          충전 패키지
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
          {PACKAGES.map(pkg => {
            const isSelected = selected === pkg.price
            return (
              <button key={pkg.price}
                onClick={() => {
                  setSelected(isSelected ? null : pkg.price)
                  setCardSuccess(false); setCardError('')
                }}
                style={{ position: 'relative', borderRadius: '12px', padding: '14px',
                  textAlign: 'left', cursor: 'pointer', transition: 'all 0.15s',
                  border: `2px solid ${isSelected ? pkg.accent : '#e5e8eb'}`,
                  background: isSelected ? `${pkg.accent}08` : '#fff',
                  gridColumn: pkg.highlight ? 'span 2' : 'span 1',
                  fontFamily: 'inherit',
                  boxShadow: isSelected ? `0 0 0 1px ${pkg.accent}30` : 'none' }}>
                {pkg.label && (
                  <div style={{ position: 'absolute', top: '-10px', left: '12px' }}>
                    <span style={{ padding: '2px 8px', borderRadius: '99px', fontSize: '10px',
                      fontWeight: 800, background: pkg.accent, color: '#fff' }}>
                      {pkg.label}
                    </span>
                  </div>
                )}
                <div style={{ display: 'flex',
                  flexDirection: pkg.highlight ? 'row' : 'column',
                  alignItems: pkg.highlight ? 'center' : 'flex-start',
                  justifyContent: pkg.highlight ? 'space-between' : 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: '11px', color: '#8b95a1', marginBottom: '4px' }}>
                      {fmt(pkg.price)}원
                    </div>
                    <div style={{ fontSize: pkg.highlight ? '28px' : '20px',
                      fontWeight: 900, color: pkg.accent }}>
                      {fmt(pkg.points)}P
                    </div>
                  </div>
                  <div style={{ textAlign: pkg.highlight ? 'right' : 'left',
                    marginTop: pkg.highlight ? 0 : '8px' }}>
                    <div style={{ fontSize: '11px', color: '#c7cdd4', textDecoration: 'line-through' }}>
                      기본 {fmt(pkg.base)}P
                    </div>
                    <div style={{ display: 'inline-flex', padding: '2px 6px', borderRadius: '99px',
                      marginTop: '3px', background: '#f0f4ff', border: '1px solid #bfdbfe',
                      fontSize: '11px', fontWeight: 700, color: '#3182f6' }}>
                      {pkg.bonusRate}
                    </div>
                  </div>
                </div>
                {isSelected && (
                  <div style={{ position: 'absolute', top: '10px', right: '10px',
                    width: '18px', height: '18px', borderRadius: '50%',
                    background: pkg.accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Check size={11} color="#fff" />
                  </div>
                )}
              </button>
            )
          })}
        </div>

        {/* 선택 요약 */}
        {selected !== null && selectedPkg && (
          <div style={{ marginBottom: '14px', borderRadius: '12px', padding: '16px',
            background: '#fff', border: '1px solid #bfdbfe' }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#1e40af', marginBottom: '12px' }}>
              선택한 패키지 요약
            </div>
            {[
              { label: '기본 포인트',             value: `${fmt(selectedPkg.base)}P`,   color: '#191f28' },
              { label: '충전 보너스',             value: `+${fmt(selectedPkg.bonus)}P`, color: '#059669' },
              { label: '신규 개업 보너스 (+10%)', value: `+${fmt(firstBonus)}P`,        color: '#d97706' },
            ].map((row, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between',
                fontSize: '13px', marginBottom: '8px' }}>
                <span style={{ color: '#8b95a1' }}>{row.label}</span>
                <span style={{ fontWeight: 700, color: row.color }}>{row.value}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px solid #e5e8eb', paddingTop: '10px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 800, color: '#191f28' }}>최종 지급 포인트</span>
              <span style={{ fontSize: '22px', fontWeight: 900, color: '#3182f6' }}>
                {fmt(totalPoints)}P
              </span>
            </div>
            <div style={{ marginTop: '8px', fontSize: '11px', color: '#8b95a1',
              padding: '8px', borderRadius: '8px', background: '#f8fafc' }}>
              소진 기한: 결제일로부터 1년 이내 · 카드 환불만 가능
            </div>
          </div>
        )}

        {/* 결제 수단 탭 */}
        <div style={{ display: 'flex', marginBottom: '14px',
          border: '1px solid #e5e8eb', borderRadius: '12px', overflow: 'hidden' }}>
          {(['card', 'bank'] as const).map(method => (
            <button key={method}
              onClick={() => { setPayMethod(method); setCardSuccess(false); setCardError('') }}
              style={{ flex: 1, height: '44px', border: 'none', cursor: 'pointer',
                fontFamily: 'inherit', fontSize: '13px', fontWeight: 700,
                background: payMethod === method ? '#191f28' : '#fff',
                color: payMethod === method ? '#fff' : '#8b95a1',
                transition: 'all 0.15s' }}>
              {method === 'card' ? '카드 결제 (즉시)' : '계좌 이체'}
            </button>
          ))}
        </div>

        {/* ── 카드 결제 ── */}
        {payMethod === 'card' && (
          <div style={{ marginBottom: '14px' }}>
            {cardSuccess && (
              <div style={{ marginBottom: '12px', padding: '16px', borderRadius: '12px',
                background: '#f0fdf4', border: '1px solid #86efac', textAlign: 'center' }}>
                <div style={{ fontSize: '20px', marginBottom: '4px' }}>✅</div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#166534' }}>{cardMsg}</div>
                <div style={{ fontSize: '12px', color: '#8b95a1', marginTop: '4px' }}>
                  현재 포인트: {fmt(myPoints)}P
                </div>
                <button onClick={() => router.push('/points/history')}
                  style={{ marginTop: '10px', height: '34px', padding: '0 16px',
                    borderRadius: '8px', border: '1px solid #86efac', background: '#fff',
                    color: '#166534', fontSize: '12px', fontWeight: 700,
                    cursor: 'pointer', fontFamily: 'inherit' }}>
                  내역 확인하기
                </button>
              </div>
            )}
            {cardError && (
              <div style={{ marginBottom: '12px', padding: '12px 16px', borderRadius: '12px',
                background: '#fff1f2', border: '1px solid #fecaca',
                fontSize: '13px', color: '#dc2626', fontWeight: 600 }}>
                {cardError}
              </div>
            )}
            {!user && (
              <button onClick={() => router.push('/wiki')}
                style={{ width: '100%', height: '52px', borderRadius: '14px', border: 'none',
                  background: '#f2f4f6', color: '#8b95a1', fontSize: '15px', fontWeight: 800,
                  cursor: 'pointer', fontFamily: 'inherit', marginBottom: '12px' }}>
                로그인 후 이용하기
              </button>
            )}

            {/* 구매자 정보 */}
            {user && !cardSuccess && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#191f28', marginBottom: '6px' }}>
                    구매자 이름 <span style={{ color: '#f04452' }}>*</span>
                  </div>
                  <input type="text" value={buyerName}
                    onChange={e => setBuyerName(e.target.value)}
                    placeholder="홍길동"
                    style={inputStyle(nameValid, buyerName.length > 0)} />
                  {buyerName.length > 0 && !nameValid && (
                    <div style={{ fontSize: '11px', color: '#f04452', marginTop: '4px' }}>
                      이름을 2자 이상 입력해주세요
                    </div>
                  )}
                </div>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#191f28', marginBottom: '6px' }}>
                    휴대폰 번호 <span style={{ color: '#f04452' }}>*</span>
                  </div>
                  <input type="tel" value={phone}
                    onChange={e => handlePhoneChange(e.target.value)}
                    placeholder="010-0000-0000"
                    style={{ ...inputStyle(phoneValid, phone.length > 0), letterSpacing: '0.04em' }} />
                  {phone.length > 0 && !phoneValid && (
                    <div style={{ fontSize: '11px', color: '#f04452', marginTop: '4px' }}>
                      올바른 휴대폰 번호를 입력해주세요
                    </div>
                  )}
                </div>
              </div>
            )}

            {user && !cardSuccess && (
              canPay ? (
                <PaymentButton
                  amount={selected!}
                  points={selectedPkg!.points}
                  userId={user.id}
                  nickname={buyerName.trim()}
                  email={email}
                  phone={phone}
                  onSuccess={handleCardSuccess}
                  onFail={(msg) => setCardError(msg)}
                />
              ) : (
                <button disabled
                  style={{ width: '100%', height: '52px', borderRadius: '14px', border: 'none',
                    background: '#f2f4f6', color: '#8b95a1', fontSize: '15px', fontWeight: 800,
                    cursor: 'not-allowed', fontFamily: 'inherit',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <Zap size={18} />
                  {!selected ? '패키지를 선택해주세요'
                    : !nameValid ? '이름을 입력해주세요'
                    : '휴대폰 번호를 입력해주세요'}
                </button>
              )
            )}

            <div style={{ marginTop: '12px', padding: '12px 16px', borderRadius: '10px',
              background: '#f8fafc', border: '1px solid #f2f4f6',
              fontSize: '12px', color: '#8b95a1', lineHeight: 1.7 }}>
              · 카드 결제는 포인트가 즉시 지급돼요.<br/>
              · 미사용 포인트는 결제일로부터 7일 이내 환불 가능 (카드 취소).<br/>
              · 콘텐츠 열람 후에는 환불이 불가해요.<br/>
              · 포인트 소진 기한은 결제 시점부터 1년입니다.
            </div>
          </div>
        )}

        {/* ── 계좌 이체 ── */}
        {payMethod === 'bank' && (
          <div>
            <div style={{ borderRadius: '12px', padding: '18px', marginBottom: '10px',
              background: '#fff', border: '1px solid #e5e8eb' }}>
              <div style={{ fontSize: '11px', color: '#8b95a1', fontWeight: 600,
                letterSpacing: '0.05em', marginBottom: '10px' }}>입금 계좌 정보</div>
              <div style={{ display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', marginBottom: '10px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: '#8b95a1', marginBottom: '4px' }}>
                    {ACCOUNT_BANK} · {ACCOUNT_HOLDER}
                  </div>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: '#191f28',
                    letterSpacing: '0.02em' }}>
                    {ACCOUNT}
                  </div>
                </div>
                <button onClick={handleCopy}
                  style={{ display: 'flex', alignItems: 'center', gap: '5px',
                    padding: '8px 14px', borderRadius: '8px',
                    border: `1px solid ${copied ? '#86efac' : '#e5e8eb'}`,
                    cursor: 'pointer', fontFamily: 'inherit', fontSize: '12px', fontWeight: 700,
                    background: copied ? '#f0fdf4' : '#f8fafc',
                    color: copied ? '#166534' : '#4e5968' }}>
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? '복사됨' : '복사'}
                </button>
              </div>
              <div style={{ fontSize: '12px', color: '#8b95a1', padding: '10px 12px',
                borderRadius: '8px', background: '#f8fafc', border: '1px solid #f2f4f6' }}>
                입금 시 닉네임을 메모에 남겨주시면 빠르게 처리돼요
              </div>
            </div>

            {requested ? (
              <div style={{ padding: '16px', borderRadius: '12px', background: '#f0fdf4',
                border: '1px solid #86efac', textAlign: 'center', marginBottom: '10px' }}>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#166534', marginBottom: '4px' }}>
                  입금 요청이 등록됐어요!
                </div>
                <div style={{ fontSize: '12px', color: '#8b95a1' }}>
                  입금 후 카카오톡으로 알려주시면 바로 처리해드릴게요
                </div>
              </div>
            ) : (
              <button onClick={handleBankRequest} disabled={requesting || !selected}
                style={{ width: '100%', height: '50px', borderRadius: '12px', border: 'none',
                  fontSize: '15px', fontWeight: 800,
                  cursor: selected ? 'pointer' : 'not-allowed',
                  fontFamily: 'inherit', marginBottom: '10px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                  background: selected ? '#3182f6' : '#f2f4f6',
                  color: selected ? '#fff' : '#8b95a1',
                  boxShadow: selected ? '0 4px 16px rgba(49,130,246,0.3)' : 'none' }}>
                <Zap size={16} />
                {requesting ? '처리 중...' :
                  selected ? `${fmt(selected)}원 입금 요청하기` : '패키지를 먼저 선택해주세요'}
              </button>
            )}

            <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer"
              style={{ width: '100%', height: '46px', borderRadius: '12px', border: 'none',
                fontSize: '13px', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit',
                marginBottom: '10px', background: '#FEE500', color: '#3C1E1E',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
                textDecoration: 'none', boxSizing: 'border-box' }}>
              <MessageCircle size={16} />
              입금 확인 요청하기 (카카오톡)
            </a>
          </div>
        )}

        {/* 링크 */}
        <div style={{ textAlign: 'center', marginBottom: '16px', display: 'flex',
          gap: '12px', justifyContent: 'center' }}>
          <a href="/points/history"
            style={{ fontSize: '12px', color: '#3182f6', textDecoration: 'underline', fontWeight: 700 }}>
            포인트 내역
          </a>
          <span style={{ color: '#e5e8eb' }}>|</span>
          <a href="/refund" style={{ fontSize: '12px', color: '#8b95a1', textDecoration: 'underline' }}>
            환불 정책
          </a>
          <span style={{ color: '#e5e8eb' }}>|</span>
          <a href="/terms" style={{ fontSize: '12px', color: '#8b95a1', textDecoration: 'underline' }}>
            이용약관
          </a>
        </div>

        {/* 안내 사항 */}
        <div style={{ borderRadius: '12px', padding: '16px', background: '#fff',
          border: '1px solid #e5e8eb' }}>
          <div style={{ fontSize: '11px', color: '#8b95a1', fontWeight: 600,
            letterSpacing: '0.05em', marginBottom: '10px' }}>안내 사항</div>
          {[
            '카드 결제 시 포인트가 즉시 지급됩니다.',
            '계좌 이체 시 입금 확인 후 포인트가 지급됩니다.',
            '포인트 소진 기한은 결제 시점부터 1년 이내이며, 미사용 포인트는 소멸됩니다.',
            '환불 처리는 결제 수단(카드)으로만 가능하며, 현금 환불은 불가합니다.',
            '포인트 사용 후에는 환불이 불가합니다. (미사용 시 결제일 7일 이내 환불 가능)',
            '챌린지 상금은 ScoreWiki 내에서 사용 가능한 포인트로 지급되며, 현금 전환은 불가합니다.',
            '만 14세 미만은 법정대리인 동의 후 이용 가능합니다.',
          ].map((text, i) => (
            <div key={i} style={{ display: 'flex', gap: '6px', fontSize: '12px',
              color: '#8b95a1', marginBottom: '6px', alignItems: 'flex-start' }}>
              <span style={{ color: '#c7cdd4', flexShrink: 0 }}>·</span>
              {text}
            </div>
          ))}
        </div>

        {/* 거래 책임 고지 */}
        <div style={{ marginTop: '20px', padding: '16px', borderRadius: '12px',
          background: '#f8fafc', border: '1px solid #e5e8eb',
          fontSize: '11px', color: '#8b95a1', lineHeight: 1.9 }}>
          <div style={{ fontWeight: 800, color: '#4e5968', marginBottom: '4px' }}>거래 책임 고지</div>
          <div>
            모든 거래에 대한 책임과 환불, 민원 등은
            <b style={{ color: '#191f28' }}> 우진에듀랩(WJedulab)</b>에서 진행합니다.
          </div>
          <div>민원 담당자: 염우진 · woojin052501@gmail.com</div>
          <div style={{ marginTop: '4px', color: '#c7cdd4' }}>
            우진에듀랩 · 사업자등록번호: 243-09-03290 · 대표자: 염우진<br/>
            © 2026 WJedulab · ScoreWiki
          </div>
        </div>

      </div>
    </div>
  )
}
