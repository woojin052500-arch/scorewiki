'use client'
import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const BANNER_HEIGHT = 80
const ACCOUNT = '3516376760453'
const ACCOUNT_BANK = 'NH농협(지역조합)'
const ACCOUNT_HOLDER = '염우진'
const KAKAO_URL = 'https://open.kakao.com/o/gJkgcDni'

const TIERS = [
  {
    id: 'basic', label: '기본', costKRW: 1000, color: '#3182f6',
    desc: '최대 500P · 기대값 ~130P',
    prizes: [
      { label: '꽝',   points: 0,   weight: 25, color: '#f2f4f6', text: '#8b95a1' },
      { label: '50P',  points: 50,  weight: 30, color: '#dbeafe', text: '#1e40af' },
      { label: '100P', points: 100, weight: 25, color: '#bfdbfe', text: '#1e40af' },
      { label: '200P', points: 200, weight: 12, color: '#93c5fd', text: '#1e40af' },
      { label: '350P', points: 350, weight: 6,  color: '#60a5fa', text: '#fff' },
      { label: '500P', points: 500, weight: 2,  color: '#3182f6', text: '#fff' },
    ]
  },
  {
    id: 'standard', label: '일반', costKRW: 2000, color: '#8b5cf6',
    desc: '최대 1,500P · 기대값 ~280P',
    prizes: [
      { label: '꽝',    points: 0,    weight: 20, color: '#f2f4f6', text: '#8b95a1' },
      { label: '100P',  points: 100,  weight: 28, color: '#ede9fe', text: '#6d28d9' },
      { label: '200P',  points: 200,  weight: 25, color: '#ddd6fe', text: '#6d28d9' },
      { label: '400P',  points: 400,  weight: 15, color: '#c4b5fd', text: '#fff' },
      { label: '800P',  points: 800,  weight: 9,  color: '#a78bfa', text: '#fff' },
      { label: '1500P', points: 1500, weight: 3,  color: '#8b5cf6', text: '#fff' },
    ]
  },
  {
    id: 'premium', label: '프리미엄', costKRW: 5000, color: '#f59e0b',
    desc: '최대 5,000P · 기대값 ~900P',
    prizes: [
      { label: '꽝',    points: 0,    weight: 15, color: '#f2f4f6', text: '#8b95a1' },
      { label: '300P',  points: 300,  weight: 27, color: '#fef3c7', text: '#92400e' },
      { label: '600P',  points: 600,  weight: 25, color: '#fde68a', text: '#92400e' },
      { label: '1000P', points: 1000, weight: 18, color: '#fcd34d', text: '#92400e' },
      { label: '2000P', points: 2000, weight: 11, color: '#fbbf24', text: '#fff' },
      { label: '5000P', points: 5000, weight: 4,  color: '#f59e0b', text: '#fff' },
    ]
  },
  {
    id: 'vip', label: 'VIP', costKRW: 10000, color: '#ef4444',
    desc: '최대 15,000P · 기대값 ~2,500P',
    prizes: [
      { label: '꽝',     points: 0,     weight: 10, color: '#f2f4f6', text: '#8b95a1' },
      { label: '500P',   points: 500,   weight: 24, color: '#fee2e2', text: '#991b1b' },
      { label: '1000P',  points: 1000,  weight: 25, color: '#fecaca', text: '#991b1b' },
      { label: '2000P',  points: 2000,  weight: 20, color: '#f87171', text: '#fff' },
      { label: '5000P',  points: 5000,  weight: 14, color: '#ef4444', text: '#fff' },
      { label: '15000P', points: 15000, weight: 7,  color: '#dc2626', text: '#fff' },
    ]
  },
]

function pickPrize(prizes: typeof TIERS[0]['prizes']) {
  const total = prizes.reduce((s, p) => s + p.weight, 0)
  let rand = Math.random() * total
  for (const p of prizes) { rand -= p.weight; if (rand <= 0) return p }
  return prizes[0]
}

export default function RoulettePage() {
  const router = useRouter()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [user, setUser] = useState<any>(null)
  const [myPoints, setMyPoints] = useState(0)
  const [selectedTier, setSelectedTier] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [rotation, setRotation] = useState(0)
  const [myRequests, setMyRequests] = useState<any[]>([])
  const [requesting, setRequesting] = useState(false)
  const [copied, setCopied] = useState(false)

  const tier = TIERS[selectedTier]

  // 이 티어에서 아직 스핀 안 한 pending 요청 (한 결제당 1스핀)
  const pendingReq = myRequests.find(r =>
    r.tier_label === tier.label && r.status === 'pending' && !r.has_spun
  )
  const canSpin = !!pendingReq

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
      if (data.user) fetchMyData(data.user.id)
    })
  }, [])

  useEffect(() => { drawWheel() }, [selectedTier, rotation])

  const fetchMyData = async (uid: string) => {
    const { data: profile } = await supabase
      .from('profiles').select('points').eq('id', uid).single()
    if (profile) setMyPoints(profile.points)
    const { data: reqs } = await supabase
      .from('roulette_requests').select('*').eq('user_id', uid)
      .order('created_at', { ascending: false }).limit(30)
    if (reqs) setMyRequests(reqs)
  }

  const handleRequest = async () => {
    if (!user) { router.push('/wiki'); return }
    if (pendingReq) {
      alert('이미 신청한 티어예요. 입금 후 스핀 버튼을 눌러주세요!')
      return
    }
    setRequesting(true)
    const { data: profile } = await supabase
      .from('profiles').select('nickname').eq('id', user.id).single()
    const { error } = await supabase.from('roulette_requests').insert({
      user_id: user.id,
      user_nickname: profile?.nickname ?? '익명',
      tier_label: tier.label,
      cost_krw: tier.costKRW,
      status: 'pending',
      has_spun: false,
    })
    setRequesting(false)
    if (error) { alert('오류: ' + error.message); return }
    await fetchMyData(user.id)
    alert(`신청 완료!\n계좌: ${ACCOUNT} (${ACCOUNT_HOLDER})\n${tier.costKRW.toLocaleString()}원 입금 후 스핀해주세요!`)
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(ACCOUNT)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSpin = async () => {
    if (!canSpin || spinning || !pendingReq) return

    // 이미 스핀했으면 차단 (프론트 이중 방어)
    if (pendingReq.has_spun) {
      alert('이미 스핀한 요청입니다.')
      return
    }

    setSpinning(true)
    setResult(null)

    const prize = pickPrize(tier.prizes)
    const spins = 5 + Math.random() * 3
    const targetRot = rotation + spins * 360
    const duration = 3500
    const start = performance.now()
    const startRot = rotation
    const reqId: number = pendingReq.id  // int8 (number)

    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const ease = 1 - Math.pow(1 - progress, 4)
      setRotation(startRot + (targetRot - startRot) * ease)
      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        setRotation(targetRot % 360)
        finishSpin(reqId, prize)
      }
    }
    requestAnimationFrame(animate)
  }

  const finishSpin = async (reqId: number, prize: typeof TIERS[0]['prizes'][0]) => {
    const { data, error } = await supabase.rpc('do_roulette_spin', {
      p_request_id: reqId,        // BIGINT
      p_user_id: user.id,         // UUID
      p_prize_points: prize.points,
      p_prize_label: prize.label,
    })
    setSpinning(false)
    if (error) { alert('오류: ' + error.message); return }
    const res = data as { success: boolean; message?: string }
    if (res.success) {
      setMyPoints(prev => prev + prize.points)
      setResult({ label: prize.label, points: prize.points })
      fetchMyData(user.id)
    } else {
      alert(res.message ?? '오류가 발생했어요.')
    }
  }

  const drawWheel = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const size = canvas.width
    const center = size / 2
    const radius = center - 10
    ctx.clearRect(0, 0, size, size)
    const prizes = tier.prizes
    const total = prizes.reduce((s, p) => s + p.weight, 0)
    let startAngle = (rotation * Math.PI) / 180
    prizes.forEach(prize => {
      const slice = (prize.weight / total) * 2 * Math.PI
      ctx.beginPath()
      ctx.moveTo(center, center)
      ctx.arc(center, center, radius, startAngle, startAngle + slice)
      ctx.closePath()
      ctx.fillStyle = prize.color
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.save()
      ctx.translate(center, center)
      ctx.rotate(startAngle + slice / 2)
      ctx.textAlign = 'right'
      ctx.fillStyle = prize.text
      ctx.font = `bold ${prize.label.length > 4 ? 10 : 12}px -apple-system, sans-serif`
      ctx.fillText(prize.label, radius - 10, 4)
      ctx.restore()
      startAngle += slice
    })
    ctx.beginPath()
    ctx.arc(center, center, 24, 0, 2 * Math.PI)
    ctx.fillStyle = '#fff'
    ctx.fill()
    ctx.strokeStyle = '#e5e8eb'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = '#191f28'
    ctx.font = 'bold 9px -apple-system, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('SPIN', center, center + 3)
  }

  const fmt = (n: number) => n.toLocaleString('ko-KR')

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
          Score<span style={{ color: '#3182f6' }}>Wiki</span> 룰렛
        </span>
        {user && (
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#3182f6',
            background: '#eff6ff', padding: '5px 12px', borderRadius: '8px',
            border: '1px solid #bfdbfe' }}>
            {fmt(myPoints)}P
          </div>
        )}
      </nav>

      <div style={{ maxWidth: '480px', margin: '0 auto', padding: '20px 16px 80px' }}>

        {/* 안내 배너 */}
        <div style={{ background: '#fff', borderRadius: '14px', padding: '16px',
          border: '1px solid #fde68a', marginBottom: '20px' }}>
          <div style={{ fontSize: '13px', fontWeight: 800, color: '#92400e', marginBottom: '6px' }}>
            룰렛 이용 안내
          </div>
          <div style={{ fontSize: '12px', color: '#8b95a1', lineHeight: 1.8 }}>
            1. 티어 선택 후 <b style={{ color: '#191f28' }}>신청하기</b><br />
            2. 계좌로 <b style={{ color: '#191f28' }}>현금 입금</b><br />
            3. <b style={{ color: '#3182f6' }}>스핀!</b> → 결과에 따라 포인트 즉시 지급<br />
            4. 관리자가 입금 사후 확인
          </div>
          <div style={{ marginTop: '10px', padding: '10px 12px', borderRadius: '10px',
            background: '#fff1f2', border: '1px solid #fecaca',
            fontSize: '11px', color: '#dc2626', fontWeight: 600, lineHeight: 1.7 }}>
            입금 없이 스핀 시 포인트 전액 회수 + 계정 영구 정지 + 법적 제재 대상이 됩니다.
          </div>
        </div>

        {/* 티어 선택 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px',
          marginBottom: '20px' }}>
          {TIERS.map((t, i) => {
            const isActive = selectedTier === i
            return (
              <button key={i}
                onClick={() => { setSelectedTier(i); setResult(null) }}
                style={{ padding: '14px 10px', borderRadius: '12px', cursor: 'pointer',
                  fontFamily: 'inherit', textAlign: 'center', transition: 'all 0.15s',
                  background: isActive ? t.color : '#fff',
                  color: isActive ? '#fff' : '#191f28',
                  borderWidth: '2px', borderStyle: 'solid',
                  borderColor: isActive ? t.color : '#e5e8eb',
                  boxShadow: isActive ? `0 4px 14px ${t.color}40` : 'none' }}>
                <div style={{ fontSize: '14px', fontWeight: 800 }}>{t.label}</div>
                <div style={{ fontSize: '16px', fontWeight: 900, marginTop: '4px',
                  color: isActive ? '#fff' : t.color }}>
                  {fmt(t.costKRW)}원
                </div>
                <div style={{ fontSize: '10px', marginTop: '4px',
                  opacity: isActive ? 0.85 : 0.6 }}>{t.desc}</div>
              </button>
            )
          })}
        </div>

        {/* 신청 완료 상태 */}
        {pendingReq && (
          <div style={{ marginBottom: '16px', padding: '14px 16px', borderRadius: '12px',
            background: '#f0fdf4', border: '1px solid #86efac',
            display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#166534' }}>
                {tier.label} 스핀 신청 완료!
              </div>
              <div style={{ fontSize: '12px', color: '#16a34a', marginTop: '2px' }}>
                {fmt(tier.costKRW)}원 입금 후 아래 스핀 버튼을 눌러주세요
              </div>
            </div>
            <div style={{ fontSize: '20px' }}>✅</div>
          </div>
        )}

        {/* 계좌 정보 (신청 후만 노출) */}
        {pendingReq && (
          <div style={{ marginBottom: '16px', padding: '16px', borderRadius: '12px',
            background: '#fff', border: '1px solid #e5e8eb' }}>
            <div style={{ fontSize: '11px', color: '#8b95a1', marginBottom: '8px',
              fontWeight: 600 }}>입금 계좌</div>
            <div style={{ display: 'flex', alignItems: 'center',
              justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '11px', color: '#8b95a1', marginBottom: '3px' }}>
                  {ACCOUNT_BANK} · {ACCOUNT_HOLDER}
                </div>
                <div style={{ fontSize: '18px', fontWeight: 900, letterSpacing: '0.02em' }}>
                  {ACCOUNT}
                </div>
              </div>
              <button onClick={handleCopy}
                style={{ height: '32px', padding: '0 12px', borderRadius: '8px', border: 'none',
                  background: copied ? '#f0fdf4' : '#f2f4f6',
                  color: copied ? '#166534' : '#4e5968',
                  fontSize: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                {copied ? '복사됨' : '복사'}
              </button>
            </div>
            <div style={{ marginTop: '10px', fontSize: '12px', color: '#8b95a1',
              padding: '8px 10px', borderRadius: '8px', background: '#f8fafc' }}>
              입금 금액: <b style={{ color: '#3182f6' }}>{fmt(tier.costKRW)}원</b> ·
              메모: <b style={{ color: '#191f28' }}>닉네임</b>
            </div>
            <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                marginTop: '10px', height: '38px', borderRadius: '10px',
                background: '#FEE500', color: '#3C1E1E', textDecoration: 'none',
                fontSize: '13px', fontWeight: 800 }}>
              입금 완료 알리기 (카카오톡)
            </a>
          </div>
        )}

        {/* 룰렛 휠 */}
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center',
          alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ position: 'absolute', top: '-6px', left: '50%',
            transform: 'translateX(-50%)', zIndex: 10, width: 0, height: 0,
            borderLeft: '10px solid transparent', borderRight: '10px solid transparent',
            borderTop: `20px solid ${tier.color}` }} />
          <canvas ref={canvasRef} width={280} height={280}
            style={{ borderRadius: '50%', boxShadow: '0 6px 24px rgba(0,0,0,0.1)',
              border: '4px solid #fff',
              opacity: canSpin || !user ? 1 : 0.5,
              transition: 'opacity 0.3s' }} />
        </div>

        {/* 결과 */}
        {result && (
          <div style={{ marginBottom: '16px', borderRadius: '14px', padding: '20px',
            background: result.points > 0 ? '#f0fdf4' : '#f8fafc',
            border: `1px solid ${result.points > 0 ? '#86efac' : '#e5e8eb'}`,
            textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: 900, marginBottom: '6px',
              color: result.points > 0 ? '#166534' : '#8b95a1' }}>
              {result.label}
            </div>
            <div style={{ fontSize: '13px', color: '#8b95a1' }}>
              {result.points > 0
                ? `${fmt(result.points)}P가 즉시 지급됐어요!`
                : '아쉽지만 다음 기회에!'}
            </div>
            <div style={{ marginTop: '10px', fontSize: '12px', color: '#dc2626',
              fontWeight: 600 }}>
              입금을 완료해주세요. 미입금 시 포인트 회수 및 계정 정지됩니다.
            </div>
          </div>
        )}

        {/* 버튼 */}
        {!user ? (
          <button onClick={() => router.push('/wiki')}
            style={{ width: '100%', height: '52px', borderRadius: '14px', border: 'none',
              background: '#3182f6', color: '#fff', fontSize: '15px', fontWeight: 800,
              cursor: 'pointer', fontFamily: 'inherit', marginBottom: '10px' }}>
            로그인 후 이용하기
          </button>
        ) : canSpin ? (
          <button onClick={handleSpin} disabled={spinning}
            style={{ width: '100%', height: '52px', borderRadius: '14px', border: 'none',
              background: spinning ? '#f2f4f6' : tier.color,
              color: spinning ? '#8b95a1' : '#fff',
              fontSize: '16px', fontWeight: 900,
              cursor: spinning ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit', marginBottom: '10px',
              boxShadow: spinning ? 'none' : `0 4px 20px ${tier.color}50`,
              transition: 'all 0.2s' }}>
            {spinning ? '돌아가는 중...' : `SPIN! (${tier.label} - ${fmt(tier.costKRW)}원)`}
          </button>
        ) : (
          <button onClick={handleRequest} disabled={requesting}
            style={{ width: '100%', height: '52px', borderRadius: '14px', border: 'none',
              background: requesting ? '#f2f4f6' : '#191f28',
              color: requesting ? '#8b95a1' : '#fff',
              fontSize: '15px', fontWeight: 800,
              cursor: requesting ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit', marginBottom: '10px' }}>
            {requesting ? '신청 중...' : `${tier.label} 스핀 신청하기 (${fmt(tier.costKRW)}원)`}
          </button>
        )}

        {/* 당첨 확률표 */}
        <div style={{ background: '#fff', borderRadius: '14px', padding: '16px',
          border: '1px solid #e5e8eb', marginBottom: '16px' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28',
            marginBottom: '12px' }}>당첨 확률 ({tier.label})</div>
          {tier.prizes.map((prize, i) => {
            const total = tier.prizes.reduce((s, p) => s + p.weight, 0)
            const pct = ((prize.weight / total) * 100).toFixed(1)
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center',
                gap: '8px', marginBottom: '7px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '3px',
                  background: prize.color, border: '1px solid #e5e8eb', flexShrink: 0 }} />
                <span style={{ fontSize: '12px', flex: 1, color: '#4e5968',
                  fontWeight: prize.points > 0 ? 600 : 400 }}>{prize.label}</span>
                <div style={{ width: '90px', height: '5px', background: '#f2f4f6',
                  borderRadius: '99px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', borderRadius: '99px',
                    width: `${pct}%`,
                    background: prize.points > 0 ? tier.color : '#c7cdd4' }} />
                </div>
                <span style={{ fontSize: '11px', color: '#8b95a1',
                  width: '36px', textAlign: 'right' }}>{pct}%</span>
              </div>
            )
          })}
        </div>

        {/* 내 스핀 기록 */}
        {myRequests.length > 0 && (
          <div style={{ background: '#fff', borderRadius: '14px', padding: '16px',
            border: '1px solid #e5e8eb', marginBottom: '16px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28',
              marginBottom: '12px' }}>내 스핀 기록</div>
            {myRequests.slice(0, 8).map((r, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', padding: '8px 0',
                borderBottom: i < Math.min(myRequests.length, 8) - 1
                  ? '1px solid #f2f4f6' : 'none' }}>
                <div>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#191f28' }}>
                    {r.tier_label}
                  </span>
                  <span style={{ fontSize: '11px', color: '#8b95a1', marginLeft: '8px' }}>
                    {r.cost_krw?.toLocaleString()}원
                  </span>
                  {r.has_spun && (
                    <span style={{ fontSize: '11px', fontWeight: 700,
                      marginLeft: '6px',
                      color: r.prize_points > 0 ? '#166534' : '#8b95a1' }}>
                      → {r.prize_label}
                    </span>
                  )}
                </div>
                <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px',
                  borderRadius: '99px',
                  background: r.status === 'approved' ? '#f0fdf4'
                    : r.status === 'rejected' ? '#fff1f2' : '#fef9c3',
                  color: r.status === 'approved' ? '#166534'
                    : r.status === 'rejected' ? '#dc2626' : '#92400e' }}>
                  {r.status === 'approved' ? '승인'
                    : r.status === 'rejected' ? '미납정지' : '입금대기'}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* 주의사항 */}
        <div style={{ padding: '14px 16px', borderRadius: '12px',
          background: '#fff1f2', border: '1px solid #fecaca' }}>
          <div style={{ fontSize: '12px', fontWeight: 800, color: '#dc2626',
            marginBottom: '6px' }}>주의사항</div>
          <div style={{ fontSize: '11px', color: '#8b95a1', lineHeight: 1.8 }}>
            · 스핀 후 24시간 내 입금하지 않으면 포인트가 전액 회수됩니다.<br />
            · 미입금 확인 시 계정이 영구 정지됩니다.<br />
            · 반복 미입금 시 법적 제재 대상이 될 수 있습니다.<br />
            · 한 번 신청당 스핀은 1회만 가능합니다.
          </div>
        </div>
      </div>
    </div>
  )
}
