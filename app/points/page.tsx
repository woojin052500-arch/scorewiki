'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import {
  Zap, Copy, Check, MessageCircle, Upload,
  Star, Crown, Trophy, Gift, Sparkles, ArrowLeft, BadgeCheck
} from 'lucide-react'

const PACKAGES = [
  {
    price: 1000, points: 150, base: 100, bonus: 50, bonusRate: '+50%',
    label: null, highlight: false,
    color: 'linear-gradient(135deg, #374151, #1f2937)', accent: '#94a3b8',
  },
  {
    price: 3000, points: 450, base: 300, bonus: 150, bonusRate: '+50%',
    label: null, highlight: false,
    color: 'linear-gradient(135deg, #374151, #1f2937)', accent: '#94a3b8',
  },
  {
    price: 5000, points: 850, base: 500, bonus: 350, bonusRate: '+70%',
    label: '보너스 강조', highlight: false,
    color: 'linear-gradient(135deg, #1d4ed8, #1e3a8a)', accent: '#60a5fa',
  },
  {
    price: 10000, points: 2000, base: 1000, bonus: 1000, bonusRate: '+100%',
    label: '강력 추천', highlight: true,
    color: 'linear-gradient(135deg, #7c3aed, #5b21b6)', accent: '#a78bfa',
  },
  {
    price: 30000, points: 7500, base: 3000, bonus: 4500, bonusRate: '+150%',
    label: '베스트 가성비', highlight: false,
    color: 'linear-gradient(135deg, #059669, #065f46)', accent: '#34d399',
  },
  {
    price: 50000, points: 15000, base: 5000, bonus: 10000, bonusRate: '+200%',
    label: 'VVIP 압도적 혜택', highlight: false,
    color: 'linear-gradient(135deg, #d97706, #92400e)', accent: '#fbbf24',
  },
]

const ACCOUNT = '3516376760453'
const ACCOUNT_BANK = 'NH농협(지역조합)'
const ACCOUNT_HOLDER = '염우진'
const KAKAO_URL = 'https://open.kakao.com/o/gJkgcDni'

export default function PointsPage() {
  const router = useRouter()
  const [copied, setCopied] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)
  const [user, setUser] = useState<any>(null)
  const [requesting, setRequesting] = useState(false)
  const [requested, setRequested] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
  }, [])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(ACCOUNT)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleRequest = async () => {
    if (!selected) { alert('패키지를 선택해주세요.'); return }
    if (!user) { alert('로그인이 필요해요.'); router.push('/wiki'); return }

    const pkg = PACKAGES.find(p => p.price === selected)!
    const { data: profile } = await supabase
      .from('profiles').select('nickname').eq('id', user.id).single()

    setRequesting(true)
    const { error } = await supabase.from('point_requests').insert({
      user_id: user.id,
      user_nickname: profile?.nickname ?? '익명',
      amount: pkg.price,
      points: pkg.points,
      status: 'pending'
    })
    setRequesting(false)

    if (error) { alert('오류: ' + error.message); return }
    setRequested(true)
    setTimeout(() => {
      window.open(KAKAO_URL, '_blank')
    }, 500)
  }

  const formatPrice = (price: number) => price.toLocaleString('ko-KR') + '원'
  const formatPoints = (pts: number) => pts.toLocaleString('ko-KR') + 'P'

  const selectedPkg = PACKAGES.find(p => p.price === selected)
  const firstBonus = selectedPkg ? Math.round(selectedPkg.points * 0.1) : 0
  const totalPoints = selectedPkg ? selectedPkg.points + firstBonus : 0

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', color: '#fff',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>

      {/* Background blobs */}
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '-160px', right: '-160px',
          width: '384px', height: '384px', borderRadius: '50%',
          background: 'rgba(124,58,237,0.1)', filter: 'blur(80px)' }} />
        <div style={{ position: 'absolute', top: '50%', left: '-160px',
          width: '320px', height: '320px', borderRadius: '50%',
          background: 'rgba(37,99,235,0.1)', filter: 'blur(80px)' }} />
        <div style={{ position: 'absolute', bottom: 0, right: '33%',
          width: '384px', height: '384px', borderRadius: '50%',
          background: 'rgba(245,158,11,0.05)', filter: 'blur(80px)' }} />
      </div>

      {/* NAV */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 50,
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(10,10,15,0.8)', backdropFilter: 'blur(20px)' }}>
        <div style={{ maxWidth: '640px', margin: '0 auto', padding: '0 16px',
          height: '56px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => router.back()}
            style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center',
              justifyContent: 'center', borderRadius: '8px', border: 'none',
              background: 'rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer' }}>
            <ArrowLeft size={16} />
          </button>
          <span style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '-0.8px', flex: 1 }}>
            Score<span style={{ color: '#60a5fa' }}>Wiki</span>
          </span>
          <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>포인트 충전</span>
        </div>
      </nav>

      <div style={{ maxWidth: '640px', margin: '0 auto', padding: '32px 16px 60px',
        position: 'relative' }}>

        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '6px 14px', borderRadius: '99px', marginBottom: '16px',
            background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)',
            color: '#fbbf24', fontSize: '13px', fontWeight: 700 }}>
            <Sparkles size={13} />
            신규 런칭 특별 프로모션
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 900, letterSpacing: '-0.5px',
            marginBottom: '12px', lineHeight: 1.3 }}>
            지금 충전하면<br />
            <span style={{ background: 'linear-gradient(135deg, #60a5fa, #a78bfa)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              최대 3배 포인트
            </span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', lineHeight: 1.8 }}>
            계좌 입금 시 전 품목 50% 기본 보너스 지급<br />
            고액 충전 시 추가 혜택이 파격적으로 커져요
          </p>
        </div>

        {/* 신규 개업 보너스 */}
        <div style={{ marginBottom: '16px', borderRadius: '16px', padding: '16px',
          background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)',
          display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '12px', flexShrink: 0,
            background: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center',
            justifyContent: 'center' }}>
            <Gift size={20} color="#fbbf24" />
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#fbbf24', marginBottom: '4px' }}>
              🎉 신규 개업 기념 추가 혜택
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.7 }}>
              첫 충전 시 <span style={{ color: '#fbbf24', fontWeight: 700 }}>+10% 보너스 추가 지급</span>
              (위 포인트에 자동 추가)<br />
              + 자료 업로드 시 <span style={{ color: '#34d399', fontWeight: 700 }}>100P 즉시 지급</span>
            </div>
          </div>
        </div>

        {/* Upload bonus */}
        <div style={{ marginBottom: '24px', borderRadius: '16px', padding: '16px',
          background: 'rgba(5,150,105,0.08)', border: '1px solid rgba(52,211,153,0.25)',
          display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '12px', flexShrink: 0,
            background: 'rgba(5,150,105,0.15)', display: 'flex', alignItems: 'center',
            justifyContent: 'center' }}>
            <Upload size={20} color="#34d399" />
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#34d399', marginBottom: '2px' }}>
              자료 업로드 보너스
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>
              족보 등록 시 <span style={{ color: '#fff', fontWeight: 700 }}>100P 즉시 지급</span>
              — 충전 없이도 포인트를 모을 수 있어요!
            </div>
          </div>
        </div>

        {/* Package grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px',
          marginBottom: '24px' }}>
          {PACKAGES.map((pkg) => {
            const isSelected = selected === pkg.price
            const badgeIcon = pkg.label === '강력 추천' ? <BadgeCheck size={10} /> :
              pkg.label === '베스트 가성비' ? <Trophy size={10} /> :
              pkg.label === 'VVIP 압도적 혜택' ? <Crown size={10} /> :
              pkg.label === '보너스 강조' ? <Star size={10} /> : null

            return (
              <button key={pkg.price}
                onClick={() => setSelected(isSelected ? null : pkg.price)}
                style={{
                  position: 'relative', borderRadius: '16px', padding: '16px',
                  textAlign: 'left', cursor: 'pointer', transition: 'all 0.2s',
                  border: `2px solid ${isSelected ? 'rgba(255,255,255,0.4)' :
                    pkg.highlight ? 'rgba(124,58,237,0.5)' : 'rgba(255,255,255,0.08)'}`,
                  background: pkg.color,
                  gridColumn: pkg.highlight ? 'span 2' : 'span 1',
                  transform: isSelected ? 'scale(0.98)' : 'scale(1)',
                }}>

                {/* Badge */}
                {pkg.label && (
                  <div style={{ position: 'absolute', top: '-10px', left: '14px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px',
                      padding: '2px 10px', borderRadius: '99px', fontSize: '11px',
                      fontWeight: 800, background: '#fff', color: '#000' }}>
                      {badgeIcon}
                      {pkg.label}
                    </span>
                  </div>
                )}

                {pkg.highlight && (
                  <div style={{ position: 'absolute', inset: 0, borderRadius: '14px',
                    background: 'rgba(124,58,237,0.1)', pointerEvents: 'none' }} />
                )}

                <div style={{ display: 'flex',
                  flexDirection: pkg.highlight ? 'row' : 'column',
                  alignItems: pkg.highlight ? 'center' : 'flex-start',
                  justifyContent: pkg.highlight ? 'space-between' : 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)',
                      marginBottom: '4px' }}>
                      {formatPrice(pkg.price)}
                    </div>
                    <div style={{ fontSize: pkg.highlight ? '36px' : '22px',
                      fontWeight: 900, color: pkg.accent }}>
                      {formatPoints(pkg.points)}
                    </div>
                  </div>
                  <div style={{ textAlign: pkg.highlight ? 'right' : 'left',
                    marginTop: pkg.highlight ? 0 : '10px' }}>
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)',
                      textDecoration: 'line-through' }}>
                      기본 {formatPoints(pkg.base)}
                    </div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px',
                      padding: '2px 8px', borderRadius: '99px', marginTop: '4px',
                      background: 'rgba(255,255,255,0.1)', fontSize: '11px',
                      fontWeight: 700, color: '#fff' }}>
                      <Zap size={9} />
                      {pkg.bonusRate}
                    </div>
                  </div>
                </div>

                {isSelected && (
                  <div style={{ position: 'absolute', top: '10px', right: '10px',
                    width: '20px', height: '20px', borderRadius: '50%',
                    background: '#fff', display: 'flex', alignItems: 'center',
                    justifyContent: 'center' }}>
                    <Check size={12} color="#000" />
                  </div>
                )}
              </button>
            )
          })}
        </div>

        {/* Selected summary */}
        {selected !== null && selectedPkg && (
          <div style={{ marginBottom: '20px', borderRadius: '16px', padding: '16px',
            background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(96,165,250,0.3)' }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#60a5fa',
              marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sparkles size={13} />
              선택한 패키지 혜택 요약
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { label: '기본 포인트', value: formatPoints(selectedPkg.base), color: '#fff' },
                { label: '입금 보너스', value: `+${formatPoints(selectedPkg.bonus)}`, color: '#34d399' },
                { label: '신규 개업 보너스 (+10%)', value: `+${formatPoints(firstBonus)}`, color: '#fbbf24' },
              ].map((row, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between',
                  fontSize: '13px' }}>
                  <span style={{ color: 'rgba(255,255,255,0.5)' }}>{row.label}</span>
                  <span style={{ fontWeight: 700, color: row.color }}>{row.value}</span>
                </div>
              ))}
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '10px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 800, color: '#fff' }}>최종 지급 포인트</span>
                <span style={{ fontSize: '24px', fontWeight: 900, color: '#fff' }}>
                  {formatPoints(totalPoints)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Account */}
        <div style={{ borderRadius: '16px', padding: '20px', marginBottom: '12px',
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)',
            fontWeight: 700, letterSpacing: '0.1em', marginBottom: '12px' }}>
            입금 계좌 정보
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginBottom: '10px' }}>
            <div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>
                {ACCOUNT_BANK} · {ACCOUNT_HOLDER}
              </div>
              <div style={{ fontSize: '20px', fontWeight: 900, letterSpacing: '0.05em' }}>
                {ACCOUNT}
              </div>
            </div>
            <button onClick={handleCopy}
              style={{ display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 14px', borderRadius: '10px', border: 'none',
                cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px', fontWeight: 700,
                transition: 'all 0.2s',
                background: copied ? 'rgba(52,211,153,0.15)' : 'rgba(255,255,255,0.1)',
                color: copied ? '#34d399' : '#fff',
                borderWidth: '1px', borderStyle: 'solid',
                borderColor: copied ? 'rgba(52,211,153,0.3)' : 'rgba(255,255,255,0.1)' }}>
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? '복사됨' : '복사'}
            </button>
          </div>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)',
            padding: '10px 12px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)' }}>
            💡 입금 시 <span style={{ color: '#fff' }}>닉네임</span>을 메모에 남겨주시면 더 빠르게 처리돼요
          </div>
        </div>

        {/* Request button */}
        {requested ? (
          <div style={{ width: '100%', padding: '16px', borderRadius: '16px',
            background: 'rgba(52,211,153,0.15)', border: '1px solid rgba(52,211,153,0.3)',
            textAlign: 'center', marginBottom: '12px' }}>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#34d399',
              marginBottom: '4px' }}>
              ✅ 입금 요청이 등록됐어요!
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>
              입금 후 카카오톡으로 알려주시면 바로 처리해드릴게요
            </div>
          </div>
        ) : (
          <button onClick={handleRequest} disabled={requesting || !selected}
            style={{ width: '100%', height: '54px', borderRadius: '16px', border: 'none',
              fontSize: '15px', fontWeight: 800, cursor: selected ? 'pointer' : 'not-allowed',
              fontFamily: 'inherit', marginBottom: '12px', transition: 'all 0.2s',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              background: selected
                ? 'linear-gradient(135deg, #3182f6, #6366f1)'
                : 'rgba(255,255,255,0.05)',
              color: selected ? '#fff' : 'rgba(255,255,255,0.3)',
              boxShadow: selected ? '0 4px 20px rgba(49,130,246,0.4)' : 'none' }}>
            <Zap size={18} />
            {requesting ? '처리 중...' :
              selected ? `${formatPrice(selected)} 입금 요청하기` : '패키지를 먼저 선택해주세요'}
          </button>
        )}

        {/* Kakao button */}
        <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer"
          style={{ width: '100%', height: '48px', borderRadius: '16px', border: 'none',
            fontSize: '14px', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit',
            marginBottom: '24px', background: '#FEE500', color: '#3C1E1E',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            textDecoration: 'none' }}>
          <MessageCircle size={17} />
          입금 확인 요청하기 (카카오톡)
        </a>

        {/* Info */}
        <div style={{ borderRadius: '16px', padding: '20px',
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)',
            fontWeight: 700, letterSpacing: '0.1em', marginBottom: '12px' }}>
            안내 사항
          </div>
          {[
            '입금 확인 후 평균 10분 내 포인트가 지급됩니다.',
            '신규 개업 보너스(+10%)는 이벤트 기간 동안만 적용됩니다.',
            '포인트는 ScoreWiki 내 게시글 열람에 사용됩니다.',
            '환불은 미사용 포인트에 한해 충전 후 24시간 이내 가능합니다.',
            '족보 등록 시 100P가 자동 지급됩니다.',
          ].map((text, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px',
              fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '8px' }}>
              <span style={{ color: 'rgba(255,255,255,0.15)', flexShrink: 0 }}>•</span>
              {text}
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.2)',
          fontSize: '11px', marginTop: '24px' }}>
          © 2026 WJedulab · ScoreWiki
        </div>
      </div>
    </div>
  )
}