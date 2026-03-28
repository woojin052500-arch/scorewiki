'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Zap, Copy, Check, MessageCircle, Upload,
  Star, Crown, Trophy, Gift, Sparkles, ArrowLeft, BadgeCheck
} from 'lucide-react'

// Point package data
const PACKAGES = [
  {
    price: 1000,
    points: 150,
    base: 100,
    bonus: 50,
    bonusRate: '+50%',
    label: null,
    highlight: false,
    color: 'from-slate-700 to-slate-800',
    accent: '#94a3b8',
  },
  {
    price: 3000,
    points: 450,
    base: 300,
    bonus: 150,
    bonusRate: '+50%',
    label: null,
    highlight: false,
    color: 'from-slate-700 to-slate-800',
    accent: '#94a3b8',
  },
  {
    price: 5000,
    points: 850,
    base: 500,
    bonus: 350,
    bonusRate: '+70%',
    label: '보너스 강조',
    highlight: false,
    color: 'from-blue-700 to-blue-900',
    accent: '#60a5fa',
    icon: Star,
  },
  {
    price: 10000,
    points: 2000,
    base: 1000,
    bonus: 1000,
    bonusRate: '+100%',
    label: '강력 추천',
    highlight: true,
    color: 'from-violet-600 to-purple-800',
    accent: '#a78bfa',
    icon: BadgeCheck,
  },
  {
    price: 30000,
    points: 7500,
    base: 3000,
    bonus: 4500,
    bonusRate: '+150%',
    label: '베스트 가성비',
    highlight: false,
    color: 'from-emerald-600 to-teal-800',
    accent: '#34d399',
    icon: Trophy,
  },
  {
    price: 50000,
    points: 15000,
    base: 5000,
    bonus: 10000,
    bonusRate: '+200%',
    label: 'VVIP 압도적 혜택',
    highlight: false,
    color: 'from-amber-500 to-orange-700',
    accent: '#fbbf24',
    icon: Crown,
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

  const handleCopy = async () => {
    await navigator.clipboard.writeText(ACCOUNT)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const formatPrice = (price: number) =>
    price.toLocaleString('ko-KR') + '원'

  const formatPoints = (pts: number) =>
    pts.toLocaleString('ko-KR') + 'P'

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white"
      style={{ fontFamily: "'Apple SD Gothic Neo', -apple-system, sans-serif" }}>

      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/3 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
      </div>

      {/* NAV */}
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#0a0a0f]/80 backdrop-blur-xl">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => router.back()}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
            <ArrowLeft size={16} />
          </button>
          <span className="font-black text-lg tracking-tight">
            Score<span className="text-blue-400">Wiki</span>
          </span>
          <span className="text-sm text-white/40 ml-1">포인트 충전</span>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-8 relative">

        {/* Hero */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full
            bg-gradient-to-r from-amber-500/20 to-orange-500/20
            border border-amber-500/30 text-amber-400 text-sm font-bold mb-4">
            <Sparkles size={14} />
            신규 런칭 특별 프로모션
          </div>
          <h1 className="text-3xl font-black tracking-tight mb-3">
            지금 충전하면<br />
            <span className="bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
              최대 3배 포인트
            </span>
          </h1>
          <p className="text-white/50 text-sm leading-relaxed">
            계좌 입금 시 전 품목 50% 기본 보너스 지급<br />
            고액 충전 시 추가 혜택이 파격적으로 커져요
          </p>
        </div>

        {/* 신규 개업 보너스 배너 */}
        <div className="mb-6 rounded-2xl overflow-hidden border border-amber-500/30
          bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center flex-shrink-0">
              <Gift size={20} className="text-amber-400" />
            </div>
            <div>
              <div className="text-amber-400 font-black text-sm mb-1">
                🎉 신규 개업 기념 추가 혜택
              </div>
              <div className="text-white/70 text-sm leading-relaxed">
                첫 충전 시 <span className="text-amber-400 font-bold">+10% 보너스 추가 지급</span>
                (위 포인트에 자동 추가)<br />
                + 자료 업로드 시 <span className="text-emerald-400 font-bold">100P 즉시 지급</span>
              </div>
            </div>
          </div>
        </div>

        {/* Upload bonus */}
        <div className="mb-6 rounded-2xl border border-emerald-500/30
          bg-gradient-to-r from-emerald-500/10 to-teal-500/10 p-4
          flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
            <Upload size={20} className="text-emerald-400" />
          </div>
          <div>
            <div className="text-emerald-400 font-black text-sm">자료 업로드 보너스</div>
            <div className="text-white/60 text-sm">
              족보 등록 시 <span className="text-white font-bold">100P 즉시 지급</span> — 충전 없이도 포인트를 모을 수 있어요!
            </div>
          </div>
        </div>

        {/* Package grid */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          {PACKAGES.map((pkg) => {
            const Icon = pkg.icon
            const isSelected = selected === pkg.price
            return (
              <button
                key={pkg.price}
                onClick={() => setSelected(isSelected ? null : pkg.price)}
                className={`relative rounded-2xl p-4 text-left transition-all duration-200
                  border-2 ${isSelected
                    ? 'border-white/40 scale-[0.98]'
                    : pkg.highlight
                      ? 'border-violet-500/60'
                      : 'border-white/10 hover:border-white/20'
                  }
                  bg-gradient-to-br ${pkg.color}
                  ${pkg.highlight ? 'col-span-2' : ''}
                `}
              >
                {/* Badge */}
                {pkg.label && (
                  <div className="absolute -top-2.5 left-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full
                      text-[11px] font-black bg-white text-black">
                      {Icon && <Icon size={10} />}
                      {pkg.label}
                    </span>
                  </div>
                )}

                {/* Highlight glow */}
                {pkg.highlight && (
                  <div className="absolute inset-0 rounded-2xl bg-violet-500/10
                    animate-pulse pointer-events-none" />
                )}

                <div className={`flex ${pkg.highlight ? 'flex-row items-center justify-between' : 'flex-col'}`}>
                  <div>
                    <div className="text-white/60 text-xs mb-1">{formatPrice(pkg.price)}</div>
                    <div className={`font-black ${pkg.highlight ? 'text-4xl' : 'text-2xl'}`}
                      style={{ color: pkg.accent }}>
                      {formatPoints(pkg.points)}
                    </div>
                  </div>

                  <div className={`${pkg.highlight ? 'text-right' : 'mt-3'}`}>
                    <div className="text-white/40 text-xs line-through">
                      기본 {formatPoints(pkg.base)}
                    </div>
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full
                      bg-white/10 text-white text-xs font-bold mt-1">
                      <Zap size={10} />
                      보너스 {pkg.bonusRate}
                    </div>
                    {pkg.highlight && (
                      <div className="text-white/50 text-xs mt-1">
                        기본의 <span className="text-white font-bold">2배</span> 포인트
                      </div>
                    )}
                  </div>
                </div>

                {isSelected && (
                  <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-white
                    flex items-center justify-center">
                    <Check size={12} className="text-black" />
                  </div>
                )}
              </button>
            )
          })}
        </div>

        {/* Selected summary */}
        {selected !== null && (() => {
          const pkg = PACKAGES.find(p => p.price === selected)!
          const firstBonus = Math.round(pkg.points * 0.1)
          const total = pkg.points + firstBonus
          return (
            <div className="mb-6 rounded-2xl border border-blue-500/40 bg-blue-500/10 p-4">
              <div className="text-blue-400 font-black text-sm mb-3 flex items-center gap-2">
                <Sparkles size={14} />
                선택한 패키지 혜택 요약
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-white/60">기본 포인트</span>
                  <span className="font-bold">{formatPoints(pkg.base)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">입금 보너스</span>
                  <span className="font-bold text-emerald-400">+{formatPoints(pkg.bonus)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">신규 개업 보너스 (+10%)</span>
                  <span className="font-bold text-amber-400">+{formatPoints(firstBonus)}</span>
                </div>
                <div className="border-t border-white/10 pt-2 flex justify-between">
                  <span className="font-black text-white">최종 지급 포인트</span>
                  <span className="font-black text-2xl text-white">{formatPoints(total)}</span>
                </div>
              </div>
            </div>
          )
        })()}

        {/* Account section */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 mb-4">
          <div className="text-white/60 text-xs mb-3 font-bold tracking-wider uppercase">
            입금 계좌 정보
          </div>
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-white/40 text-xs mb-0.5">{ACCOUNT_BANK} · {ACCOUNT_HOLDER}</div>
              <div className="text-xl font-black tracking-widest">{ACCOUNT}</div>
            </div>
            <button
              onClick={handleCopy}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold
                transition-all duration-200 ${copied
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
                }`}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? '복사됨' : '복사'}
            </button>
          </div>
          <div className="text-white/40 text-xs mt-3 p-3 rounded-xl bg-white/5">
            💡 입금 시 <span className="text-white">닉네임</span>을 메모에 남겨주시면 더 빠르게 처리돼요
          </div>
        </div>

        {/* CTA button */}
        <a
          href={KAKAO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl
            bg-[#FEE500] text-[#3C1E1E] font-black text-base
            hover:bg-[#FFD700] active:scale-95 transition-all duration-150 mb-6">
          <MessageCircle size={18} />
          입금 확인 요청하기 (카카오톡)
        </a>

        {/* Info list */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
          <div className="text-white/60 text-xs font-bold tracking-wider uppercase mb-2">
            안내 사항
          </div>
          {[
            '입금 확인 후 평균 10분 내 포인트가 지급됩니다.',
            '신규 개업 보너스(+10%)는 이벤트 기간 동안만 적용됩니다.',
            '포인트는 ScoreWiki 내 프리미엄 기능 이용에 사용됩니다.',
            '환불은 미사용 포인트에 한해 충전 후 24시간 이내 가능합니다.',
            '족보 등록 시 100P가 자동 지급됩니다.',
          ].map((text, i) => (
            <div key={i} className="flex items-start gap-2 text-sm text-white/50">
              <span className="text-white/20 mt-0.5 flex-shrink-0">•</span>
              {text}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="text-center text-white/20 text-xs mt-8 pb-8">
          © 2026 WJedulab · ScoreWiki
        </div>
      </div>
    </div>
  )
}
