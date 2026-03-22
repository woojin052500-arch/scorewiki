'use client'
import React, { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface Props {
  postId: number
  authorId: string | null
  upvotes: number
  downvotes: number
  myVote: 'up' | 'down' | null
}

export default function VoteButtons({ postId, authorId, upvotes, downvotes, myVote }: Props) {
  const [localUp, setLocalUp] = useState(upvotes)
  const [localDown, setLocalDown] = useState(downvotes)
  const [localMyVote, setLocalMyVote] = useState<'up' | 'down' | null>(myVote)
  const [loading, setLoading] = useState(false)

  const handleVote = async (voteType: 'up' | 'down') => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { alert('로그인이 필요해요.'); return }
    if (user.id === authorId) { alert('본인 글에는 투표할 수 없어요.'); return }
    if (loading) return
    setLoading(true)

    // Optimistic Update
    if (localMyVote === voteType) {
      // 취소
      if (voteType === 'up') setLocalUp(v => v - 1)
      else setLocalDown(v => v - 1)
      setLocalMyVote(null)
    } else {
      if (localMyVote !== null) {
        // 반대 투표로 변경
        if (voteType === 'up') { setLocalUp(v => v + 1); setLocalDown(v => v - 1) }
        else { setLocalDown(v => v + 1); setLocalUp(v => v - 1) }
      } else {
        if (voteType === 'up') setLocalUp(v => v + 1)
        else setLocalDown(v => v + 1)
      }
      setLocalMyVote(voteType)
    }

    const { error } = await supabase.rpc('handle_vote', {
      p_post_id: postId,
      p_user_id: user.id,
      p_vote_type: voteType
    })

    if (error) {
      alert(error.message)
      // 실패 시 롤백
      setLocalUp(upvotes); setLocalDown(downvotes); setLocalMyVote(myVote)
    }
    setLoading(false)
  }

  const score = localUp - localDown

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      {/* 추천 */}
      <button onClick={() => handleVote('up')} disabled={loading}
        style={{ display: 'flex', alignItems: 'center', gap: '4px',
          height: '30px', padding: '0 10px', borderRadius: '8px',
          border: `1px solid ${localMyVote === 'up' ? '#3182f6' : '#e5e8eb'}`,
          background: localMyVote === 'up' ? '#ebf3fe' : 'transparent',
          color: localMyVote === 'up' ? '#3182f6' : '#8b95a1',
          fontSize: '12px', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
          fontFamily: 'inherit', transition: 'all .12s' }}>
        👍 {localUp}
      </button>

      {/* 스코어 */}
      <span style={{ fontSize: '12px', fontWeight: 700,
        color: score > 0 ? '#3182f6' : score < 0 ? '#f04452' : '#8b95a1' }}>
        {score > 0 ? '+' : ''}{score}
      </span>

      {/* 비추천 */}
      <button onClick={() => handleVote('down')} disabled={loading}
        style={{ display: 'flex', alignItems: 'center', gap: '4px',
          height: '30px', padding: '0 10px', borderRadius: '8px',
          border: `1px solid ${localMyVote === 'down' ? '#f04452' : '#e5e8eb'}`,
          background: localMyVote === 'down' ? '#fff0f1' : 'transparent',
          color: localMyVote === 'down' ? '#f04452' : '#8b95a1',
          fontSize: '12px', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
          fontFamily: 'inherit', transition: 'all .12s' }}>
        👎 {localDown}
      </button>
    </div>
  )
}