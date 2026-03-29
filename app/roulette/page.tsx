'use client'
import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, getMyPoints } from '@/lib/supabase'

const BANNER_HEIGHT = 80

// 룰렛 구성 (cost별 당첨 테이블)
const ROULETTE_TIERS = [
  {
    cost: 50,
    label: '기본 스핀',
    desc: '최대 200P 당첨',
    color: '#3182f6',
    prizes: [
      { label: '꽝', points: 0, weight: 35, color: '#e5e8eb', text: '#8b95a1' },
      { label: '10P', points: 10, weight: 30, color: '#dbeafe', text: '#1e40af' },
      { label: '25P', points: 25, weight: 20, color: '#bfdbfe', text: '#1e40af' },
      { label: '50P', points: 50, weight: 10, color: '#93c5fd', text: '#1e40af' },
      { label: '100P', points: 100, weight: 4, color: '#60a5fa', text: '#fff' },
      { label: '200P', points: 200, weight: 1, color: '#3182f6', text: '#fff' },
    ]
  },
  {
    cost: 100,
    label: '프리미엄 스핀',
    desc: '최대 500P 당첨',
    color: '#8b5cf6',
    prizes: [
      { label: '꽝', points: 0, weight: 25, color: '#e5e8eb', text: '#8b95a1' },
      { label: '50P', points: 50, weight: 30, color: '#ede9fe', text: '#6d28d9' },
      { label: '100P', points: 100, weight: 25, color: '#ddd6fe', text: '#6d28d9' },
      { label: '150P', points: 150, weight: 12, color: '#c4b5fd', text: '#fff' },
      { label: '300P', points: 300, weight: 6, color: '#a78bfa', text: '#fff' },
      { label: '500P', points: 500, weight: 2, color: '#8b5cf6', text: '#fff' },
    ]
  },
  {
    cost: 200,
    label: 'VIP 스핀',
    desc: '최대 1000P 당첨',
    color: '#f59e0b',
    prizes: [
      { label: '꽝', points: 0, weight: 15, color: '#e5e8eb', text: '#8b95a1' },
      { label: '100P', points: 100, weight: 30, color: '#fef3c7', text: '#92400e' },
      { label: '200P', points: 200, weight: 25, color: '#fde68a', text: '#92400e' },
      { label: '300P', points: 300, weight: 16, color: '#fcd34d', text: '#92400e' },
      { label: '500P', points: 500, weight: 10, color: '#fbbf24', text: '#fff' },
      { label: '1000P', points: 1000, weight: 4, color: '#f59e0b', text: '#fff' },
    ]
  },
]

function pickPrize(prizes: typeof ROULETTE_TIERS[0]['prizes']) {
  const total = prizes.reduce((s, p) => s + p.weight, 0)
  let rand = Math.random() * total
  for (const prize of prizes) {
    rand -= prize.weight
    if (rand <= 0) return prize
  }
  return prizes[0]
}

export default function RoulettePage() {
  const router = useRouter()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [user, setUser] = useState<any>(null)
  const [myPoints, setMyPoints] = useState(0)
  const [selectedTier, setSelectedTier] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState<{ label: string; points: number; net: number } | null>(null)
  const [rotation, setRotation] = useState(0)
  const [history, setHistory] = useState<any[]>([])

  const tier = ROULETTE_TIERS[selectedTier]

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
      if (data.user) {
        getMyPoints().then(setMyPoints)
        fetchHistory(data.user.id)
      }
    })
  }, [])

  useEffect(() => {
    drawWheel()
  }, [selectedTier, rotation])

  const fetchHistory = async (uid: string) => {
    const { data } = await supabase
      .from('roulette_spins')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false })
      .limit(5)
    if (data) setHistory(data)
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
      // 배경
      ctx.beginPath()
      ctx.moveTo(center, center)
      ctx.arc(center, center, radius, startAngle, startAngle + slice)
      ctx.closePath()
      ctx.fillStyle = prize.color
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.stroke()

      // 텍스트
      ctx.save()
      ctx.translate(center, center)
      ctx.rotate(startAngle + slice / 2)
      ctx.textAlign = 'right'
      ctx.fillStyle = prize.text
      ctx.font = `bold ${prize.label.length > 4 ? 11 : 13}px -apple-system, sans-serif`
      ctx.fillText(prize.label, radius - 12, 4)
      ctx.restore()

      startAngle += slice
    })

    // 중앙 원
    ctx.beginPath()
    ctx.arc(center, center, 22, 0, 2 * Math.PI)
    ctx.fillStyle = '#fff'
    ctx.fill()
    ctx.strokeStyle = '#e5e8eb'
    ctx.lineWidth = 2
    ctx.stroke()

    // 중앙 텍스트
    ctx.fillStyle = '#191f28'
    ctx.font = 'bold 10px -apple-system, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('GO!', center, center + 4)
  }

  const handleSpin = async () => {
    if (!user) { router.push('/wiki'); return }
    if (myPoints < tier.cost) {
      alert(`포인트 부족! (보유: ${myPoints}P, 필요: ${tier.cost}P)`)
      router.push('/points')
      return
    }
    if (spinning) return

    setResult(null)
    setSpinning(true)

    // 당첨 결과 미리 결정
    const prize = pickPrize(tier.prizes)

    // 애니메이션
    const spins = 5 + Math.random() * 3
    const targetRotation = rotation + spins * 360
    const duration = 3000
    const start = performance.now()
    const startRot = rotation

    const animate = (now: number) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      // easeOut
      const ease = 1 - Math.pow(1 - progress, 4)
      const currentRot = startRot + (targetRotation - startRot) * ease
      setRotation(currentRot)

      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        setRotation(targetRotation % 360)
        finishSpin(prize)
      }
    }
    requestAnimationFrame(animate)
  }

  const finishSpin = async (prize: typeof ROULETTE_TIERS[0]['prizes'][0]) => {
    const { data, error } = await supabase.rpc('spin_roulette', {
      p_user_id: user.id,
      p_cost: tier.cost,
      p_prize: prize.points,
      p_prize_label: prize.label,
    })
    setSpinning(false)
    if (error) { alert('오류: ' + error.message); return }
    const res = data as any
    if (res.success) {
      setMyPoints(prev => prev - tier.cost + prize.points)
      setResult({ label: prize.label, points: prize.points, net: prize.points - tier.cost })
      fetchHistory(user.id)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>

      {/* NAV */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px',
        position: 'sticky', top: `${BANNER_HEIGHT}px`, zIndex: 50 }}>
        <button onClick={() => router.back()}
          style={{ width: '32px', height: '32px', border: 'none', background: '#f2f4f6',
            borderRadius: '8px', cursor: 'pointer', fontSize: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#191f28' }}>
          ←
        </button>
        <span style={{ fontSize: '16px', fontWeight: 800, flex: 1, color: '#191f28' }}>
          Score<span style={{ color: '#3182f6' }}>Wiki</span> 룰렛
        </span>
        {user && (
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#3182f6',
            background: '#eff6ff', padding: '5px 12px', borderRadius: '8px',
            border: '1px solid #bfdbfe' }}>
            {myPoints.toLocaleString()}P
          </div>
        )}
      </nav>

      <div style={{ maxWidth: '480px', margin: '0 auto', padding: '24px 16px 60px' }}>

        {/* 티어 선택 */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
          {ROULETTE_TIERS.map((t, i) => (
            <button key={i} onClick={() => { setSelectedTier(i); setResult(null) }}
              style={{ flex: 1, padding: '10px 8px', borderRadius: '10px', border: 'none',
                background: selectedTier === i ? t.color : '#fff',
                color: selectedTier === i ? '#fff' : '#4e5968',
                fontSize: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
                boxShadow: selectedTier === i ? `0 4px 12px ${t.color}40` : 'none',
                border: `1px solid ${selectedTier === i ? t.color : '#e5e8eb'}` as any }}>
              <div>{t.label}</div>
              <div style={{ fontSize: '11px', marginTop: '2px',
                opacity: selectedTier === i ? 0.8 : 0.6 }}>
                {t.cost}P
              </div>
            </button>
          ))}
        </div>

        {/* 룰렛 휠 */}
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center',
          alignItems: 'center', marginBottom: '20px' }}>
          {/* 포인터 */}
          <div style={{ position: 'absolute', top: '-8px', left: '50%',
            transform: 'translateX(-50%)', zIndex: 10,
            width: 0, height: 0,
            borderLeft: '12px solid transparent',
            borderRight: '12px solid transparent',
            borderTop: `24px solid ${tier.color}` }} />
          <canvas ref={canvasRef} width={280} height={280}
            style={{ borderRadius: '50%', boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
              border: '4px solid #fff' }} />
        </div>

        {/* 결과 */}
        {result && (
          <div style={{ marginBottom: '16px', borderRadius: '14px', padding: '16px',
            background: result.points > 0 ? '#f0fdf4' : '#f8fafc',
            border: `1px solid ${result.points > 0 ? '#86efac' : '#e5e8eb'}`,
            textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: 900,
              color: result.points > 0 ? '#166534' : '#8b95a1', marginBottom: '4px' }}>
              {result.label}
            </div>
            <div style={{ fontSize: '13px', color: '#8b95a1' }}>
              {result.net >= 0
                ? `+${result.net}P 순이익`
                : `${Math.abs(result.net)}P 손실`}
            </div>
          </div>
        )}

        {/* 스핀 버튼 */}
        <button onClick={handleSpin} disabled={spinning}
          style={{ width: '100%', height: '52px', borderRadius: '14px', border: 'none',
            background: spinning ? '#e5e8eb' : tier.color,
            color: spinning ? '#8b95a1' : '#fff',
            fontSize: '16px', fontWeight: 800, cursor: spinning ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit', marginBottom: '16px',
            boxShadow: spinning ? 'none' : `0 4px 20px ${tier.color}50`,
            transition: 'all 0.2s' }}>
          {spinning ? '돌아가는 중...' : `스핀! (${tier.cost}P)`}
        </button>

        {/* 당첨 확률 */}
        <div style={{ background: '#fff', borderRadius: '14px', padding: '16px',
          border: '1px solid #e5e8eb', marginBottom: '16px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#191f28',
            marginBottom: '12px' }}>당첨 확률</div>
          {tier.prizes.map((prize, i) => {
            const total = tier.prizes.reduce((s, p) => s + p.weight, 0)
            const pct = ((prize.weight / total) * 100).toFixed(1)
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center',
                gap: '8px', marginBottom: '6px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '3px',
                  background: prize.color, border: '1px solid #e5e8eb', flexShrink: 0 }} />
                <span style={{ fontSize: '12px', flex: 1, color: '#4e5968' }}>{prize.label}</span>
                <div style={{ width: '100px', height: '6px', background: '#f2f4f6',
                  borderRadius: '99px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', borderRadius: '99px',
                    width: `${pct}%`, background: prize.color }} />
                </div>
                <span style={{ fontSize: '11px', color: '#8b95a1', width: '36px',
                  textAlign: 'right' }}>{pct}%</span>
              </div>
            )
          })}
        </div>

        {/* 최근 기록 */}
        {history.length > 0 && (
          <div style={{ background: '#fff', borderRadius: '14px', padding: '16px',
            border: '1px solid #e5e8eb' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#191f28',
              marginBottom: '10px' }}>최근 스핀 기록</div>
            {history.map((h, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', padding: '8px 0',
                borderBottom: i < history.length - 1 ? '1px solid #f2f4f6' : 'none' }}>
                <div>
                  <span style={{ fontSize: '13px', fontWeight: 700,
                    color: h.prize > 0 ? '#166534' : '#8b95a1' }}>
                    {h.prize_label}
                  </span>
                  <span style={{ fontSize: '11px', color: '#8b95a1', marginLeft: '8px' }}>
                    -{h.cost}P
                  </span>
                </div>
                <span style={{ fontSize: '12px', fontWeight: 600,
                  color: h.prize - h.cost >= 0 ? '#166534' : '#f04452' }}>
                  {h.prize - h.cost >= 0 ? '+' : ''}{h.prize - h.cost}P
                </span>
              </div>
            ))}
          </div>
        )}

        {/* 안내 */}
        <div style={{ marginTop: '16px', fontSize: '11px', color: '#8b95a1', lineHeight: 1.7 }}>
          · 스핀 비용은 환불되지 않아요.<br />
          · 당첨 포인트는 즉시 지급돼요.<br />
          · 확률은 위 표와 동일하게 적용돼요.
        </div>
      </div>
    </div>
  )
}
