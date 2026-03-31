'use client'
import { useState } from 'react'
import { Zap } from 'lucide-react'

interface Props {
  amount: number
  points: number
  userId: string
  nickname: string
  email: string
  phone: string
  onSuccess: (points: number) => void
  onFail?: (msg: string) => void
}

export default function PaymentButton({
  amount, points, userId, nickname, email, phone, onSuccess, onFail,
}: Props) {
  const [loading, setLoading] = useState(false)

  const handlePay = async () => {
    if (loading) return
    setLoading(true)

    try {
      const PortOne = await import('@portone/browser-sdk/v2')
      const merchantUid = `sw_${userId.replace(/-/g,'').slice(-8)}_${Date.now().toString(36)}`

      const response = await PortOne.requestPayment({
        storeId: process.env.NEXT_PUBLIC_PORTONE_STORE_ID!,
        channelKey: process.env.NEXT_PUBLIC_PORTONE_CHANNEL_KEY!,
        paymentId: merchantUid,
        orderName: `ScoreWiki 포인트 ${points.toLocaleString()}P`,
        totalAmount: amount,
        currency: 'KRW',
        payMethod: 'CARD',
        customer: {
          customerId: userId,
          fullName: nickname,
          email: email,
          phoneNumber: phone,
        },
        redirectUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/points/complete`,
      })

      if (!response || response.code) {
        onFail?.(response?.message ?? '결제가 취소됐어요.')
        setLoading(false)
        return
      }

      const verifyRes = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentId: response.paymentId,
          amount, points, userId,
        }),
      })

      const verifyData = await verifyRes.json()

      if (!verifyRes.ok || !verifyData.success) {
        onFail?.(verifyData.message ?? '결제 검증에 실패했어요.')
        setLoading(false)
        return
      }

      onSuccess(verifyData.grantedPoints ?? points)
    } catch (err: any) {
      console.error('[PaymentButton] error:', err)
      onFail?.(err?.message ?? '결제 중 오류가 발생했어요.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handlePay}
      disabled={loading}
      style={{
        width: '100%', height: '52px', borderRadius: '14px', border: 'none',
        background: loading ? '#f2f4f6' : '#3182f6',
        color: loading ? '#8b95a1' : '#fff',
        fontSize: '16px', fontWeight: 800,
        cursor: loading ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
        boxShadow: loading ? 'none' : '0 4px 16px rgba(49,130,246,0.35)',
        transition: 'all 0.2s',
      }}
    >
      <Zap size={18} />
      {loading ? '결제 처리 중...' : `${amount.toLocaleString()}원 카드 결제`}
    </button>
  )
}
