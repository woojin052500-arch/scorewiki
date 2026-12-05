'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const BANNER_HEIGHT = 0 // 상단 고정 배너 없음 (누적 결제액 바 제거)

interface Transaction {
  id: number
  created_at: string
  amount: number       // 양수: 충전, 음수: 사용
  type: 'charge' | 'spend' | 'bonus'
  description: string
  balance_after?: number
}

export default function PointHistoryPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [myPoints, setMyPoints] = useState(0)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { router.push('/wiki'); return }
      setUser(data.user)

      // 포인트 잔액
      const { data: profile } = await supabase
        .from('profiles').select('points').eq('id', data.user.id).single()
      if (profile) setMyPoints(profile.points ?? 0)

      // 포인트 거래 내역
      const { data: txList } = await supabase
        .from('point_transactions')
        .select('*')
        .eq('user_id', data.user.id)
        .order('created_at', { ascending: false })
        .limit(100)

      if (txList) setTransactions(txList)
      setLoading(false)
    })
  }, [])

  const fmt = (n: number) => Math.abs(n).toLocaleString('ko-KR')
  const fmtDate = (s: string) => {
    const d = new Date(s)
    return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
  }

  // 누적 잔액 계산 (최신 → 과거 순서이므로 역산)
  const withBalance = (() => {
    let balance = myPoints
    return transactions.map(tx => {
      const row = { ...tx, balance_after: balance }
      balance -= tx.amount
      return row
    })
  })()

  const chargeTotal = transactions.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0)
  const spendTotal  = transactions.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0)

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
        <span style={{ fontSize: '12px', color: '#8b95a1' }}>포인트 내역</span>
      </nav>

      <div style={{ maxWidth: '640px', margin: '0 auto', padding: '20px 16px 60px' }}>

        {/* 잔액 카드 */}
        <div style={{ background: '#191f28', borderRadius: '16px', padding: '24px',
          marginBottom: '16px', color: '#fff' }}>
          <div style={{ fontSize: '12px', opacity: 0.6, marginBottom: '8px' }}>현재 보유 포인트</div>
          <div style={{ fontSize: '36px', fontWeight: 900, letterSpacing: '-1px', marginBottom: '16px' }}>
            {myPoints.toLocaleString()}<span style={{ fontSize: '20px', fontWeight: 700, marginLeft: '4px' }}>P</span>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ flex: 1, background: 'rgba(255,255,255,0.1)',
              borderRadius: '10px', padding: '12px' }}>
              <div style={{ fontSize: '11px', opacity: 0.6, marginBottom: '4px' }}>총 충전</div>
              <div style={{ fontSize: '16px', fontWeight: 800, color: '#86efac' }}>
                +{chargeTotal.toLocaleString()}P
              </div>
            </div>
            <div style={{ flex: 1, background: 'rgba(255,255,255,0.1)',
              borderRadius: '10px', padding: '12px' }}>
              <div style={{ fontSize: '11px', opacity: 0.6, marginBottom: '4px' }}>총 사용</div>
              <div style={{ fontSize: '16px', fontWeight: 800, color: '#fca5a5' }}>
                {spendTotal.toLocaleString()}P
              </div>
            </div>
          </div>
          <div style={{ marginTop: '12px', fontSize: '11px', opacity: 0.5,
            padding: '8px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)' }}>
            포인트 소진 기한: 결제 시점부터 1년 이내 (미사용 포인트 소멸)
          </div>
        </div>

        {/* 충전하기 버튼 */}
        <button onClick={() => router.push('/points')}
          style={{ width: '100%', height: '46px', borderRadius: '12px', border: 'none',
            background: '#3182f6', color: '#fff', fontSize: '14px', fontWeight: 800,
            cursor: 'pointer', fontFamily: 'inherit', marginBottom: '20px',
            boxShadow: '0 4px 16px rgba(49,130,246,0.3)' }}>
          포인트 충전하기
        </button>

        {/* 거래 내역 */}
        <div style={{ fontSize: '14px', fontWeight: 800, color: '#191f28', marginBottom: '12px' }}>
          거래 내역
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#8b95a1', fontSize: '13px' }}>
            불러오는 중...
          </div>
        ) : transactions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#8b95a1', fontSize: '13px',
            background: '#fff', borderRadius: '12px', border: '1px solid #e5e8eb' }}>
            아직 거래 내역이 없어요
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {withBalance.map((tx, i) => {
              const isCharge = tx.amount > 0
              const isBonus  = tx.type === 'bonus'
              return (
                <div key={tx.id ?? i}
                  style={{ background: '#fff', borderRadius: '12px', padding: '14px 16px',
                    border: '1px solid #e5e8eb',
                    display: 'flex', alignItems: 'center', gap: '12px' }}>

                  {/* 아이콘 */}
                  <div style={{ width: '38px', height: '38px', borderRadius: '10px', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px',
                    background: isCharge
                      ? (isBonus ? '#fef3c7' : '#f0fdf4')
                      : '#fff1f2' }}>
                    {isCharge ? (isBonus ? '🎁' : '💳') : '📖'}
                  </div>

                  {/* 내용 */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28',
                      marginBottom: '2px',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {tx.description}
                    </div>
                    <div style={{ fontSize: '11px', color: '#8b95a1' }}>
                      {fmtDate(tx.created_at)}
                      {tx.balance_after !== undefined && (
                        <span style={{ marginLeft: '8px' }}>
                          잔여 {tx.balance_after.toLocaleString()}P
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 금액 */}
                  <div style={{ fontSize: '16px', fontWeight: 900, flexShrink: 0,
                    color: isCharge ? '#059669' : '#dc2626' }}>
                    {isCharge ? '+' : ''}{tx.amount.toLocaleString()}P
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* 이니시스 필수 고지 */}
        <div style={{ marginTop: '32px', padding: '16px', borderRadius: '12px',
          background: '#fff', border: '1px solid #e5e8eb',
          fontSize: '11px', color: '#8b95a1', lineHeight: 1.9 }}>
          <div style={{ fontWeight: 800, color: '#4e5968', marginBottom: '6px' }}>
            거래 관련 안내
          </div>
          <div>모든 거래에 대한 책임과 환불, 민원 등은 <b>우진에듀랩(WJedulab)</b>에서 진행합니다.</div>
          <div>민원 담당자: 염우진 · woojin052501@gmail.com</div>
          <div style={{ marginTop: '6px' }}>
            포인트 소진 기한은 <b>결제 시점부터 1년 이내</b>이며, 미사용 포인트는 소멸됩니다.
          </div>
          <div>환불 처리는 <b>결제 수단(카드)으로만 가능</b>하며, 현금 환불은 불가합니다.</div>
        </div>
      </div>
    </div>
  )
}
