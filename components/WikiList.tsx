'use client'
import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, getIsAdmin } from '@/lib/supabase'
import VoteButtons from '@/components/VoteButtons'
import KakaoAdFit from '@/components/KakaoAdFit'
import UserNickname from '@/components/common/UserNickname'

interface Props {
  refreshTrigger: number
  search: string
  activeTab: string
  sort: 'recent' | 'likes' | 'score'
  isUnlocked: boolean
  board: '입시' | '자유'
  myPoints: number
  onPointsChange: () => void
}

const COLORS = ['#3182f6', '#00c073', '#8b5cf6', '#f04452', '#f5a623']
const PAGE_SIZE = 10
const UNLOCK_COST = 50

const CAT_STYLE: Record<string, { background: string; color: string }> = {
  '면접':       { background: '#eef2ff', color: '#4f46e5' },
  '내신':       { background: '#e8faf3', color: '#00875a' },
  '팁':         { background: '#fff8eb', color: '#92510b' },
  '잡담':       { background: '#f3f4f6', color: '#374151' },
  '합격후기':   { background: '#fdf2f8', color: '#9d174d' },
  '학교자랑':   { background: '#eff6ff', color: '#1d4ed8' },
  '오늘의질문': { background: '#f0fdf4', color: '#166534' },
}

export default function WikiList({
  refreshTrigger, search, activeTab, sort, isUnlocked, board, myPoints, onPointsChange
}: Props) {
  const router = useRouter()
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set())
  const [myVotes, setMyVotes] = useState<Record<number, 'up' | 'down'>>({})
  const [unlockedIds, setUnlockedIds] = useState<Set<number>>(new Set())
  const [isAdmin, setIsAdmin] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [unlocking, setUnlocking] = useState<number | null>(null)
  const [equippedBadgesByUser, setEquippedBadgesByUser] = useState<Record<string, string[]>>({})

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setCurrentUser(data.user))
    getIsAdmin().then(setIsAdmin)
  }, [])

  useEffect(() => { setPage(1) }, [search, activeTab, sort, refreshTrigger, board])

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true)
      let q = supabase
        .from('wiki_posts')
        .select('*, author_profile:profiles!author_id(total_likes, is_special, is_pioneer)', { count: 'exact' })
        .eq('board', board)
        .order(
          sort === 'likes' ? 'likes_count' :
          sort === 'score' ? 'score' : 'created_at',
          { ascending: false }
        )
        .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1)
      if (activeTab !== '전체') q = q.eq('category', activeTab)
      if (search) q = q.or(`school_name.ilike.%${search}%,content.ilike.%${search}%`)
      const { data, error, count } = await q
      if (error) console.error('fetch error:', error)
      if (data) setPosts(data)
      else setPosts([])
      if (data) {
        const authorIds = Array.from(new Set(data.map((post: any) => post.author_id).filter(Boolean)))
        if (authorIds.length > 0) {
          const { data: badgeRows } = await supabase
            .from('user_badges')
            .select('user_id, badge_id, equipped_slot')
            .in('user_id', authorIds)
            .not('equipped_slot', 'is', null)
            .order('equipped_slot')

          const badgeMap: Record<string, string[]> = {}
          ;(badgeRows ?? []).forEach((row: any) => {
            badgeMap[row.user_id] ??= []
            badgeMap[row.user_id].push(row.badge_id)
          })
          setEquippedBadgesByUser(badgeMap)
        } else {
          setEquippedBadgesByUser({})
        }
      }
      if (count !== null) setTotal(count)
      setLoading(false)
    }
    fetchPosts()
  }, [search, activeTab, sort, refreshTrigger, page, board])

  useEffect(() => {
    const fetchLikesVotesUnlocks = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: likes } = await supabase
        .from('post_likes').select('post_id').eq('user_id', user.id)
      if (likes) setLikedIds(new Set(likes.map((l: any) => l.post_id)))

      const { data: votes } = await supabase
        .from('post_votes').select('post_id, vote_type').eq('user_id', user.id)
      if (votes) {
        const map: Record<number, 'up' | 'down'> = {}
        votes.forEach((v: any) => { map[v.post_id] = v.vote_type })
        setMyVotes(map)
      }

      const { data: unlocks } = await supabase
        .from('post_unlocks').select('post_id').eq('user_id', user.id)
      if (unlocks) setUnlockedIds(new Set(unlocks.map((u: any) => u.post_id)))
    }
    fetchLikesVotesUnlocks()
  }, [refreshTrigger])

  const handlePostClick = (post: any) => {
    const isPostUnlocked = isUnlocked || unlockedIds.has(post.id) ||
      currentUser?.id === post.author_id || isAdmin
    if (!isPostUnlocked) return
    router.push(`/wiki/${post.id}`)
  }

  const handleUnlock = async (e: React.MouseEvent, post: any) => {
    e.stopPropagation()
    if (!currentUser) return
    if (myPoints < UNLOCK_COST) {
      if (confirm(`포인트가 부족해요. (보유: ${myPoints}P)\n충전 페이지로 이동할까요?`)) {
        router.push('/points')
      }
      return
    }
    if (!confirm(`${UNLOCK_COST}P를 사용해 이 게시글을 열람할까요? (보유: ${myPoints}P)`)) return

    setUnlocking(post.id)
    const { error } = await supabase.rpc('unlock_post', {
      p_user_id: currentUser.id,
      p_post_id: post.id,
      p_cost: UNLOCK_COST
    })
    setUnlocking(null)

    if (error) { alert('오류: ' + error.message); return }
    setUnlockedIds(prev => new Set(prev).add(post.id))
    onPointsChange()
    router.push(`/wiki/${post.id}`)
  }

  const handleLike = async (e: React.MouseEvent, post: any) => {
    e.stopPropagation()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    if (likedIds.has(post.id)) return
    setLikedIds(prev => new Set(prev).add(post.id))
    const newCount = post.likes_count + 1
    setPosts(prev => prev.map(p => p.id === post.id ? { ...p, likes_count: newCount } : p))
    await supabase.from('post_likes').insert({ post_id: post.id, user_id: user.id })
    await supabase.from('wiki_posts').update({ likes_count: newCount }).eq('id', post.id)
  }

  const handleDeletePost = async (e: React.MouseEvent, postId: number) => {
    e.stopPropagation()
    if (!confirm('정말 삭제할까요?')) return
    setPosts(prev => prev.filter(p => p.id !== postId))
    const { error } = await supabase.from('wiki_posts').delete().eq('id', postId)
    if (error) alert('삭제 실패: ' + error.message)
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {[1, 2, 3].map(i => (
        <div key={i} style={{ height: '120px', background: '#f2f4f6', borderRadius: '16px' }} />
      ))}
    </div>
  )

  if (posts.length === 0) return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: '#8b95a1', fontSize: '13px' }}>
      아직 게시글이 없어요. 첫 글을 남겨보세요!
    </div>
  )

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {posts.map((post, index) => {
          const isLiked = likedIds.has(post.id)
          const color = COLORS[post.id % COLORS.length]
          const nickname = post.author_nickname ?? '익명'
          const initial = nickname[0].toUpperCase()
          const date = new Date(post.created_at)
          const dateStr = `${date.getMonth() + 1}/${date.getDate()}`
          const cs = CAT_STYLE[post.category] ?? { background: '#f3f4f6', color: '#374151' }
          const authorBadges = post.author_id ? (equippedBadgesByUser[post.author_id] ?? []) : []
          const isPostUnlocked = isUnlocked || unlockedIds.has(post.id) ||
            currentUser?.id === post.author_id || isAdmin

          return (
            <React.Fragment key={post.id}>
              <div onClick={() => handlePostClick(post)}
                style={{ background: '#fff', border: '1px solid #e5e8eb', borderRadius: '16px',
                  padding: '18px', cursor: isPostUnlocked ? 'pointer' : 'default',
                  transition: 'all .15s' }}
                onMouseEnter={e => { if (isPostUnlocked) { e.currentTarget.style.borderColor = '#3182f6'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(49,130,246,0.08)' }}}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#e5e8eb'; e.currentTarget.style.boxShadow = 'none' }}>

                {/* 태그 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <span style={{ background: '#ebf3fe', color: '#1e40af', fontSize: '12px',
                    fontWeight: 700, padding: '3px 9px', borderRadius: '6px' }}>
                    {post.school_name}
                  </span>
                  <span style={{ ...cs, fontSize: '11px', fontWeight: 600,
                    padding: '3px 9px', borderRadius: '99px', marginLeft: 'auto' }}>
                    {post.category}
                  </span>
                </div>

                {/* 본문 미리보기 */}
                <div style={{ position: 'relative', marginBottom: isPostUnlocked ? '14px' : '10px' }}>
                  <div style={{ fontSize: '13px', color: '#4e5968', lineHeight: 1.7,
                    display: '-webkit-box',
                    WebkitLineClamp: isPostUnlocked ? 3 : 2,
                    WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {post.content}
                  </div>
                  {!isPostUnlocked && (
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0,
                      height: '32px',
                      background: 'linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,1))',
                      pointerEvents: 'none' }} />
                  )}
                </div>

                {/* 잠금 CTA */}
                {!isPostUnlocked && (
                  <div onClick={e => e.stopPropagation()}
                    style={{ marginBottom: '12px', borderRadius: '12px', padding: '12px 14px',
                      background: currentUser ? '#f0f7ff' : 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
                      border: `1px solid ${currentUser ? '#bfdbfe' : '#86efac'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      gap: '10px' }}>
                    <div>
                      {currentUser ? (
                        <>
                          <div style={{ fontSize: '12px', fontWeight: 800, color: '#1e40af',
                            marginBottom: '2px' }}>
                            🔒 포인트로 전체 열람하기
                          </div>
                          <div style={{ fontSize: '11px', color: '#3b82f6' }}>
                            보유 <span style={{ fontWeight: 700 }}>{myPoints}P</span> ·
                            열람 비용 <span style={{ fontWeight: 700 }}>{UNLOCK_COST}P</span>
                            {myPoints < UNLOCK_COST && (
                              <span style={{ color: '#f04452', marginLeft: '4px' }}>(포인트 부족)</span>
                            )}
                          </div>
                        </>
                      ) : (
                        <>
                          <div style={{ fontSize: '12px', fontWeight: 800, color: '#166534',
                            marginBottom: '2px' }}>
                            🎁 가입하면 100P 무료 지급!
                          </div>
                          <div style={{ fontSize: '11px', color: '#16a34a' }}>
                            가입 즉시 100P 지급 → 족보 2개 바로 열람 가능
                          </div>
                        </>
                      )}
                    </div>
                    {currentUser ? (
                      <button onClick={e => handleUnlock(e, post)}
                        disabled={unlocking === post.id}
                        style={{ flexShrink: 0, height: '34px', padding: '0 14px',
                          borderRadius: '10px',
                          background: myPoints >= UNLOCK_COST ? '#3182f6' : '#e5e8eb',
                          color: myPoints >= UNLOCK_COST ? '#fff' : '#8b95a1',
                          border: 'none', fontSize: '12px', fontWeight: 700,
                          cursor: myPoints >= UNLOCK_COST && unlocking !== post.id
                            ? 'pointer' : 'not-allowed',
                          fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
                        {unlocking === post.id ? '처리중...' :
                          myPoints >= UNLOCK_COST ? `${UNLOCK_COST}P 열람` : '충전하기'}
                      </button>
                    ) : (
                      <button onClick={() => router.push('/wiki')}
                        style={{ flexShrink: 0, height: '34px', padding: '0 14px',
                          borderRadius: '10px', background: '#16a34a', color: '#fff',
                          border: 'none', fontSize: '12px', fontWeight: 700,
                          cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
                        무료 가입 →
                      </button>
                    )}
                  </div>
                )}

                {/* 하단 */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  paddingTop: '10px', borderTop: '1px solid #f2f4f6' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px',
                    fontSize: '12px', color: '#8b95a1', flexWrap: 'wrap' }}>
                    <div style={{ width: '18px', height: '18px', borderRadius: '50%',
                      background: color, color: '#fff', fontSize: '9px', fontWeight: 700,
                      display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {initial}
                    </div>
                    <UserNickname nickname={nickname} badges={authorBadges} size="sm" />
                    <span>·</span>
                    <span>{dateStr}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                    onClick={e => e.stopPropagation()}>
                    {isAdmin && (
                      <button onClick={e => handleDeletePost(e, post.id)}
                        style={{ height: '28px', padding: '0 8px', borderRadius: '6px',
                          border: '1px solid #fecaca', background: '#fff5f5', color: '#f04452',
                          fontSize: '11px', fontWeight: 600, cursor: 'pointer',
                          fontFamily: 'inherit' }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#f04452'; e.currentTarget.style.color = '#fff' }}
                        onMouseLeave={e => { e.currentTarget.style.background = '#fff5f5'; e.currentTarget.style.color = '#f04452' }}>
                        🗑
                      </button>
                    )}
                    <button onClick={e => handleLike(e, post)}
                      style={{ display: 'flex', alignItems: 'center', gap: '4px',
                        height: '28px', padding: '0 10px', borderRadius: '8px',
                        border: `1px solid ${isLiked ? '#f04452' : '#e5e8eb'}`,
                        background: isLiked ? '#fff0f1' : 'transparent',
                        color: isLiked ? '#f04452' : '#8b95a1', fontSize: '12px', fontWeight: 600,
                        cursor: isLiked ? 'default' : 'pointer', fontFamily: 'inherit' }}>
                      {isLiked ? '♥' : '♡'} {post.likes_count}
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}
                  onClick={e => e.stopPropagation()}>
                  <VoteButtons
                    postId={post.id}
                    authorId={post.author_id}
                    upvotes={post.upvotes_count ?? 0}
                    downvotes={post.downvotes_count ?? 0}
                    myVote={myVotes[post.id] ?? null}
                  />
                </div>
              </div>

              {/* 5개마다 광고 */}
              {(index + 1) % 5 === 0 && index !== posts.length - 1 && (
                <div style={{ borderRadius: '16px', overflow: 'hidden',
                  background: '#fff', border: '1px solid #f2f4f6' }}>
                  <div style={{ fontSize: '10px', color: '#c7cdd4',
                    textAlign: 'center', paddingTop: '8px' }}>광고</div>
                  <KakaoAdFit adUnitId="DAN-7PA0fLrVXKXNsol4" width={320} height={100} />
                </div>
              )}
            </React.Fragment>
          )
        })}
      </div>

      {/* 페이지네이션 */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: '6px', marginTop: '20px' }}>
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            style={{ width: '32px', height: '32px', border: '1px solid #e5e8eb',
              background: page === 1 ? '#f2f4f6' : '#fff', borderRadius: '8px',
              fontSize: '14px', cursor: page === 1 ? 'not-allowed' : 'pointer',
              color: page === 1 ? '#c7cdd4' : '#4e5968', display: 'flex',
              alignItems: 'center', justifyContent: 'center' }}>‹</button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
            .reduce((acc: (number | string)[], p, idx, arr) => {
              if (idx > 0 && (p as number) - (arr[idx - 1] as number) > 1) acc.push('...')
              acc.push(p)
              return acc
            }, [])
            .map((p, idx) => (
              p === '...'
                ? <span key={`dot-${idx}`} style={{ fontSize: '13px', color: '#8b95a1', padding: '0 4px' }}>...</span>
                : <button key={p} onClick={() => setPage(p as number)}
                    style={{ width: '32px', height: '32px', border: '1px solid #e5e8eb',
                      background: page === p ? '#3182f6' : '#fff', borderRadius: '8px',
                      fontSize: '13px', fontWeight: page === p ? 700 : 400,
                      cursor: 'pointer', color: page === p ? '#fff' : '#4e5968',
                      fontFamily: 'inherit' }}>
                    {p}
                  </button>
            ))}

          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            style={{ width: '32px', height: '32px', border: '1px solid #e5e8eb',
              background: page === totalPages ? '#f2f4f6' : '#fff', borderRadius: '8px',
              fontSize: '14px', cursor: page === totalPages ? 'not-allowed' : 'pointer',
              color: page === totalPages ? '#c7cdd4' : '#4e5968', display: 'flex',
              alignItems: 'center', justifyContent: 'center' }}>›</button>
        </div>
      )}

      <div style={{ textAlign: 'center', fontSize: '12px', color: '#8b95a1', marginTop: '8px' }}>
        전체 {total}개 · {page}/{totalPages} 페이지
      </div>
    </>
  )
}
