'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, getMyPoints } from '@/lib/supabase'
import { Zap, Users, Lock, Play } from 'lucide-react'

interface Room {
  id: number
  title: string
  description: string
  entry_fee: number
  max_participants: number
  current_participants: number
  status: 'WAITING' | 'ACTIVE' | 'COMPLETED'
  prize_pool: number
  created_at: string
}

const BANNER_HEIGHT = 0 // 상단 고정 배너 없음 (누적 결제액 바 제거)

export default function ChallengePage() {
  const router = useRouter()
  const [rooms, setRooms] = useState<Room[]>([])
  const [user, setUser] = useState<any>(null)
  const [myPoints, setMyPoints] = useState(0)
  const [loading, setLoading] = useState(true)
  const [joining, setJoining] = useState<number | null>(null)
  const [myRooms, setMyRooms] = useState<Set<number>>(new Set())
  const [resultMsg, setResultMsg] = useState<{ id: number; msg: string; ok: boolean } | null>(null)

  useEffect(() => {
    init()
    const channel = supabase
      .channel('challenge-rooms')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'challenge_rooms' },
        () => fetchRooms()
      )
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  const init = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
    if (user) {
      const pts = await getMyPoints()
      setMyPoints(pts)
      const { data: joined } = await supabase
        .from('challenge_participations')
        .select('room_id')
        .eq('user_id', user.id)
      if (joined) setMyRooms(new Set(joined.map((j: any) => j.room_id)))
    }
    await fetchRooms()
    setLoading(false)
  }

  const fetchRooms = async () => {
    const { data } = await supabase
      .from('challenge_rooms')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setRooms(data)
  }

  const handleJoin = async (room: Room) => {
    if (!user) { router.push('/wiki'); return }
    if (myPoints < room.entry_fee) {
      if (confirm(`포인트 부족! (보유: ${myPoints}P)\n충전 페이지로 이동할까요?`)) {
        router.push('/points')
      }
      return
    }
    if (!confirm(`${room.entry_fee}P로 "${room.title}"에 참가할까요?`)) return

    setJoining(room.id)
    const { data, error } = await supabase.rpc('join_challenge_room', {
      p_user_id: user.id,
      p_room_id: room.id,
    })
    setJoining(null)

    if (error) {
      setResultMsg({ id: room.id, msg: '오류가 발생했어요.', ok: false })
    } else {
      const result = data as any
      setResultMsg({ id: room.id, msg: result.message, ok: result.success })
      if (result.success) {
        setMyPoints(prev => prev - room.entry_fee)
        setMyRooms(prev => new Set(prev).add(room.id))
        fetchRooms()
      }
    }
    setTimeout(() => setResultMsg(null), 3000)
  }

  const getStatusBadge = (room: Room) => {
    const isJoined = myRooms.has(room.id)
    if (room.status === 'COMPLETED') return { label: '종료', bg: '#374151', color: '#9ca3af' }
    if (room.status === 'ACTIVE') return { label: '진행 중', bg: '#065f46', color: '#34d399' }
    if (isJoined) return { label: '참가 완료', bg: '#1e3a5f', color: '#60a5fa' }
    return { label: '모집 중', bg: 'rgba(99,102,241,0.2)', color: '#a5b4fc' }
  }

  const progressPercent = (room: Room) =>
    Math.round((room.current_participants / room.max_participants) * 100)

  const progressColor = (pct: number) => {
    if (pct >= 90) return '#ef4444'
    if (pct >= 70) return '#f59e0b'
    return '#6366f1'
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif", color: '#fff' }}>

      {/* NAV */}
      <nav style={{ background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px',
        position: 'sticky', top: `${BANNER_HEIGHT}px`, zIndex: 50 }}>
        <button onClick={() => router.back()}
          style={{ width: '32px', height: '32px', border: 'none',
            background: 'rgba(255,255,255,0.08)', borderRadius: '8px',
            color: '#fff', cursor: 'pointer', fontSize: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>←</button>
        <span style={{ fontSize: '16px', fontWeight: 800, flex: 1 }}>⚔️ 챌린지 방</span>
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button onClick={() => router.push('/shop')}
              style={{ height: '32px', padding: '0 12px', borderRadius: '99px', border: 'none',
                background: 'rgba(255,255,255,0.08)', color: '#fff', fontSize: '12px',
                fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              방 개설
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px',
              background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
              padding: '5px 12px', borderRadius: '99px' }}>
              <Zap size={13} color="#818cf8" />
              <span style={{ fontSize: '13px', fontWeight: 800, color: '#818cf8' }}>
                {myPoints.toLocaleString()}P
              </span>
            </div>
          </div>
        )}
      </nav>

      <div style={{ maxWidth: '640px', margin: '0 auto', padding: '24px 16px 80px' }}>

        {/* 히어로 */}
        <div style={{ background: 'linear-gradient(135deg, #1e1b4b, #312e81, #1e1b4b)',
          borderRadius: '20px', padding: '28px 24px', marginBottom: '16px',
          position: 'relative', overflow: 'hidden',
          border: '1px solid rgba(99,102,241,0.3)' }}>
          <div style={{ position: 'absolute', top: '-40px', right: '-40px',
            width: '200px', height: '200px', borderRadius: '50%',
            background: 'rgba(99,102,241,0.15)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: '-30px', left: '-20px',
            width: '120px', height: '120px', borderRadius: '50%',
            background: 'rgba(139,92,246,0.1)', pointerEvents: 'none' }} />
          <div style={{ position: 'relative' }}>
            <div style={{ fontSize: '28px', marginBottom: '8px' }}>⚔️</div>
            <div style={{ fontSize: '20px', fontWeight: 900, letterSpacing: '-0.5px',
              marginBottom: '6px' }}>챌린지 방 시스템</div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.7 }}>
              매일 공부 인증으로 500P 배팅하고 상금 받아가세요!<br />
              10명이 모이면 자동으로 시작돼요. 🏆
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
              {[
                { icon: '🌅', label: '기상 인증' },
                { icon: '📝', label: '순공 인증' },
                { icon: '📒', label: '오답 노트' },
                { icon: '📚', label: '영단어 테스트' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px',
                  background: 'rgba(255,255,255,0.08)', padding: '5px 10px',
                  borderRadius: '99px', fontSize: '11px', fontWeight: 600 }}>
                  <span>{item.icon}</span>
                  <span style={{ color: 'rgba(255,255,255,0.6)' }}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── 상금 지급 방식 안내 (이니시스 필수) ── */}
        <div style={{ borderRadius: '14px', padding: '14px 16px', marginBottom: '20px',
          background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.25)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px',
            marginBottom: '6px' }}>
            <span style={{ fontSize: '14px' }}>🏆</span>
            <span style={{ fontSize: '12px', fontWeight: 800, color: '#fbbf24' }}>
              상금 지급 방식 안내
            </span>
          </div>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', lineHeight: 1.8 }}>
            챌린지 우승 시 지급되는 상금은
            <b style={{ color: 'rgba(255,255,255,0.7)' }}> ScoreWiki 내에서 사용 가능한 포인트</b>로
            지급됩니다.<br />
            지급된 포인트는 유료 콘텐츠 열람 및 아이템 구매 등에 사용하실 수 있으며,
            현금으로 전환되지 않습니다.
          </div>
        </div>

        {/* 방 목록 제목 */}
        <div style={{ fontSize: '12px', fontWeight: 800, color: 'rgba(255,255,255,0.4)',
          letterSpacing: '0.08em', marginBottom: '12px' }}>
          진행 중인 챌린지
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[1,2,3,4].map(i => (
              <div key={i} style={{ height: '160px', background: 'rgba(255,255,255,0.04)',
                borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)' }} />
            ))}
          </div>
        ) : rooms.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px',
            color: 'rgba(255,255,255,0.3)', fontSize: '14px' }}>
            진행 중인 챌린지가 없어요
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {rooms.map(room => {
              const pct = progressPercent(room)
              const badge = getStatusBadge(room)
              const isJoined = myRooms.has(room.id)
              const isFull = room.current_participants >= room.max_participants
              const thisResult = resultMsg?.id === room.id ? resultMsg : null

              return (
                <div key={room.id}
                  style={{ background: isJoined ? 'rgba(99,102,241,0.06)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${isJoined ? 'rgba(99,102,241,0.35)' : 'rgba(255,255,255,0.07)'}`,
                    borderRadius: '20px', padding: '20px', transition: 'all 0.2s' }}>

                  {/* 상단 */}
                  <div style={{ display: 'flex', alignItems: 'flex-start',
                    justifyContent: 'space-between', marginBottom: '14px', gap: '10px' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px',
                        marginBottom: '6px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>
                          {room.title}
                        </span>
                        <span style={{ fontSize: '10px', fontWeight: 700,
                          padding: '2px 8px', borderRadius: '99px',
                          background: badge.bg, color: badge.color }}>
                          {badge.label}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.38)', lineHeight: 1.6 }}>
                        {room.description}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', marginBottom: '2px' }}>
                        상금 풀
                      </div>
                      <div style={{ fontSize: '20px', fontWeight: 900, color: '#fbbf24',
                        textShadow: '0 0 12px rgba(251,191,36,0.4)' }}>
                        {room.prize_pool.toLocaleString()}P
                      </div>
                      <div style={{ fontSize: '9px', color: 'rgba(255,255,255,0.2)', marginTop: '2px' }}>
                        포인트 지급
                      </div>
                    </div>
                  </div>

                  {/* 인원 프로그레스 */}
                  <div style={{ marginBottom: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between',
                      alignItems: 'center', marginBottom: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Users size={12} color="rgba(255,255,255,0.35)" />
                        <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>참가 인원</span>
                      </div>
                      <span style={{ fontSize: '13px', fontWeight: 800, color: progressColor(pct) }}>
                        {room.current_participants} / {room.max_participants}명
                      </span>
                    </div>
                    <div style={{ height: '5px', background: 'rgba(255,255,255,0.07)',
                      borderRadius: '99px', overflow: 'hidden', marginBottom: '6px' }}>
                      <div style={{ height: '100%', borderRadius: '99px',
                        width: `${pct}%`,
                        background: pct >= 90
                          ? 'linear-gradient(90deg, #ef4444, #f97316)'
                          : pct >= 70
                            ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
                            : 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                        transition: 'width 0.5s ease',
                        boxShadow: `0 0 8px ${progressColor(pct)}60` }} />
                    </div>
                    <div style={{ display: 'flex', gap: '3px' }}>
                      {Array.from({ length: room.max_participants }, (_, i) => (
                        <div key={i} style={{ flex: 1, height: '3px', borderRadius: '2px',
                          background: i < room.current_participants
                            ? progressColor(pct) : 'rgba(255,255,255,0.07)',
                          transition: 'background 0.3s' }} />
                      ))}
                    </div>
                  </div>

                  {/* 결과 메시지 */}
                  {thisResult && (
                    <div style={{ marginBottom: '10px', padding: '10px 12px',
                      borderRadius: '10px', fontSize: '13px', fontWeight: 600,
                      background: thisResult.ok ? 'rgba(52,211,153,0.1)' : 'rgba(239,68,68,0.1)',
                      color: thisResult.ok ? '#34d399' : '#f87171',
                      border: `1px solid ${thisResult.ok ? 'rgba(52,211,153,0.2)' : 'rgba(239,68,68,0.2)'}` }}>
                      {thisResult.ok ? '✅' : '❌'} {thisResult.msg}
                    </div>
                  )}

                  {/* 하단 버튼 */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>
                      참가비 <span style={{ color: '#818cf8', fontWeight: 700 }}>
                        {room.entry_fee.toLocaleString()}P
                      </span>
                    </div>

                    {room.status === 'COMPLETED' ? (
                      <div style={{ height: '34px', padding: '0 14px', borderRadius: '10px',
                        background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.25)',
                        fontSize: '12px', fontWeight: 700,
                        display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Lock size={12} /> 종료됨
                      </div>
                    ) : room.status === 'ACTIVE' ? (
                      <div style={{ height: '34px', padding: '0 14px', borderRadius: '10px',
                        background: 'rgba(52,211,153,0.1)',
                        border: '1px solid rgba(52,211,153,0.2)',
                        color: '#34d399', fontSize: '12px', fontWeight: 700,
                        display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Play size={12} /> 진행 중
                      </div>
                    ) : isJoined ? (
                      <div style={{ height: '34px', padding: '0 14px', borderRadius: '10px',
                        background: 'rgba(99,102,241,0.12)',
                        border: '1px solid rgba(99,102,241,0.25)',
                        color: '#818cf8', fontSize: '12px', fontWeight: 700,
                        display: 'flex', alignItems: 'center', gap: '5px' }}>
                        ✅ 참가 완료
                      </div>
                    ) : (
                      <button onClick={() => handleJoin(room)}
                        disabled={joining === room.id || isFull}
                        style={{ height: '34px', padding: '0 16px', borderRadius: '10px',
                          border: 'none', fontSize: '12px', fontWeight: 800,
                          cursor: joining === room.id || isFull ? 'not-allowed' : 'pointer',
                          fontFamily: 'inherit',
                          display: 'flex', alignItems: 'center', gap: '6px',
                          background: isFull
                            ? 'rgba(255,255,255,0.05)'
                            : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                          color: isFull ? 'rgba(255,255,255,0.25)' : '#fff',
                          boxShadow: isFull ? 'none' : '0 4px 15px rgba(99,102,241,0.35)' }}>
                        {joining === room.id ? '처리 중...' :
                          isFull
                            ? <><Lock size={12} /> 마감</>
                            : <><Zap size={12} /> 참가하기 ({room.entry_fee}P)</>}
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* 규칙 안내 */}
        <div style={{ marginTop: '24px', borderRadius: '16px', padding: '18px',
          background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize: '12px', fontWeight: 700,
            color: 'rgba(255,255,255,0.3)', marginBottom: '10px', letterSpacing: '0.05em' }}>
            📌 챌린지 규칙
          </div>
          {[
            '참가비 500P는 환불되지 않아요.',
            '10명이 모이면 자동으로 챌린지가 시작돼요.',
            '인증 사진은 자유 게시판에 올려주세요.',
            '상금 풀은 운영 수수료 20% 차감 후 지급돼요.',
            '상금은 ScoreWiki 내에서 사용 가능한 포인트로 지급되며, 현금 전환은 불가합니다.',
            '결과는 관리자가 직접 검토 후 발표해요.',
          ].map((text, i) => (
            <div key={i} style={{ display: 'flex', gap: '8px', fontSize: '12px',
              color: 'rgba(255,255,255,0.3)', marginBottom: '6px', alignItems: 'flex-start' }}>
              <span style={{ flexShrink: 0, color: 'rgba(255,255,255,0.12)' }}>•</span>
              {text}
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', fontSize: '11px',
          color: 'rgba(255,255,255,0.15)', marginTop: '24px' }}>
          © 2026 WJedulab · ScoreWiki
        </div>
      </div>
    </div>
  )
}
