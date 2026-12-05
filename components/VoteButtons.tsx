'use client'
import React, { useState } from 'react'
import { ThumbsDown, ThumbsUp } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { P } from '@/lib/theme'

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

    if (localMyVote === voteType) {
      if (voteType === 'up') setLocalUp(v => v - 1)
      else setLocalDown(v => v - 1)
      setLocalMyVote(null)
    } else {
      if (localMyVote !== null) {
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
      setLocalUp(upvotes); setLocalDown(downvotes); setLocalMyVote(myVote)
    }
    setLoading(false)
  }

  const score = localUp - localDown

  const base: React.CSSProperties = {
    display: 'flex', alignItems: 'center', gap: '4px',
    height: '26px', padding: '0 8px', borderRadius: '7px',
    border: `1px solid ${P.line}`, background: 'transparent',
    fontSize: '11.5px', fontWeight: 600,
    fontVariantNumeric: 'tabular-nums',
    fontFamily: 'inherit',
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <button onClick={() => handleVote('up')} disabled={loading}
        aria-label="추천"
        style={{
          ...base,
          borderColor: localMyVote === 'up' ? P.ink : P.line,
          color: localMyVote === 'up' ? P.ink : P.mute,
          cursor: loading ? 'not-allowed' : 'pointer',
        }}>
        <ThumbsUp size={12} strokeWidth={1.8}/>
        <span>{localUp}</span>
      </button>

      <span style={{
        fontSize: '11px', fontWeight: 700, minWidth: '26px', textAlign: 'center',
        color: score === 0 ? P.faint : P.body,
        fontVariantNumeric: 'tabular-nums',
      }}>
        {score > 0 ? `+${score}` : score}
      </span>

      <button onClick={() => handleVote('down')} disabled={loading}
        aria-label="비추천"
        style={{
          ...base,
          borderColor: localMyVote === 'down' ? P.ink : P.line,
          color: localMyVote === 'down' ? P.ink : P.mute,
          cursor: loading ? 'not-allowed' : 'pointer',
        }}>
        <ThumbsDown size={12} strokeWidth={1.8}/>
        <span>{localDown}</span>
      </button>
    </div>
  )
}
